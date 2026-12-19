const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const axios = require("axios");
const Payment = require("../models/PaymentSchema");
const Order = require("../models/Order");
const User = require("../models/User");
const Coupon = require("../models/Coupon");
const { calculateOrderAmount } = require("../utils/pricing");
const { sendEmail } = require("../config/emailSender");
const { SUBSCRIPTION_SUCCESS_TEMPLATE } = require("../config/emailTampletes");

// PhonePe Configuration
const MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID || "PGTESTPAYUAT86"; // Default test ID
const SALT_KEY = process.env.PHONEPE_SALT_KEY || "96434309-7796-41e5-89b9-e48e401a78da"; // Default test salt
const SALT_INDEX = process.env.PHONEPE_SALT_INDEX || 1;
const PHONEPE_ENV = process.env.PHONEPE_ENV || "TEST"; // TEST or LIVE

const PHONEPE_HOST_URL =
  PHONEPE_ENV === "LIVE"
    ? "https://api.phonepe.com/apis/hermes"
    : "https://api-preprod.phonepe.com/apis/pg-sandbox";

// Create Payment Order
router.post("/create-order", async (req, res) => {
  try {
    const { userId, name, email, phone, plan, planDuration, metadata, coupon } = req.body;
    
    if (!userId || !phone) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Calculate secure amount on backend
    const couponCode = coupon || metadata?.coupon;
    const pricingResult = calculateOrderAmount({
      plan,
      planDuration,
      couponCode
    });

    const amount = pricingResult.finalAmount; // Amount in paise

    const merchantTransactionId = "TXN" + Date.now() + Math.floor(Math.random() * 1000);

    // Save initial payment record
    const newPayment = new Payment({
      orderId: merchantTransactionId,
      userId: userId,
      amount: amount, // Amount in paise
      merchantTransactionId: merchantTransactionId,
      status: "PENDING",
      mode: "PHONEPE",
    });
    await newPayment.save();

    // Create Order
    const newOrder = new Order({
      merchantOrderId: merchantTransactionId,
      amount: amount,
      currency: "INR",
      status: "CREATED",
      userId: userId,
      userEmail: email,
      planName: plan || "Subscription",
      planDuration: planDuration || { months: 1, label: "1 Month" },
      paymentGateway: "PHONEPE",
      // Persist pricing breakdown
      planPrice: pricingResult.baseTotal,
      discountAmount: pricingResult.couponDiscountAmount,
      couponCode: pricingResult.couponCode,
      gstAmount: pricingResult.gstAmount,
      gstPercentage: 18,
      metadata: metadata,
    });
    await newOrder.save();

    // PhonePe Payload
    const payload = {
      merchantId: MERCHANT_ID,
      merchantTransactionId: merchantTransactionId,
      merchantUserId: userId,
      amount: amount, // Amount in paise
      redirectUrl: `${process.env.BACKEND_URL}/api/phonepe/callback`,
      redirectMode: "POST",
      callbackUrl: `${process.env.BACKEND_URL}/api/phonepe/callback`,
      mobileNumber: phone,
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    const base64Payload = Buffer.from(JSON.stringify(payload)).toString("base64");
    const stringToHash = base64Payload + "/pg/v1/pay" + SALT_KEY;
    const sha256 = crypto.createHash("sha256").update(stringToHash).digest("hex");
    const checksum = sha256 + "###" + SALT_INDEX;

    // Initiate Payment
    const options = {
      method: "post",
      url: `${PHONEPE_HOST_URL}/pg/v1/pay`,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
      },
      data: {
        request: base64Payload,
      },
    };

    const response = await axios.request(options);
    
    if (response.data.success) {
      res.json({
        success: true,
        url: response.data.data.instrumentResponse.redirectInfo.url,
        merchantTransactionId: merchantTransactionId
      });
    } else {
      res.status(400).json({ 
        success: false, 
        error: response.data.message || "Payment initiation failed" 
      });
    }

  } catch (error) {
    console.error("PhonePe Create Order Error:", error.response?.data || error.message);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Payment Callback
router.post("/callback", async (req, res) => {
  try {
    // PhonePe sends the response as a base64 encoded string in the 'response' body field
    const { response } = req.body;
    
    if (!response) {
        console.error("PhonePe Callback: No response received");
        return res.redirect(`${process.env.FRONTEND_URL}/payment/error?error=NoResponse`);
    }

    const decodedResponse = JSON.parse(Buffer.from(response, "base64").toString("utf-8"));
    console.log("PhonePe Callback Decoded:", decodedResponse);

    const { code, message } = decodedResponse;
    const { merchantTransactionId, transactionId, amount, state } = decodedResponse.data || {};

    // In a real scenario, you should verify the X-VERIFY header here
    // const xVerify = req.headers['x-verify'];
    // ... verification logic ...

    if (code === "PAYMENT_SUCCESS") {
      // Update Payment
      await Payment.findOneAndUpdate(
        { merchantTransactionId: merchantTransactionId },
        {
          status: "COMPLETED",
          transactionId: transactionId,
          updatedAt: Date.now(),
        }
      );

      // Update Order
      const updatedOrder = await Order.findOneAndUpdate(
        { merchantOrderId: merchantTransactionId },
        {
          status: "COMPLETED",
          completedAt: Date.now(),
          transactionId: transactionId,
        },
        { new: true }
      );

      // Update Coupon Usage
      if (updatedOrder.couponCode) {
        await Coupon.findOneAndUpdate(
          { code: updatedOrder.couponCode },
          { $inc: { usedCount: 1 } }
        );
      }

      // Send Confirmation Email
      if (updatedOrder) {
        try {
          const user = await User.findById(updatedOrder.userId);
          const userName = user ? user.name : "Customer";
          
          const purchaseDate = new Date().toLocaleDateString("en-IN", {
             year: "numeric",
             month: "long",
             day: "numeric",
           });
           
          // Calculate expiry based on planDuration
          // Assuming planDuration is like { months: 1 } or similar object, or defaulting to 1 month
          const durationMonths = updatedOrder.planDuration?.months || 1;
          const expiryDateObj = new Date();
          expiryDateObj.setMonth(expiryDateObj.getMonth() + durationMonths);
          const expiryDate = expiryDateObj.toLocaleDateString("en-IN", {
             year: "numeric",
             month: "long",
             day: "numeric",
          });

          const emailContent = SUBSCRIPTION_SUCCESS_TEMPLATE
           .replace("{{userName}}", userName)
           .replace(/{{planName}}/g, updatedOrder.planName)
           .replace("{{amount}}", (updatedOrder.amount / 100).toFixed(2))
           .replace("{{transactionId}}", transactionId || merchantTransactionId)
           .replace("{{purchaseDate}}", purchaseDate)
           .replace("{{expiryDate}}", expiryDate);

          await sendEmail(updatedOrder.userEmail, "Subscription Confirmed - DevPlex", emailContent);
          console.log("Subscription email sent to:", updatedOrder.userEmail);
        } catch (emailError) {
          console.error("Failed to send subscription email:", emailError);
        }
      }

      res.redirect(`${process.env.FRONTEND_URL}/payment/success?txnid=${merchantTransactionId}`);
    } else {
       // Update Payment
       await Payment.findOneAndUpdate(
        { merchantTransactionId: merchantTransactionId },
        {
          status: "FAILED",
          updatedAt: Date.now(),
        }
      );

      // Update Order
      await Order.findOneAndUpdate(
        { merchantOrderId: merchantTransactionId },
        {
          status: "FAILED",
        }
      );

      res.redirect(`${process.env.FRONTEND_URL}/payment/failure?txnid=${merchantTransactionId}&error=${code}`);
    }
  } catch (error) {
    console.error("PhonePe Callback Error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/payment/error`);
  }
});

module.exports = router;
