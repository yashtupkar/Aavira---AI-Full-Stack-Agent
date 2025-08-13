const express = require("express");
const router = express.Router();
const { randomUUID } = require("crypto");
const crypto = require("crypto");
const axios = require("axios");
const Order = require("../models/Order");

// Configuration
const clientId = process.env.PHONEPE_MERCHANT_ID;
const clientSecret = process.env.PHONEPE_API_KEY;
const keyIndex = 1; // Usually 1 for PhonePe
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

// PhonePe API URLs
const PHONEPE_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://api.phonepe.com/apis/hermes"
    : "https://api-preprod.phonepe.com/apis/pg-sandbox";

// Helper function to create checksum
const createChecksum = (payload, endpoint) => {
  const string = payload + endpoint + clientSecret;
  const sha256 = crypto.createHash("sha256").update(string).digest("hex");
  return sha256 + "###" + keyIndex;
};

// Helper function to validate amount
const validateAmount = (amount) => {
  const amountNum = Number(amount);
  return (
    !isNaN(amountNum) &&
    amountNum >= 100 && // Minimum ₹1 (100 paise)
    amountNum <= 10000000 // Maximum ₹100,000 (10,000,000 paise)
  );
};

// Create payment order - Standard PhonePe Integration
router.post("/create-order", async (req, res) => {
  try {
    const { amount, userId, metadata = {} } = req.body;

    // Validate input
    if (!amount || !validateAmount(amount)) {
      return res.status(400).json({
        success: false,
        error: "Invalid amount. Must be between ₹1 and ₹100,000",
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "User ID is required",
      });
    }

    // Extract required fields from metadata
    const {
      plan = "Unknown Plan",
      duration = "1 Month",
      customerName = "Unknown Customer",
      customerEmail = "unknown@email.com",
      customerPhone = "",
      coupon = null,
      discount = 0,
    } = metadata;

    const merchantOrderId = randomUUID();
    const merchantUserId = `USER_${userId}_${Date.now()}`;

    // URLs for PhonePe
    const redirectUrl = `${BACKEND_URL}/api/payments/check-status?merchantOrderId=${merchantOrderId}`;
    const callbackUrl = `${BACKEND_URL}/api/payments/webhook`;

    // Parse duration to extract months
    let durationMonths = 1;
    let durationLabel = "1 Month";

    if (typeof duration === "string") {
      durationLabel = duration;
      if (duration.includes("6")) durationMonths = 6;
      else if (
        duration.includes("12") ||
        duration.toLowerCase().includes("year")
      )
        durationMonths = 12;
      else if (duration.includes("24") || duration.includes("2 year"))
        durationMonths = 24;
    }

    // Create order in database
    const newOrder = new Order({
      merchantOrderId,
      amount,
      currency: "INR",
      status: "CREATED",
      userId,
      userEmail: customerEmail,
      planName: plan,
      planDuration: {
        months: durationMonths,
        label: durationLabel,
      },
      couponCode: coupon,
      discountAmount: discount || 0,
      gstAmount: Math.round(amount * 0.15),
      gstPercentage: 18,
      paymentGateway: "PHONEPE",
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get("User-Agent"),
      metadata: {
        ...metadata,
        customerName,
        customerPhone,
      },
      createdAt: new Date(),
    });

    await newOrder.save();
    console.log(
      `Order created: ${merchantOrderId} for amount: ₹${amount / 100}`
    );

    // Standard PhonePe payment payload
    const paymentPayload = {
      merchantId: clientId,
      merchantTransactionId: merchantOrderId,
      merchantUserId: merchantUserId,
      amount: amount, // Amount in paise
      redirectUrl: redirectUrl,
      redirectMode: "POST",
      callbackUrl: callbackUrl,
      mobileNumber: customerPhone || "9999999999",
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    // Create base64 encoded payload
    const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString(
      "base64"
    );

    // Create checksum for payment request
    const endpoint = "/pg/v1/pay";
    const checksum = createChecksum(base64Payload, endpoint);

    // API request options
    const options = {
      method: "POST",
      url: `${PHONEPE_BASE_URL}${endpoint}`,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
      },
      data: {
        request: base64Payload,
      },
    };

    console.log("Making PhonePe API call...");
    const response = await axios(options);

    console.log("PhonePe response:", {
      success: response.data.success,
      code: response.data.code,
      message: response.data.message,
    });

    if (
      response.data.success &&
      response.data.data?.instrumentResponse?.redirectInfo
    ) {
      const checkoutUrl =
        response.data.data.instrumentResponse.redirectInfo.url;

      // Update order with payment initiation details
      newOrder.checkoutPageUrl = checkoutUrl;
      newOrder.status = "PENDING";
      newOrder.paymentRequest = {
        merchantOrderId,
        merchantTransactionId: merchantOrderId,
        merchantUserId,
        amount,
        redirectUrl,
        callbackUrl,
        timestamp: new Date(),
        phonePeTransactionId: response.data.data.merchantTransactionId,
        paymentPayload,
      };
      await newOrder.save();

      return res.json({
        success: true,
        message: "Order created successfully",
        data: {
          checkoutPageUrl: checkoutUrl,
          merchantOrderId,
          amount,
          currency: "INR",
          phonePeTransactionId: response.data.data.merchantTransactionId,
        },
      });
    } else {
      throw new Error(
        `PhonePe API Error: ${response.data.message || "Unknown error"}`
      );
    }
  } catch (error) {
    console.error(
      "Error creating order:",
      error.response?.data || error.message
    );

    // Save failed order for debugging
    try {
      const failedOrder = new Order({
        merchantOrderId: `failed_${Date.now()}`,
        amount: req.body.amount || 0,
        status: "FAILED",
        userId: req.body.userId,
        userEmail: req.body.metadata?.customerEmail || "unknown@email.com",
        planName: req.body.metadata?.plan || "Unknown Plan",
        planDuration: { months: 1, label: "1 Month" },
        paymentGateway: "PHONEPE",
        metadata: {
          error: error.response?.data || error.message,
          ...req.body.metadata,
        },
      });
      await failedOrder.save();
    } catch (saveError) {
      console.error("Could not save failed order:", saveError);
    }

    res.status(500).json({
      success: false,
      error: "Internal server error while creating payment order",
      details:
        process.env.NODE_ENV === "development"
          ? error.response?.data || error.message
          : undefined,
    });
  }
});

