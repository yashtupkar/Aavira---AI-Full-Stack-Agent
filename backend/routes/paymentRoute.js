const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Payment = require("../models/PaymentSchema");
const Order = require("../models/Order");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const Coupon = require("../models/Coupon");
const { calculateOrderAmount, getPlanDetails, validCoupons } = require("../utils/pricing");
const { sendEmail } = require("../config/emailSender");
const { SUBSCRIPTION_SUCCESS_TEMPLATE } = require("../config/emailTampletes");
const { createNotification } = require("../services/notificationService");
const authMiddleware = require("../middleWares/authMiddleware");
const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

// PayU Configuration
const PAYU_KEY = process.env.PAYU_KEY;
const PAYU_SALT = process.env.PAYU_SALT;
const PAYU_ENV = process.env.PAYU_ENV || "TEST"; // TEST or LIVE

const PAYU_URL =
  PAYU_ENV === "LIVE"
    ? "https://secure.payu.in/_payment"
    : "https://test.payu.in/_payment";

// Helper to generate hash
const generateHash = (params, salt) => {
  const hashString =
    `${params.key}|${params.txnid}|${params.amount}|${params.productinfo}|${params.firstname}|${params.email}|` +
    `${params.udf1 || ""}|${params.udf2 || ""}|${params.udf3 || ""}|${
      params.udf4 || ""
    }|${params.udf5 || ""}|` +
    `${params.udf6 || ""}|${params.udf7 || ""}|${params.udf8 || ""}|${
      params.udf9 || ""
    }|${params.udf10 || ""}|` +
    `${salt}`;

  return crypto.createHash("sha512").update(hashString).digest("hex");
};

