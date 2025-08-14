const express = require("express");
const router = express.Router();
const { randomUUID } = require("crypto");
const {
  StandardCheckoutClient,
  Env,
  CreateSdkOrderRequest,
} = require("pg-sdk-node");
const Order = require("../models/Order");

// Configuration
const config = {
  clientId: process.env.PHONEPE_MERCHANT_ID,
  clientSecret: process.env.PHONEPE_API_KEY,
  clientVersion: 1,
  env: process.env.NODE_ENV === "production" ? Env.PRODUCTION : Env.SANDBOX,
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  backendUrl: process.env.BACKEND_URL || "http://localhost:5000",
  minAmount: 100, // 1 INR (100 paise)
  maxAmount: 10000000, // 100,000 INR (10,000,000 paise)
  gstPercentage: 18,
};

// Initialize PhonePe client
const paymentClient = StandardCheckoutClient.getInstance(
  config.clientId,
  config.clientSecret,
  config.clientVersion,
  config.env
);

// Helper functions
const helpers = {
  validateAmount: (amount) => {
    const amountNum = Number(amount);
    return (
      !isNaN(amountNum) &&
      amountNum >= config.minAmount &&
      amountNum <= config.maxAmount
    );
  },

  parseDuration: (duration) => {
    let months = 1;
    let label = "1 Month";

    if (typeof duration === "string") {
      label = duration;
      if (duration.includes("6")) months = 6;
      else if (
        duration.includes("12") ||
        duration.toLowerCase().includes("year")
      )
        months = 12;
      else if (duration.includes("24") || duration.includes("2 year"))
        months = 24;
    }

    return { months, label };
  },

  redirectToFrontend: (res, status, merchantOrderId) => {
    const statusPaths = {
      success: "success",
      failure: "failure",
      error: "error",
      pending: "pending",
      cancelled: "failure",
    };

    const path = statusPaths[status] || "error";
    const redirectUrl = `${config.frontendUrl}/payment/${path}?orderId=${merchantOrderId}`;
    return res.redirect(302, redirectUrl);
  },

  handleStatusRedirect: (res, status, merchantOrderId, queryParams) => {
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

    return helpers.redirectToFrontend(
      res,
      statusMap[status] || "error",
      merchantOrderId
    );
  },

  handleStatusError: (res, error, merchantOrderId, queryParams) => {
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

    return helpers.redirectToFrontend(
      res,
      "error",
      merchantOrderId || "unknown"
    );
  },
};