// Payment status check endpoint - Standard API
router.get("/check-status", async (req, res) => {
  const { merchantOrderId } = req.query;
  const startTime = Date.now();

  try {
    // Validate input
    if (!merchantOrderId || !/^[\w-]+$/.test(merchantOrderId)) {
      console.error(`Invalid merchantOrderId: ${merchantOrderId}`);
      return redirectToFrontend(res, "error", "invalid");
    }

    console.log(`Checking status for order: ${merchantOrderId}`);

    // Get order from database
    const order = await Order.findOne({ merchantOrderId });
    if (!order) {
      console.error(`Order not found: ${merchantOrderId}`);
      return redirectToFrontend(res, "error", merchantOrderId);
    }

    // Check if order is already completed
    if (order.status === "COMPLETED") {
      console.log(`Order already completed: ${merchantOrderId}`);
      return redirectToFrontend(res, "success", merchantOrderId);
    }

    // Standard PhonePe status check API
    const statusEndpoint = `/pg/v1/status/${clientId}/${merchantOrderId}`;
    const checksum = createChecksum("", statusEndpoint);

    const statusResponse = await Promise.race([
      axios({
        method: "GET",
        url: `${PHONEPE_BASE_URL}${statusEndpoint}`,
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          "X-VERIFY": checksum,
          "X-MERCHANT-ID": clientId,
        },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gateway timeout")), 15000)
      ),
    ]);

    console.log(`Status response for ${merchantOrderId}:`, {
      success: statusResponse.data.success,
      code: statusResponse.data.code,
      state: statusResponse.data.data?.state,
    });

    // Verify response structure
    if (!statusResponse.data.success || !statusResponse.data.data) {
      throw new Error("Invalid gateway response - no data");
    }

    const paymentData = statusResponse.data.data;
    const status = paymentData.state?.toUpperCase();
    const duration = Date.now() - startTime;

    // Map PhonePe status to our status
    const statusMapping = {
      COMPLETED: "COMPLETED",
      FAILED: "FAILED",
      CANCELLED: "CANCELLED",
      PENDING: "PENDING",
    };

    const mappedStatus = statusMapping[status] || status;

    // Update order status in database
    order.status = mappedStatus;
    order.paymentResponse = statusResponse.data;
    order.callbackResponse = {
      ...paymentData,
      checkedAt: new Date(),
      checkDuration: duration,
    };

    if (mappedStatus === "COMPLETED") {
      order.completedAt = new Date();
      order.transactionId =
        paymentData.transactionId || paymentData.merchantTransactionId;
    }

    await order.save();

    // Log status check
    console.log({
      event: "PAYMENT_STATUS_CHECK",
      merchantOrderId,
      status: mappedStatus,
      durationMs: duration,
      transactionId: paymentData.transactionId,
      timestamp: new Date().toISOString(),
    });

    // Redirect based on status
    return handleStatusRedirect(res, mappedStatus, merchantOrderId, req.query);
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error({
      event: "PAYMENT_STATUS_ERROR",
      merchantOrderId,
      error: error.response?.data || error.message,
      durationMs: duration,
      timestamp: new Date().toISOString(),
    });

    // Update order with error
    try {
      await Order.findOneAndUpdate(
        { merchantOrderId },
        {
          status: "FAILED",
          callbackResponse: {
            error: error.response?.data || error.message,
            timestamp: new Date(),
          },
        }
      );
    } catch (updateError) {
      console.error("Could not update order with error:", updateError);
    }

    return handleStatusError(res, error, merchantOrderId, req.query);
  }
});

