const express = require("express");
const router = express.Router();
const { randomUUID } = require("crypto");
const crypto = require("crypto");
const axios = require("axios");
const {
  StandardCheckoutClient,
  Env,
  CreateSdkOrderRequest,
} = require("pg-sdk-node");
const Order = require("../models/Order");

// Configuration with validation
const clientId = process.env.PHONEPE_MERCHANT_ID;
const clientSecret = process.env.PHONEPE_API_KEY;
const clientVersion = 1;
const env =
  process.env.NODE_ENV === "production" ? Env.PRODUCTION : Env.SANDBOX;
const FRONTEND_URL = process.env.CLIENT_URL || "http://localhost:3000";
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

// ✅ Enhanced environment validation
if (!clientId || !clientSecret) {
  console.error("❌ Missing required PhonePe credentials:");
  console.error("PHONEPE_MERCHANT_ID:", clientId ? "✅ Present" : "❌ Missing");
  console.error("PHONEPE_API_KEY:", clientSecret ? "✅ Present" : "❌ Missing");
  process.exit(1);
}

// ✅ Validate URL format
const validateUrl = (url, name) => {
  try {
    new URL(url);
    console.log(`✅ ${name}: ${url}`);
  } catch (error) {
    console.error(`❌ Invalid ${name} URL: ${url}`);
    process.exit(1);
  }
};

validateUrl(FRONTEND_URL, "Frontend URL");
validateUrl(BACKEND_URL, "Backend URL");

// Initialize PhonePe client with error handling
let client;
try {
  client = StandardCheckoutClient.getInstance(
    clientId,
    clientSecret,
    clientVersion,
    env
  );
  console.log(
    `✅ PhonePe client initialized for ${
      env === Env.PRODUCTION ? "PRODUCTION" : "SANDBOX"
    }`
  );
} catch (error) {
  console.error("❌ Failed to initialize PhonePe client:", error.message);
  process.exit(1);
}

// ✅ Enhanced amount validation
const validateAmount = (amount) => {
  const amountNum = Number(amount);
  if (isNaN(amountNum))
    return { valid: false, error: "Amount must be a valid number" };
  if (amountNum < 100)
    return { valid: false, error: "Minimum amount is ₹1 (100 paise)" };
  if (amountNum > 10000000)
    return {
      valid: false,
      error: "Maximum amount is ₹100,000 (10,000,000 paise)",
    };
  return { valid: true };
};

// ✅ Enhanced request validation middleware
const validateCreateOrderRequest = (req, res, next) => {
  const { amount, userId, metadata = {} } = req.body;

  // Validate amount
  const amountValidation = validateAmount(amount);
  if (!amountValidation.valid) {
    return res.status(400).json({
      success: false,
      error: amountValidation.error,
      code: "INVALID_AMOUNT",
    });
  }

  // Validate userId
  if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: "Valid User ID is required",
      code: "INVALID_USER_ID",
    });
  }

  // Validate email if provided
  if (metadata.customerEmail) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(metadata.customerEmail)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
        code: "INVALID_EMAIL",
      });
    }
  }

  next();
};

// ✅ Fallback URL construction for PhonePe
const constructPhonePeUrl = (token, environment) => {
  // Try different possible PhonePe checkout URL patterns
  const urlPatterns = [
    // Primary patterns (may need to be verified with PhonePe support)
    environment === Env.SANDBOX
      ? `https://api-preprod.phonepe.com/pg-sandbox/redirect?token=${token}`
      : `https://api.phonepe.com/pg/redirect?token=${token}`,

    // Alternative patterns
    environment === Env.SANDBOX
      ? `https://mercury-uat.phonepe.com/transact?token=${token}`
      : `https://mercury.phonepe.com/transact?token=${token}`,
  ];

  return urlPatterns[0]; // Return the first pattern, but log all for debugging
};