// Create payment order
router.post("/create-order", async (req, res) => {
  try {
    const { amount, userId, metadata = {} } = req.body;

    // Validate input
    if (!amount || !helpers.validateAmount(amount)) {
      return res.status(400).json({
        success: false,
        error: `Invalid amount. Must be between ₹${
          config.minAmount / 100
        } and ₹${config.maxAmount / 100}`,
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "User ID is required",
      });
    }

    // Extract metadata fields with defaults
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
    const redirectUrl = `${config.backendUrl}/api/payments/check-status?merchantOrderId=${merchantOrderId}`;
    const { months: durationMonths, label: durationLabel } =
      helpers.parseDuration(duration);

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
      gstAmount: Math.round(amount * (config.gstPercentage / 100)),
      gstPercentage: config.gstPercentage,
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

    // Create PhonePe payment request
    const request = CreateSdkOrderRequest.StandardCheckoutBuilder()
      .merchantOrderId(merchantOrderId)
      .amount(amount)
      .redirectUrl(redirectUrl)
      .build();

    const response = await paymentClient.createSdkOrder(request);

    // Handle response and construct checkout URL
    if (!response?.token) {
      throw new Error("Invalid response from payment gateway - no token found");
    }

    const baseUrl =
      config.env === Env.SANDBOX
        ? "https://standard-sandbox.phonepe.com/standard-checkout"
        : "https://standard.phonepe.com/standard-checkout";

    const checkoutUrl = `${baseUrl}?token=${response.token}`;

    // Update order with payment details
    newOrder.checkoutPageUrl = checkoutUrl;
    newOrder.status = "PENDING";
    newOrder.paymentRequest = {
      merchantOrderId,
      amount,
      redirectUrl,
      timestamp: new Date(),
      phonePeOrderId: response.orderId,
      token: response.token,
      expireAt: new Date(response.expireAt),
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
        phonePeOrderId: response.orderId,
        expireAt: response.expireAt,
      },
    });
  } catch (error) {
    console.error("Error creating order:", error);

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
        metadata: { error: error.message, ...req.body.metadata },
      });
      await failedOrder.save();
    } catch (saveError) {
      console.error("Could not save failed order:", saveError);
    }

    res.status(500).json({
      success: false,
      error: "Internal server error while creating payment order",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Payment status check endpoint
router.get("/check-status", async (req, res) => {
  const { merchantOrderId } = req.query;
  const startTime = Date.now();

  try {
    // Validate input
    if (!merchantOrderId || !/^[\w-]+$/.test(merchantOrderId)) {
      console.error(`Invalid merchantOrderId: ${merchantOrderId}`);
      return helpers.redirectToFrontend(res, "error", "invalid");
    }

    // Get order from database
    const order = await Order.findOne({ merchantOrderId });
    if (!order) {
      console.error(`Order not found: ${merchantOrderId}`);
      return helpers.redirectToFrontend(res, "error", merchantOrderId);
    }

    // Check if order is already completed
    if (order.status === "COMPLETED") {
      return helpers.redirectToFrontend(res, "success", merchantOrderId);
    }

    // Get payment status from PhonePe with timeout
    const statusResponse = await Promise.race([
      paymentClient.checkStatus(merchantOrderId),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gateway timeout")), 15000)
      ),
    ]);

    if (!statusResponse?.state) {
      throw new Error("Invalid gateway response - no state");
    }

    const status = statusResponse.state.toUpperCase();
    const duration = Date.now() - startTime;

    // Map PhonePe status to our status
    const statusMapping = {
      COMPLETED: "COMPLETED",
      FAILED: "FAILED",
      CANCELLED: "CANCELLED",
      PENDING: "PENDING",
    };

    const mappedStatus = statusMapping[status] || status;

    // Update order status
    order.status = mappedStatus;
    order.paymentResponse = statusResponse;
    order.callbackResponse = {
      ...statusResponse,
      checkedAt: new Date(),
      checkDuration: duration,
    };

    if (mappedStatus === "COMPLETED") {
      order.completedAt = new Date();
      order.transactionId =
        statusResponse.transactionId || statusResponse.merchantTransactionId;
    }

    await order.save();

    // Log status check
    console.log({
      event: "PAYMENT_STATUS_CHECK",
      merchantOrderId,
      status: mappedStatus,
      durationMs: duration,
      transactionId: statusResponse.transactionId,
      timestamp: new Date().toISOString(),
    });

    // Redirect based on status
    return helpers.handleStatusRedirect(
      res,
      mappedStatus,
      merchantOrderId,
      req.query
    );
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error({
      event: "PAYMENT_STATUS_ERROR",
      merchantOrderId,
      error: error.message,
      stack: error.stack,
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
            error: error.message,
            timestamp: new Date(),
          },
        }
      );
    } catch (updateError) {
      console.error("Could not update order with error:", updateError);
    }

    return helpers.handleStatusError(res, error, merchantOrderId, req.query);
  }
});

// Payment webhook handler
router.post("/webhook", async (req, res) => {
  const payload = req.body;
  const signature = req.headers["x-verify"];

  try {
    // Basic validation
    if (!payload || !payload.merchantOrderId) {
      console.error("Invalid webhook payload");
      return res.status(400).send("Invalid payload");
    }

    const { merchantOrderId, state, transactionId } = payload;

    // Update order in database
    const updatedOrder = await Order.findOneAndUpdate(
      { merchantOrderId },
      {
        status: state?.toUpperCase() || "UNKNOWN",
        transactionId: transactionId || payload.merchantTransactionId,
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
        `Webhook processed for order ${merchantOrderId}, status: ${state}`
      );
    } else {
      console.error(`Order not found for webhook: ${merchantOrderId}`);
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

module.exports = router;
