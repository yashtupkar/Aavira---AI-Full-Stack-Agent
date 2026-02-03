const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Payment = require("../models/PaymentSchema");
const Order = require("../models/Order");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const { calculateOrderAmount, getPlanDetails } = require("../utils/pricing");
const { sendEmail } = require("../config/emailSender");
const { SUBSCRIPTION_SUCCESS_TEMPLATE } = require("../config/emailTampletes");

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
    const pricingResult = calculateOrderAmount({
      plan,
      planDuration,
      couponCode,
    });

    const amount = pricingResult.finalAmount; // Amount in paise

    const txnid = "TXN" + Date.now() + Math.floor(Math.random() * 1000);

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
      // Update Payment
      await Payment.findOneAndUpdate(
        { orderId: txnid },
        {
          status: "COMPLETED",
          mihpayid: mihpayid,
          mode: mode,
          updatedAt: Date.now(),
        }
      );

      // Update Order
      const order = await Order.findOneAndUpdate(
        { merchantOrderId: txnid },
        {
          status: "COMPLETED",
          completedAt: Date.now(),
          transactionId: mihpayid,
        },
        { new: true }
      );

      // Update User Subscription
      if (order && order.userId) {
        const planDetails = getPlanDetails(order.planName);
        const durationMonths = order.planDuration?.months || 1;

        // Calculate expiry date
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

        // Find or create subscription
        let subscription = await Subscription.findOne({ userId: order.userId });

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
          // If upgrading from free plan, save the remaining free tokens for potential refund
          if (subscription.plan === "free" && order.planName.toLowerCase() !== "free") {
            subscription.previousFreeTokens = subscription.remainingTokens;
          }
          
          subscription.plan = order.planName.toLowerCase();
          // Add new tokens to existing remaining tokens or reset? Usually reset for new cycle.
          // Let's reset for the new plan period.
          subscription.tokensAllocated = planDetails.tokens;
          subscription.tokensUsed = 0;
          subscription.remainingTokens = planDetails.tokens;
          subscription.status = "active";
          subscription.billingCycle =
            durationMonths === 12 ? "yearly" : "monthly";
          subscription.amount = order.amount;
          subscription.subscribedAt = new Date();
          subscription.expiresAt = expiresAt;
        }

        await subscription.save();

        // Update User model reference if needed (though it's usually just by ID)
        await User.findByIdAndUpdate(order.userId, {
          subscription: subscription._id,
        });

        // Send Confirmation Email
        try {
          const user = await User.findById(order.userId);
          const userName = user ? user.name : firstname || "Customer";
          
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

          // Order amount is in paise, convert to Rupees
          const amountInRupees = (order.amount / 100).toFixed(2);

          const emailContent = SUBSCRIPTION_SUCCESS_TEMPLATE
           .replace("{{userName}}", userName)
           .replace(/{{planName}}/g, order.planName)
           .replace("{{amount}}", amountInRupees)
           .replace("{{transactionId}}", mihpayid || txnid)
           .replace("{{purchaseDate}}", purchaseDate)
           .replace("{{expiryDate}}", expiryDate);

          await sendEmail(email, "Subscription Confirmed - DevPlex", emailContent);
        } catch (emailError) {
          console.error("Failed to send subscription email:", emailError);
        }
      }

      res.redirect(
        `${process.env.FRONTEND_URL}/payment/success?txnid=${txnid}`
      );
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

// Get Order Details
router.get("/order/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ merchantOrderId: orderId });

    if (!order) {
      return res.status(404).json({ success: false, error: "Order not found" });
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

module.exports = router;