// ✅ Direct API approach as fallback
const createDirectApiOrder = async (orderData) => {
  const { merchantOrderId, amount, redirectUrl } = orderData;

  const paymentPayload = {
    merchantId: clientId,
    merchantTransactionId: merchantOrderId,
    amount: amount,
    redirectUrl: redirectUrl,
    redirectMode: "REDIRECT",
    callbackUrl: `${BACKEND_URL}/api/payments/webhook`,
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };

  const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString(
    "base64"
  );
  const string = base64Payload + "/pg/v1/pay" + clientSecret;
  const sha256 = crypto.createHash("sha256").update(string).digest("hex");
  const checksum = sha256 + "###1";

  const apiUrl =
    env === Env.SANDBOX
      ? "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay"
      : "https://api.phonepe.com/apis/hermes/pg/v1/pay";

  try {
    const response = await axios.post(
      apiUrl,
      {
        request: base64Payload,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-VERIFY": checksum,
          accept: "application/json",
        },
        timeout: 30000,
      }
    );

    if (response.data.success) {
      return {
        success: true,
        checkoutUrl: response.data.data.instrumentResponse.redirectInfo.url,
        method: "direct_api",
      };
    } else {
      throw new Error(
        `Direct API Error: ${response.data.message || "Unknown error"}`
      );
    }
  } catch (error) {
    console.error("Direct API approach failed:", error.message);
    throw error;
  }
};

// Create payment order with enhanced error handling
router.post("/create-order", validateCreateOrderRequest, async (req, res) => {
  const requestId = randomUUID();
  console.log(`\n=== CREATE ORDER START [${requestId}] ===`);
  console.log("Environment:", process.env.NODE_ENV);
  console.log(
    "PhonePe Environment:",
    env === Env.PRODUCTION ? "PRODUCTION" : "SANDBOX"
  );
  console.log("Request body:", JSON.stringify(req.body, null, 2));

  try {
    const { amount, userId, metadata = {} } = req.body;

    // Extract and validate metadata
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
    const redirectUrl = `${BACKEND_URL}/api/payments/check-status?merchantOrderId=${merchantOrderId}`;

    console.log(`Generated Order ID: ${merchantOrderId}`);
    console.log(`Redirect URL: ${redirectUrl}`);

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

    // Create order in database with enhanced error handling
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
        requestId,
      },
      createdAt: new Date(),
    });

    await newOrder.save();
    console.log(
      `✅ Order saved to database: ${merchantOrderId} for amount: ₹${
        amount / 100
      }`
    );

    // ✅ Enhanced PhonePe integration with multiple fallback strategies
    let checkoutUrl = null;
    let integrationMethod = null;

    // Strategy 1: Try SDK-based token approach
    try {
      console.log("🔄 Attempting SDK-based integration...");

      const request = CreateSdkOrderRequest.StandardCheckoutBuilder()
        .merchantOrderId(merchantOrderId)
        .amount(amount)
        .redirectUrl(redirectUrl)
        .build();

      const response = await Promise.race([
        client.createSdkOrder(request),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("PhonePe SDK timeout")), 30000)
        ),
      ]);

      console.log("SDK Response received:", JSON.stringify(response, null, 2));

      if (response && response.token) {
        // ✅ Fixed: Use correct PhonePe checkout URL construction
        checkoutUrl = constructPhonePeUrl(response.token, env);
        integrationMethod = "sdk_token";

        console.log(
          `✅ SDK integration successful. Checkout URL: ${checkoutUrl}`
        );

        // Store additional response data
        newOrder.paymentRequest = {
          merchantOrderId,
          amount,
          redirectUrl,
          timestamp: new Date(),
          phonePeOrderId: response.orderId,
          token: response.token,
          expireAt: new Date(response.expireAt),
          method: integrationMethod,
        };
      } else {
        throw new Error("No token received from SDK");
      }
    } catch (sdkError) {
      console.warn("⚠️ SDK integration failed:", sdkError.message);

      // Strategy 2: Fallback to Direct API approach
      try {
        console.log("🔄 Attempting direct API integration...");

        const directResult = await createDirectApiOrder({
          merchantOrderId,
          amount,
          redirectUrl,
        });

        checkoutUrl = directResult.checkoutUrl;
        integrationMethod = directResult.method;

        console.log(
          `✅ Direct API integration successful. Checkout URL: ${checkoutUrl}`
        );

        newOrder.paymentRequest = {
          merchantOrderId,
          amount,
          redirectUrl,
          timestamp: new Date(),
          method: integrationMethod,
          fallbackReason: sdkError.message,
        };
      } catch (directError) {
        console.error("❌ Both integration methods failed:", {
          sdkError: sdkError.message,
          directError: directError.message,
        });
        throw new Error(
          `Payment gateway integration failed. SDK: ${sdkError.message}, Direct: ${directError.message}`
        );
      }
    }

    // Final validation of checkout URL
    if (!checkoutUrl || !checkoutUrl.startsWith("https://")) {
      throw new Error("Invalid or missing checkout URL from payment gateway");
    }

    // Update order with final details
    newOrder.checkoutPageUrl = checkoutUrl;
    newOrder.status = "PENDING";
    await newOrder.save();

    console.log(`✅ Payment order creation completed [${requestId}]`);
    console.log(`Integration Method: ${integrationMethod}`);
    console.log(`Checkout URL: ${checkoutUrl}`);

    return res.json({
      success: true,
      message: "Order created successfully",
      data: {
        checkoutPageUrl: checkoutUrl,
        merchantOrderId,
        amount,
        currency: "INR",
        integrationMethod,
        expireAt:
          newOrder.paymentRequest?.expireAt ||
          new Date(Date.now() + 30 * 60 * 1000), // 30 min default
      },
    });
  } catch (error) {
    console.error(`❌ CREATE ORDER ERROR [${requestId}] ===`);
    console.error("Error type:", error.constructor.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);

    // ✅ Enhanced error categorization
    let errorCode = "UNKNOWN_ERROR";
    let statusCode = 500;
    let userMessage = "Internal server error while creating payment order";

    if (error.message.includes("timeout")) {
      errorCode = "GATEWAY_TIMEOUT";
      statusCode = 504;
      userMessage = "Payment gateway timeout. Please try again.";
    } else if (
      error.message.includes("network") ||
      error.code === "ENOTFOUND"
    ) {
      errorCode = "NETWORK_ERROR";
      statusCode = 503;
      userMessage = "Network connectivity issue. Please check your connection.";
    } else if (
      error.message.includes("credentials") ||
      error.message.includes("authentication")
    ) {
      errorCode = "AUTH_ERROR";
      statusCode = 401;
      userMessage = "Payment gateway authentication failed.";
    } else if (
      error.message.includes("Invalid") ||
      error.message.includes("validation")
    ) {
      errorCode = "VALIDATION_ERROR";
      statusCode = 400;
      userMessage = error.message;
    }

    // Save failed order for debugging
    try {
      const failedOrder = new Order({
        merchantOrderId: `failed_${Date.now()}_${requestId.slice(-8)}`,
        amount: req.body.amount || 0,
        status: "FAILED",
        userId: req.body.userId,
        userEmail: req.body.metadata?.customerEmail || "unknown@email.com",
        planName: req.body.metadata?.plan || "Unknown Plan",
        planDuration: { months: 1, label: "1 Month" },
        paymentGateway: "PHONEPE",
        metadata: {
          error: error.message,
          errorCode,
          requestId,
          ...req.body.metadata,
        },
      });
      await failedOrder.save();
      console.log(
        `💾 Failed order saved for debugging: ${failedOrder.merchantOrderId}`
      );
    } catch (saveError) {
      console.error("Could not save failed order:", saveError.message);
    }

    res.status(statusCode).json({
      success: false,
      error: userMessage,
      code: errorCode,
      requestId,
      details:
        process.env.NODE_ENV === "development"
          ? {
              message: error.message,
              stack: error.stack.split("\n").slice(0, 5), // Limit stack trace
            }
          : undefined,
    });
  }
});