// Create Payment Order
router.post("/create-order", async (req, res) => {
  try {
    const {
      productinfo,
      firstname,
      email,
      phone,
      userId,
      plan,
      planDuration,
      metadata,
      coupon,
    } = req.body;

    if (!firstname || !email || !phone) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Check if user already has an active paid subscription
    if (userId) {
      const existingSubscription = await Subscription.findOne({ userId });
      
      if (existingSubscription && 
          existingSubscription.status === "active" && 
          existingSubscription.plan !== "free") {
        // Check if subscription is not expired
        const now = new Date();
        const expiresAt = existingSubscription.expiresAt ? new Date(existingSubscription.expiresAt) : null;
        
        if (!expiresAt || expiresAt > now) {
          return res.status(400).json({ 
            error: "You already have an active subscription", 
            message: `You are currently on the ${existingSubscription.plan} plan. Please cancel your existing subscription or wait for it to expire before purchasing a new plan.`,
            currentPlan: existingSubscription.plan,
            expiresAt: existingSubscription.expiresAt
          });
        }
      }
    }

    // Calculate secure amount on backend
    const couponCode = coupon || metadata?.coupon;
    
    // Fetch coupon from DB or Fallback
    let couponDetails = null;
    if (couponCode) {
      const code = couponCode.toUpperCase();
      try {
        couponDetails = await Coupon.findOne({ code, isActive: true });
      } catch (err) {
        console.error("Coupon fetch error:", err);
      }
      
      // Temporary fallback for migration
      if (!couponDetails && validCoupons && validCoupons[code]) {
         couponDetails = { ...validCoupons[code], code };
      }
    }

    const pricingResult = calculateOrderAmount({
      plan,
      planDuration,
      couponCode,
      couponDetails
    });

    const amount = pricingResult.finalAmount; // Amount in paise

    // Use UUID for robust ID (Critical Fix: Weak Randomness)
    const txnid = "TXN" + uuidv4().replace(/-/g, '').substring(0, 20);

    // Save initial payment record
    const newPayment = new Payment({
      orderId: txnid,
      userId: userId || "guest",
      amount: amount,
      merchantTransactionId: txnid,
      status: "PENDING",
    });
    await newPayment.save();

    // Also create an Order if your system relies on it
    if (userId) {
      const newOrder = new Order({
        merchantOrderId: txnid,
        amount: amount,
        currency: "INR",
        status: "CREATED",
        userId: userId,
        userEmail: email,
        planName: plan || "Subscription",
        planDuration: planDuration || { months: 1, label: "1 Month" },
        paymentGateway: "PAYU",
        // Persist pricing breakdown
        planPrice: pricingResult.baseTotal,
        discountAmount: pricingResult.couponDiscountAmount,
        couponCode: pricingResult.couponCode,
        gstAmount: pricingResult.gstAmount,
        gstPercentage: 18,
        metadata: metadata,
      });
      await newOrder.save();
    }

    // Convert amount from paise to Rupees (float)
    const amountInRupees = (amount / 100).toFixed(2);

    const payuParams = {
      key: PAYU_KEY,
      txnid: txnid,
      amount: amountInRupees,
      productinfo: productinfo || "Devplex Subscription",
      firstname: firstname,
      email: email,
      phone: phone,
      surl: `${process.env.BACKEND_URL}/api/payments/callback`,
      furl: `${process.env.BACKEND_URL}/api/payments/callback`,
    };

    const hashString =
      `${payuParams.key}|${payuParams.txnid}|${payuParams.amount}|${payuParams.productinfo}|${payuParams.firstname}|${payuParams.email}|` +
      `||||||||||` + // Empty UDFs 1-10
      `${PAYU_SALT}`;


    const hash = crypto.createHash("sha512").update(hashString).digest("hex");

    res.json({
      ...payuParams,
      hash: hash,
      action: PAYU_URL,
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Payment Callback
router.post("/callback", async (req, res) => {
  try {
    const {
      mihpayid,
      mode,
      status,
      key,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      hash,
      error,
    } = req.body;

    // Verify Hash
    const hashString = `${PAYU_SALT}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${key}`;
    const calculatedHash = crypto
      .createHash("sha512")
      .update(hashString)
      .digest("hex");

    if (calculatedHash !== hash) {
      console.error("Hash mismatch!");
      return res.redirect(
        `${process.env.FRONTEND_URL}/payment/failure?error=HashMismatch`
      );
    }

    if (status === "success") {
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Idempotency Check
        const existingOrder = await Order.findOne({ merchantOrderId: txnid }).session(session);
        if (existingOrder && existingOrder.status === "COMPLETED") {
           await session.commitTransaction();
           session.endSession();
           return res.redirect(`${process.env.FRONTEND_URL}/payment/success?txnid=${txnid}`);
        }

        // Update Payment
        await Payment.findOneAndUpdate(
          { orderId: txnid },
          {
            status: "COMPLETED",
            mihpayid: mihpayid,
            mode: mode,
            updatedAt: Date.now(),
          },
          { session }
        );

        // Update Order
        const order = await Order.findOneAndUpdate(
          { merchantOrderId: txnid },
          {
            status: "COMPLETED",
            completedAt: Date.now(),
            transactionId: mihpayid,
          },
          { new: true, session }
        );

        // Update Coupon Usage
        if (order.couponCode) {
          await Coupon.findOneAndUpdate(
            { code: order.couponCode },
            { $inc: { usedCount: 1 } },
            { session }
          );
        }

        // Update User Subscription
        if (order && order.userId) {
          const planDetails = getPlanDetails(order.planName);
          const durationMonths = order.planDuration?.months || 1;

          // Calculate expiry date
          const expiresAt = new Date();
          expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

          // Find or create subscription
          let subscription = await Subscription.findOne({ userId: order.userId }).session(session);

          if (!subscription) {
            subscription = new Subscription({
              userId: order.userId,
              plan: order.planName.toLowerCase(),
              tokensAllocated: planDetails.tokens,
              tokensUsed: 0,
              remainingTokens: planDetails.tokens,
              status: "active",
              billingCycle: durationMonths === 12 ? "yearly" : "monthly",
              amount: order.amount,
              subscribedAt: new Date(),
              expiresAt: expiresAt,
            });
          } else {
            // Update existing subscription
            if (subscription.plan === "free" && order.planName.toLowerCase() !== "free") {
              subscription.previousFreeTokens = subscription.remainingTokens;
            }
            
            subscription.plan = order.planName.toLowerCase();
            subscription.tokensAllocated = planDetails.tokens;
            subscription.tokensUsed = 0;
            subscription.remainingTokens = planDetails.tokens;
            subscription.status = "active";
            subscription.billingCycle = durationMonths === 12 ? "yearly" : "monthly";
            subscription.amount = order.amount;
            subscription.subscribedAt = new Date();
            subscription.expiresAt = expiresAt;
          }

          await subscription.save({ session });

          // Update User model reference
          await User.findByIdAndUpdate(order.userId, {
            subscription: subscription._id,
          }, { session });
        }
        
        await session.commitTransaction();
        session.endSession();

        // Create Notification
        try {
            if (order && order.userId) {
                 const amountInRupees = (order.amount / 100).toFixed(2);
                 await createNotification({
                    recipient: order.userId,
                    title: "Subscription Activated",
                    description: `Your ${order.planName} plan has been successfully activated.`,
                    type: "payment",
                    data: {
                        orderId: order.merchantOrderId,
                        amount: amountInRupees,
                        plan: order.planName,
                        actionUrl: "/settings/billing",
                        actionLabel: "View Billing"
                    }
                });
            }
        } catch (notifError) {
            console.error("Failed to create subscription notification:", notifError);
        }

        // Send Confirmation Email (Async)
        try {
            if (order && order.userId) {
                const user = await User.findById(order.userId);
                const userName = user ? user.name : firstname || "Customer";
                
                const durationMonths = order.planDuration?.months || 1;
                const expiresAt = new Date();
                expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

                const purchaseDate = new Date().toLocaleDateString("en-IN", {
                   year: "numeric",
                   month: "long",
                   day: "numeric",
                 });
                 
                const expiryDate = expiresAt.toLocaleDateString("en-IN", {
                   year: "numeric",
                   month: "long",
                   day: "numeric",
                });

                const amountInRupees = (order.amount / 100).toFixed(2);

                const emailContent = SUBSCRIPTION_SUCCESS_TEMPLATE
                 .replace("{{userName}}", userName)
                 .replace(/{{planName}}/g, order.planName)
                 .replace("{{amount}}", amountInRupees)
                 .replace("{{transactionId}}", mihpayid || txnid)
                 .replace("{{purchaseDate}}", purchaseDate)
                 .replace("{{expiryDate}}", expiryDate);

                await sendEmail(email, "Subscription Confirmed - DevPlex", emailContent);
            }
        } catch (emailError) {
             console.error("Failed to send subscription email:", emailError);
        }

        res.redirect(
          `${process.env.FRONTEND_URL}/payment/success?txnid=${txnid}`
        );
      } catch (err) {
        await session.abortTransaction();
        session.endSession();
        throw err;
      }
    } else {
      // Update Payment
      await Payment.findOneAndUpdate(
        { orderId: txnid },
        {
          status: "FAILED",
          mihpayid: mihpayid,
          mode: mode,
          updatedAt: Date.now(),
        }
      );

      // Update Order
      await Order.findOneAndUpdate(
        { merchantOrderId: txnid },
        {
          status: "FAILED",
        }
      );

      res.redirect(
        `${process.env.FRONTEND_URL}/payment/failure?txnid=${txnid}&error=${error}`
      );
    }
  } catch (error) {
    console.error("Callback Error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/payment/error`);
  }
});

// Get Order Details (Secured)
router.get("/order/:orderId", authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ merchantOrderId: orderId });

    if (!order) {
      return res.status(404).json({ success: false, error: "Order not found" });
    }
    
    // Ownership Check (Critical Fix: IDOR)
    if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
         return res.status(403).json({ success: false, error: "Access Denied" });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    console.error("Get Order Error:", error);
    res.status(500).json({ success: false, error: "Internal Server Error" });
  }
});

// Check Status and Redirect
router.get("/status/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ merchantOrderId: orderId });

    if (!order) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/payment/error?error=OrderNotFound`
      );
    }

    if (order.status === "COMPLETED") {
      return res.redirect(
        `${process.env.FRONTEND_URL}/payment/success?txnid=${orderId}`
      );
    } else if (order.status === "FAILED") {
      return res.redirect(
        `${process.env.FRONTEND_URL}/payment/failure?txnid=${orderId}`
      );
    } else {
      return res.redirect(
        `${process.env.FRONTEND_URL}/payment/pending?txnid=${orderId}`
      );
    }
  } catch (error) {
    console.error("Check Status Error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/payment/error`);
  }
});