// Payment webhook handler - Standard approach
router.post("/webhook", async (req, res) => {
  console.log("Webhook received:", req.body);
  const payload = req.body;
  const xVerify = req.headers["x-verify"];

  try {
    // Basic validation
    if (!payload || !payload.merchantId || !payload.transactionId) {
      console.error("Invalid webhook payload");
      return res.status(400).send("Invalid payload");
    }

    // Verify webhook signature (recommended for production)
    if (xVerify) {
      const base64Payload = Buffer.from(JSON.stringify(payload)).toString(
        "base64"
      );
      const expectedChecksum = createChecksum(base64Payload, "/pg/v1/pay");

      if (xVerify !== expectedChecksum) {
        console.error("Webhook signature verification failed");
        return res.status(401).send("Unauthorized");
      }
    }

    const { merchantId, transactionId, merchantTransactionId, state, amount } =
      payload;

    // Find and update order in database
    const updatedOrder = await Order.findOneAndUpdate(
      { merchantOrderId: merchantTransactionId },
      {
        status: state?.toUpperCase() || "UNKNOWN",
        transactionId: transactionId,
        paymentResponse: payload,
        callbackResponse: {
          ...payload,
          webhookReceivedAt: new Date(),
        },
        updatedAt: new Date(),
        ...(state?.toUpperCase() === "COMPLETED" && {
          completedAt: new Date(),
        }),
      },
      { new: true }
    );

    if (updatedOrder) {
      console.log(
        `Webhook processed for order ${merchantTransactionId}, status: ${state}`
      );
    } else {
      console.error(`Order not found for webhook: ${merchantTransactionId}`);
    }

    res.status(200).send("OK");
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).send("Error processing webhook");
  }
});

// Get order details endpoint
router.get("/order/:merchantOrderId", async (req, res) => {
  try {
    const { merchantOrderId } = req.params;
    const order = await Order.findOne({ merchantOrderId }).populate(
      "userId",
      "name email"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    res.json({
      success: true,
      data: {
        merchantOrderId: order.merchantOrderId,
        status: order.status,
        amount: order.amount,
        formattedAmount: order.getFormattedAmount(),
        planName: order.planName,
        planDuration: order.planDuration,
        createdAt: order.createdAt,
        completedAt: order.completedAt,
        transactionId: order.transactionId,
        paymentGateway: order.paymentGateway,
      },
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// Helper function for redirects
function redirectToFrontend(res, status, merchantOrderId) {
  const statusPaths = {
    success: "success",
    failure: "failure",
    error: "error",
    pending: "pending",
    cancelled: "failure",
  };

  const path = statusPaths[status] || "error";
  const redirectUrl = `${FRONTEND_URL}/payment/${path}?orderId=${merchantOrderId}`;

  console.log(`Redirecting to: ${redirectUrl}`);
  return res.redirect(302, redirectUrl);
}

// Helper function to handle status redirects
function handleStatusRedirect(res, status, merchantOrderId, queryParams) {
  if (queryParams.noRedirect === "true") {
    return res.json({
      success: true,
      status,
      merchantOrderId,
    });
  }

  const statusMap = {
    COMPLETED: "success",
    FAILED: "failure",
    CANCELLED: "failure",
    PENDING: "pending",
    REFUNDED: "success",
  };

  return redirectToFrontend(res, statusMap[status] || "error", merchantOrderId);
}

// Helper function to handle status errors
function handleStatusError(res, error, merchantOrderId, queryParams) {
  if (queryParams.noRedirect === "true") {
    const statusCode = error.message.includes("timeout") ? 504 : 500;
    return res.status(statusCode).json({
      success: false,
      error: error.message.includes("timeout")
        ? "Payment gateway timeout"
        : "Error checking payment status",
      code: error.message.includes("timeout")
        ? "GATEWAY_TIMEOUT"
        : "STATUS_CHECK_FAILED",
    });
  }

  return redirectToFrontend(res, "error", merchantOrderId || "unknown");
}

module.exports = router;