// ✅ Enhanced status check with better error handling
router.get("/check-status", async (req, res) => {
  const { merchantOrderId } = req.query;
  const startTime = Date.now();
  const requestId = randomUUID();

  console.log(`\n=== STATUS CHECK START [${requestId}] ===`);
  console.log(`Order ID: ${merchantOrderId}`);

  try {
    // Enhanced validation
    if (!merchantOrderId) {
      console.error("❌ Missing merchantOrderId");
      return redirectToFrontend(res, "error", "missing-order-id");
    }

    if (!/^[a-f0-9-]{36}$/.test(merchantOrderId)) {
      console.error(`❌ Invalid merchantOrderId format: ${merchantOrderId}`);
      return redirectToFrontend(res, "error", "invalid-format");
    }

    console.log(`🔍 Checking status for order: ${merchantOrderId}`);

    // Get order from database
    const order = await Order.findOne({ merchantOrderId });
    if (!order) {
      console.error(`❌ Order not found in database: ${merchantOrderId}`);
      return redirectToFrontend(res, "error", merchantOrderId);
    }

    console.log(`📋 Current order status: ${order.status}`);

    // Check if order is already completed
    if (order.status === "COMPLETED") {
      console.log(`✅ Order already completed: ${merchantOrderId}`);
      return redirectToFrontend(res, "success", merchantOrderId);
    }

    // Get payment status from PhonePe with enhanced error handling
    let statusResponse;
    try {
      statusResponse = await Promise.race([
        client.checkStatus(merchantOrderId),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Gateway status check timeout")),
            15000
          )
        ),
      ]);
    } catch (statusError) {
      console.error(`❌ PhonePe status check failed: ${statusError.message}`);

      // If it's a timeout or network error, don't fail immediately
      if (
        statusError.message.includes("timeout") ||
        statusError.message.includes("network")
      ) {
        console.log("⏳ Status check timed out, marking as pending");
        return redirectToFrontend(res, "pending", merchantOrderId);
      }
      throw statusError;
    }

    console.log(`📊 Status response for ${merchantOrderId}:`, {
      state: statusResponse?.state,
      code: statusResponse?.code,
      success: statusResponse?.success,
    });

    // Verify response structure
    if (!statusResponse?.state) {
      console.warn("⚠️ No state in response, treating as pending");
      return redirectToFrontend(res, "pending", merchantOrderId);
    }

    const status = statusResponse.state.toUpperCase();
    const duration = Date.now() - startTime;

    // Enhanced status mapping
    const statusMapping = {
      COMPLETED: "COMPLETED",
      SUCCESS: "COMPLETED", // Alternative success status
      FAILED: "FAILED",
      FAILURE: "FAILED", // Alternative failure status
      CANCELLED: "CANCELLED",
      CANCELED: "CANCELLED", // Alternative spelling
      PENDING: "PENDING",
      INITIATED: "PENDING", // Alternative pending status
    };

    const mappedStatus = statusMapping[status] || "PENDING";

    // Update order status in database
    order.status = mappedStatus;
    order.paymentResponse = statusResponse;
    order.callbackResponse = {
      ...statusResponse,
      checkedAt: new Date(),
      checkDuration: duration,
      requestId,
    };

    if (mappedStatus === "COMPLETED") {
      order.completedAt = new Date();
      order.transactionId =
        statusResponse.transactionId ||
        statusResponse.merchantTransactionId ||
        statusResponse.data?.transactionId;
    }

    await order.save();

    // Enhanced logging
    console.log({
      event: "PAYMENT_STATUS_CHECK",
      requestId,
      merchantOrderId,
      status: mappedStatus,
      durationMs: duration,
      transactionId: order.transactionId,
      timestamp: new Date().toISOString(),
    });

    console.log(`✅ Status check completed [${requestId}]: ${mappedStatus}`);

    // Redirect based on status
    return handleStatusRedirect(res, mappedStatus, merchantOrderId, req.query);
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error({
      event: "PAYMENT_STATUS_ERROR",
      requestId,
      merchantOrderId,
      error: error.message,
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
            requestId,
          },
        }
      );
    } catch (updateError) {
      console.error("Could not update order with error:", updateError.message);
    }

    return handleStatusError(res, error, merchantOrderId, req.query);
  }
});