// Validate Coupon (New Endpoint)
router.post("/validate-coupon", async (req, res) => {
    try {
        const { code, amount } = req.body;
        if (!code) return res.status(400).json({ error: "Coupon code required" });
        
        const cleanCode = code.toUpperCase().trim();
        
        let coupon = await Coupon.findOne({ code: cleanCode, isActive: true });
        
        // Fallback for migration
        if (!coupon && validCoupons && validCoupons[cleanCode]) {
            coupon = { ...validCoupons[cleanCode], code: cleanCode };
        }
        
        if (!coupon) {
            return res.status(404).json({ error: "Invalid coupon code" });
        }

        // Check expiry
        if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
            return res.status(400).json({ error: "Coupon has expired" });
        }

        // Check max uses
        if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
            return res.status(400).json({ error: "Coupon usage limit reached" });
        }
        
        // Check minimum amount
        if (amount && coupon.minAmount && amount < coupon.minAmount) {
             return res.status(400).json({ 
                 error: `Minimum order value of ${(coupon.minAmount/100).toFixed(2)} required` 
             });
        }
        
        res.json({
            success: true,
            coupon: {
                code: coupon.code,
                discount: coupon.discount,
                type: coupon.type,
                description: coupon.description
            }
        });
    } catch (error) {
        console.error("Coupon Validation Error:", error);
        res.status(500).json({ error: "Validation failed" });
    }
});

module.exports = router;