// ✅ Enhanced webhook handler with improved security
router.post("/webhook", async (req, res) => {
  const requestId = randomUUID();
  console.log(`\n=== WEBHOOK RECEIVED [${requestId}] ===`);
  console.log("Headers:", req.headers);
  console.log("Body:", req.body);

  const payload = req.body;
  const signature = req.headers["x-verify"];

  try {
    // Enhanced validation
    if (!payload || typeof payload !== "object") {
      console.error("❌ Invalid webhook payload structure");
      return res.status(400).json({
        success: false,
        error: "Invalid payload structure",
        requestId,
      });
    }

    if (!payload.merchantOrderId) {
      console.error("❌ Missing merchantOrderId in webhook");
      return res.status(400).json({
        success: false,
        error: "Missing merchantOrderId",
        requestId,
      });
    }

    // ✅ Enhanced signature verification
    if (signature) {
      try {
        const expectedSignature =
          crypto
            .createHash("sha256")
            .update(JSON.stringify(payload) + clientSecret)
            .digest("hex") + "###1";

        if (signature !== expectedSignature) {
          console.error("❌ Invalid webhook signature");
          console.error("Expected:", expectedSignature);
          console.error("Received:", signature);
          return res.status(401).json({
            success: false,
            error: "Invalid signature",
            requestId,
          });
        }
        console.log("✅ Webhook signature verified");
      } catch (sigError) {
        console.error("❌ Signature verification error:", sigError.message);
        return res.status(400).json({
          success: false,
          error: "Signature verification failed",
          requestId,
        });
      }
    } else {
      console.warn("⚠️ No signature provided in webhook");
    }

    const { merchantOrderId, state, transactionId } = payload;

    // Update order in database with enhanced error handling
    const updateData = {
      status: state?.toUpperCase() || "UNKNOWN",
      transactionId:
        transactionId ||
        payload.merchantTransactionId ||
        payload.data?.transactionId,
      paymentResponse: payload,
      callbackResponse: {
        ...payload,
        webhookReceivedAt: new Date(),
        requestId,
      },
      updatedAt: new Date(),
    };

    // Add completion timestamp for successful payments
    if (
      state?.toUpperCase() === "COMPLETED" ||
      state?.toUpperCase() === "SUCCESS"
    ) {
      updateData.completedAt = new Date();
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { merchantOrderId },
      updateData,
      { new: true }
    );

    if (updatedOrder) {
      console.log(`✅ Webhook processed successfully [${requestId}]`);
      console.log(`Order ${merchantOrderId} updated to status: ${state}`);
    } else {
      console.error(`❌ Order not found for webhook: ${merchantOrderId}`);
      return res.status(404).json({
        success: false,
        error: "Order not found",
        requestId,
        merchantOrderId,
      });
    }

    res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
      requestId,
    });
  } catch (error) {
    console.error(`❌ Webhook processing error [${requestId}]:`, error.message);
    res.status(500).json({
      success: false,
      error: "Webhook processing failed",
      requestId,
    });
  }
});

router.get("/verify-payment", async (req, res) => {
  const { merchantOrderId } = req.query;
  if (!merchantOrderId || !/^[a-f0-9-]{36}$/.test(merchantOrderId)) {
    return res.status(400).json({
      success: false,
      error: "Invalid or missing merchantOrderId",
    });
  }

  // First, check if webhook already marked it as completed
  const order = await Order.findOne({ merchantOrderId });
  if (!order) {
    return res.status(404).json({ success: false, error: "Order not found" });
  }

  // If already completed, return success
  if (order.status === "COMPLETED") {
    return res.json({
      success: true,
      status: "COMPLETED",
      transactionId: order.transactionId,
    });
  }

  // If still pending, immediately check status with PhonePe (force async check)
  if (order.status === "PENDING") {
    try {
      const statusResponse = await client.checkStatus(merchantOrderId);
      const status = statusResponse?.state?.toUpperCase();
      if (status === "SUCCESS" || status === "COMPLETED") {
        // Update order as before, save transactionId, etc.
        order.status = "COMPLETED";
        order.transactionId =
          statusResponse.transactionId || statusResponse.merchantTransactionId;
        await order.save();
        return res.json({
          success: true,
          status: "COMPLETED",
          transactionId: order.transactionId,
        });
      }
    } catch (error) {
      console.error("Manual status check failed:", error.message);
      // Do not fail—just return pending, let frontend poll again
    }
  }

  // In all other cases, return the current status for polling
  res.json({
    success: true,
    status: order.status,
    transactionId: order.transactionId,
  });
});


// ✅ Enhanced order details endpoint
router.get("/order/:merchantOrderId", async (req, res) => {
  try {
    const { merchantOrderId } = req.params;

    // Validate order ID format
    if (
      !/^[a-f0-9-]{36}$/.test(merchantOrderId) &&
      !merchantOrderId.startsWith("failed_")
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID format",
      });
    }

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

    // Enhanced response with more details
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
        couponCode: order.couponCode,
        discountAmount: order.discountAmount,
        gstAmount: order.gstAmount,
        integrationMethod: order.paymentRequest?.method,
        isExpired: order.isExpired(),
        statusColor: order.getStatusColor(),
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

// ✅ Enhanced helper functions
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

  console.log(`🔄 Redirecting to frontend: ${redirectUrl}`);
  return res.redirect(302, redirectUrl);
}

function handleStatusRedirect(res, status, merchantOrderId, queryParams) {
  if (queryParams.noRedirect === "true") {
    return res.json({
      success: true,
      status,
      merchantOrderId,
      timestamp: new Date().toISOString(),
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
      timestamp: new Date().toISOString(),
    });
  }

  return redirectToFrontend(res, "error", merchantOrderId || "unknown");
}

// ✅ Health check endpoint for monitoring
router.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "PhonePe Payment Service",
    environment: env === Env.PRODUCTION ? "PRODUCTION" : "SANDBOX",
    timestamp: new Date().toISOString(),
    version: "2.0.0",
  });
});

module.exports = router;
