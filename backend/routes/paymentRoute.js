// const express = require("express");
// const router = express.Router();
// const { randomUUID } = require("crypto");
// const {
//   StandardCheckoutClient,
//   Env,
//   CreateSdkOrderRequest,
// } = require("pg-sdk-node");
// const Order = require("../models/Order");

// // Configuration
// const clientId = process.env.PHONEPE_MERCHANT_ID;
// const clientSecret = process.env.PHONEPE_API_KEY;
// const clientVersion = 1;
// const env =
//   process.env.NODE_ENV === "production" ? Env.PRODUCTION : Env.SANDBOX;
// const FRONTEND_URL = process.env.CLIENT_URL || "http://localhost:3000";
// const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

// // Initialize PhonePe client
// const client = StandardCheckoutClient.getInstance(
//   clientId,
//   clientSecret,
//   clientVersion,
//   env
// );

// // Helper function to validate amount
// const validateAmount = (amount) => {
//   const amountNum = Number(amount);
//   return (
//     !isNaN(amountNum) &&
//     amountNum >= 100 && // Minimum ₹1 (100 paise)
//     amountNum <= 10000000 // Maximum ₹100,000 (10,000,000 paise)
//   );
// };

// // Create payment order
// router.post("/create-order", async (req, res) => {
//   try {
//     const { amount, userId, metadata = {} } = req.body;

//     // Validate input
//     if (!amount || !validateAmount(amount)) {
//       return res.status(400).json({
//         success: false,
//         error: "Invalid amount. Must be between ₹1 and ₹100,000",
//       });
//     }

//     if (!userId) {
//       return res.status(400).json({
//         success: false,
//         error: "User ID is required",
//       });
//     }

//     // Extract required fields from metadata
//     const {
//       plan = "Unknown Plan",
//       duration = "1 Month",
//       customerName = "Unknown Customer",
//       customerEmail = "unknown@email.com",
//       customerPhone = "",
//       coupon = null,
//       discount = 0,
//     } = metadata;

//     const merchantOrderId = randomUUID();
//     const redirectUrl = `${BACKEND_URL}/api/payments/check-status?merchantOrderId=${merchantOrderId}`;

//     // Parse duration to extract months
//     let durationMonths = 1;
//     let durationLabel = "1 Month";

//     if (typeof duration === "string") {
//       durationLabel = duration;
//       if (duration.includes("6")) durationMonths = 6;
//       else if (
//         duration.includes("12") ||
//         duration.toLowerCase().includes("year")
//       )
//         durationMonths = 12;
//       else if (duration.includes("24") || duration.includes("2 year"))
//         durationMonths = 24;
//     }

//     // Create order in database with proper structure
//     const newOrder = new Order({
//       merchantOrderId,
//       amount,
//       currency: "INR",
//       status: "CREATED",
//       userId,
//       userEmail: customerEmail,
//       planName: plan,
//       planDuration: {
//         months: durationMonths,
//         label: durationLabel,
//       },
//       couponCode: coupon,
//       discountAmount: discount || 0,
//       gstAmount: Math.round(amount * 0.15), // Approximate GST from total
//       gstPercentage: 18,
//       paymentGateway: "PHONEPE",
//       ipAddress: req.ip || req.connection.remoteAddress,
//       userAgent: req.get("User-Agent"),
//       metadata: {
//         ...metadata,
//         customerName,
//         customerPhone,
//       },
//       createdAt: new Date(),
//     });

//     await newOrder.save();
//     console.log(
//       `Order created: ${merchantOrderId} for amount: ₹${amount / 100}`
//     );

//     // Correct PhonePe payment request
//     const request = CreateSdkOrderRequest.StandardCheckoutBuilder()
//       .merchantOrderId(merchantOrderId)
//       .amount(amount)
//       .redirectUrl(redirectUrl)
//       .build();

//     console.log("Making PhonePe API call...");
//     const response = await client.createSdkOrder(request);

//     console.log("Full PhonePe response:", JSON.stringify(response, null, 2));

//     // **NEW: Handle the token-based response correctly**
//     let checkoutUrl;

//     if (response && response.token) {
//       // Construct the checkout URL using the token
//       const baseUrl =
//         env === Env.SANDBOX
//           ? "https://standard-sandbox.phonepe.com/standard-checkout"
//           : "https://standard.phonepe.com/standard-checkout";

//       checkoutUrl = `${baseUrl}?token=${response.token}`;
//     } else {
//       console.error("No token received in response:", response);
//       throw new Error("Invalid response from payment gateway - no token found");
//     }

//     console.log(`Payment initiated: ${merchantOrderId}, URL: ${checkoutUrl}`);

//     // Update order with payment initiation details
//     newOrder.checkoutPageUrl = checkoutUrl;
//     newOrder.status = "PENDING";
//     newOrder.paymentRequest = {
//       merchantOrderId,
//       amount,
//       redirectUrl,
//       timestamp: new Date(),
//       phonePeOrderId: response.orderId, // Store PhonePe's order ID
//       token: response.token, // Store the token
//       expireAt: new Date(response.expireAt), // Store expiration time
//     };
//     await newOrder.save();

//     return res.json({
//       success: true,
//       message: "Order created successfully",
//       data: {
//         checkoutPageUrl: checkoutUrl,
//         merchantOrderId,
//         amount,
//         currency: "INR",
//         phonePeOrderId: response.orderId,
//         expireAt: response.expireAt,
//       },
//     });
//   } catch (error) {
//     console.error("Error creating order:", error);

//     // Try to save failed order for debugging
//     try {
//       const failedOrder = new Order({
//         merchantOrderId: `failed_${Date.now()}`,
//         amount: req.body.amount || 0,
//         status: "FAILED",
//         userId: req.body.userId,
//         userEmail: req.body.metadata?.customerEmail || "unknown@email.com",
//         planName: req.body.metadata?.plan || "Unknown Plan",
//         planDuration: { months: 1, label: "1 Month" },
//         paymentGateway: "PHONEPE",
//         metadata: { error: error.message, ...req.body.metadata },
//       });
//       await failedOrder.save();
//     } catch (saveError) {
//       console.error("Could not save failed order:", saveError);
//     }

//     res.status(500).json({
//       success: false,
//       error: "Internal server error while creating payment order",
//       details:
//         process.env.NODE_ENV === "development" ? error.message : undefined,
//     });
//   }
// });

// // Payment status check endpoint
// router.get("/check-status", async (req, res) => {
//   const { merchantOrderId } = req.query;
//   const startTime = Date.now();

//   try {
//     // Validate input
//     if (!merchantOrderId || !/^[\w-]+$/.test(merchantOrderId)) {
//       console.error(`Invalid merchantOrderId: ${merchantOrderId}`);
//       return redirectToFrontend(res, "error", "invalid");
//     }

//     console.log(`Checking status for order: ${merchantOrderId}`);

//     // Get order from database
//     const order = await Order.findOne({ merchantOrderId });
//     if (!order) {
//       console.error(`Order not found: ${merchantOrderId}`);
//       return redirectToFrontend(res, "error", merchantOrderId);
//     }

//     // Check if order is already completed
//     if (order.status === "COMPLETED") {
//       console.log(`Order already completed: ${merchantOrderId}`);
//       return redirectToFrontend(res, "success", merchantOrderId);
//     }

//     // Get payment status from PhonePe (correct method)
//     const statusResponse = await Promise.race([
//       client.checkStatus(merchantOrderId),
//       new Promise((_, reject) =>
//         setTimeout(() => reject(new Error("Gateway timeout")), 15000)
//       ),
//     ]);

//     console.log(`Status response for ${merchantOrderId}:`, {
//       state: statusResponse?.state,
//       code: statusResponse?.code,
//     });

//     // Verify response structure
//     if (!statusResponse?.state) {
//       throw new Error("Invalid gateway response - no state");
//     }

//     const status = statusResponse.state.toUpperCase();
//     const duration = Date.now() - startTime;

//     // Map PhonePe status to our status
//     const statusMapping = {
//       COMPLETED: "COMPLETED",
//       FAILED: "FAILED",
//       CANCELLED: "CANCELLED",
//       PENDING: "PENDING",
//     };

//     const mappedStatus = statusMapping[status] || status;

//     // Update order status in database
//     order.status = mappedStatus;
//     order.paymentResponse = statusResponse;
//     order.callbackResponse = {
//       ...statusResponse,
//       checkedAt: new Date(),
//       checkDuration: duration,
//     };

//     if (mappedStatus === "COMPLETED") {
//       order.completedAt = new Date();
//       order.transactionId =
//         statusResponse.transactionId || statusResponse.merchantTransactionId;
//     }

//     await order.save();

//     // Log status check
//     console.log({
//       event: "PAYMENT_STATUS_CHECK",
//       merchantOrderId,
//       status: mappedStatus,
//       durationMs: duration,
//       transactionId: statusResponse.transactionId,
//       timestamp: new Date().toISOString(),
//     });

//     // Redirect based on status
//     return handleStatusRedirect(res, mappedStatus, merchantOrderId, req.query);
//   } catch (error) {
//     const duration = Date.now() - startTime;
//     console.error({
//       event: "PAYMENT_STATUS_ERROR",
//       merchantOrderId,
//       error: error.message,
//       stack: error.stack,
//       durationMs: duration,
//       timestamp: new Date().toISOString(),
//     });

//     // Update order with error
//     try {
//       await Order.findOneAndUpdate(
//         { merchantOrderId },
//         {
//           status: "FAILED",
//           callbackResponse: {
//             error: error.message,
//             timestamp: new Date(),
//           },
//         }
//       );
//     } catch (updateError) {
//       console.error("Could not update order with error:", updateError);
//     }

//     return handleStatusError(res, error, merchantOrderId, req.query);
//   }
// });

// // Payment webhook handler
// router.post("/webhook", async (req, res) => {
//   console.log("Webhook received:", req.body);
//   const payload = req.body;
//   const signature = req.headers["x-verify"];

//   try {
//     // Basic validation
//     if (!payload || !payload.merchantOrderId) {
//       console.error("Invalid webhook payload");
//       return res.status(400).send("Invalid payload");
//     }

//     const { merchantOrderId, state, transactionId } = payload;

//     // Update order in database
//     const updatedOrder = await Order.findOneAndUpdate(
//       { merchantOrderId },
//       {
//         status: state?.toUpperCase() || "UNKNOWN",
//         transactionId: transactionId || payload.merchantTransactionId,
//         paymentResponse: payload,
//         callbackResponse: {
//           ...payload,
//           webhookReceivedAt: new Date(),
//         },
//         updatedAt: new Date(),
//         ...(state?.toUpperCase() === "COMPLETED" && {
//           completedAt: new Date(),
//         }),
//       },
//       { new: true }
//     );

//     if (updatedOrder) {
//       console.log(
//         `Webhook processed for order ${merchantOrderId}, status: ${state}`
//       );
//     } else {
//       console.error(`Order not found for webhook: ${merchantOrderId}`);
//     }

//     res.status(200).send("OK");
//   } catch (error) {
//     console.error("Webhook error:", error);
//     res.status(500).send("Error processing webhook");
//   }
// });

// // Get order details endpoint
// router.get("/order/:merchantOrderId", async (req, res) => {
//   try {
//     const { merchantOrderId } = req.params;
//     const order = await Order.findOne({ merchantOrderId }).populate(
//       "userId",
//       "name email"
//     );

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         error: "Order not found",
//       });
//     }

//     res.json({
//       success: true,
//       data: {
//         merchantOrderId: order.merchantOrderId,
//         status: order.status,
//         amount: order.amount,
//         formattedAmount: order.getFormattedAmount(),
//         planName: order.planName,
//         planDuration: order.planDuration,
//         createdAt: order.createdAt,
//         completedAt: order.completedAt,
//         transactionId: order.transactionId,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching order:", error);
//     res.status(500).json({
//       success: false,
//       error: "Internal server error",
//     });
//   }
// });

// // Helper function for redirects
// function redirectToFrontend(res, status, merchantOrderId) {
//   const statusPaths = {
//     success: "success",
//     failure: "failure",
//     error: "error",
//     pending: "pending",
//     cancelled: "failure",
//   };

//   const path = statusPaths[status] || "error";
//   const redirectUrl = `${FRONTEND_URL}/payment/${path}?orderId=${merchantOrderId}`;

//   console.log(`Redirecting to: ${redirectUrl}`);
//   return res.redirect(302, redirectUrl);
// }

// // Helper function to handle status redirects
// function handleStatusRedirect(res, status, merchantOrderId, queryParams) {
//   if (queryParams.noRedirect === "true") {
//     return res.json({
//       success: true,
//       status,
//       merchantOrderId,
//     });
//   }

//   const statusMap = {
//     COMPLETED: "success",
//     FAILED: "failure",
//     CANCELLED: "failure",
//     PENDING: "pending",
//     REFUNDED: "success", // Treat refund as success for now
//   };

//   return redirectToFrontend(res, statusMap[status] || "error", merchantOrderId);
// }

// // Helper function to handle status errors
// function handleStatusError(res, error, merchantOrderId, queryParams) {
//   if (queryParams.noRedirect === "true") {
//     const statusCode = error.message.includes("timeout") ? 504 : 500;
//     return res.status(statusCode).json({
//       success: false,
//       error: error.message.includes("timeout")
//         ? "Payment gateway timeout"
//         : "Error checking payment status",
//       code: error.message.includes("timeout")
//         ? "GATEWAY_TIMEOUT"
//         : "STATUS_CHECK_FAILED",
//     });
//   }

//   return redirectToFrontend(res, "error", merchantOrderId || "unknown");
// }

// module.exports = router;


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
const clientId = process.env.PHONEPE_MERCHANT_ID;
const clientSecret = process.env.PHONEPE_API_KEY;
const clientVersion = 1;
const env =
  process.env.NODE_ENV === "production" ? Env.PRODUCTION : Env.SANDBOX;
const FRONTEND_URL = process.env.CLIENT_URL || "http://localhost:3000";
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

// Initialize PhonePe client
const client = StandardCheckoutClient.getInstance(
  clientId,
  clientSecret,
  clientVersion,
  env
);

// Helper function to validate amount
const validateAmount = (amount) => {
  const amountNum = Number(amount);
  return (
    !isNaN(amountNum) &&
    amountNum >= 100 && // Minimum ₹1 (100 paise)
    amountNum <= 10000000 // Maximum ₹100,000 (10,000,000 paise)
  );
};

// Create payment order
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
    const redirectUrl = `${BACKEND_URL}/api/payments/check-status?merchantOrderId=${merchantOrderId}`;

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

    // Create order in database with proper structure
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
      gstAmount: Math.round(amount * 0.15), // Approximate GST from total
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

    // ✅ FIXED: Use Direct API Approach Instead of Token-Based
    const axios = require("axios");
    const crypto = require("crypto");

    // Create payment payload for direct API call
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

    // Base64 encode the payload
    const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString(
      "base64"
    );

    // Create checksum
    const string = base64Payload + "/pg/v1/pay" + clientSecret;
    const sha256 = crypto.createHash("sha256").update(string).digest("hex");
    const checksum = sha256 + "###1";

    // ✅ CORRECT PhonePe API URLs
    const apiUrl =
      env === Env.SANDBOX
        ? "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay"
        : "https://api.phonepe.com/apis/hermes/pg/v1/pay";

    console.log(`Making PhonePe API call to: ${apiUrl}`);

    // Make direct API call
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
      }
    );

    console.log("PhonePe API response:", response.data);

    if (response.data.success) {
      // ✅ Extract checkout URL from correct response structure
      const checkoutUrl =
        response.data.data.instrumentResponse.redirectInfo.url;

      console.log(`Payment initiated: ${merchantOrderId}, URL: ${checkoutUrl}`);

      // Update order with payment initiation details
      newOrder.checkoutPageUrl = checkoutUrl;
      newOrder.status = "PENDING";
      newOrder.paymentRequest = {
        merchantOrderId,
        amount,
        redirectUrl,
        timestamp: new Date(),
        phonepeResponse: response.data,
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
        },
      });
    } else {
      throw new Error(
        `PhonePe API Error: ${
          response.data.message || "Payment initiation failed"
        }`
      );
    }
  } catch (error) {
    console.error("Error creating order:", error);

    // Try to save failed order for debugging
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

    // ✅ FIXED: Use direct API call for status check
    const axios = require("axios");
    const crypto = require("crypto");

    // Create status check payload
    const statusPayload = `/pg/v1/status/${clientId}/${merchantOrderId}`;
    const statusChecksum =
      crypto
        .createHash("sha256")
        .update(statusPayload + clientSecret)
        .digest("hex") + "###1";

    const statusUrl =
      env === Env.SANDBOX
        ? `https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/status/${clientId}/${merchantOrderId}`
        : `https://api.phonepe.com/apis/hermes/pg/v1/status/${clientId}/${merchantOrderId}`;

    const statusResponse = await Promise.race([
      axios.get(statusUrl, {
        headers: {
          "Content-Type": "application/json",
          "X-VERIFY": statusChecksum,
          "X-MERCHANT-ID": clientId,
          accept: "application/json",
        },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gateway timeout")), 15000)
      ),
    ]);

    console.log(`Status response for ${merchantOrderId}:`, statusResponse.data);

    // Verify response structure
    if (!statusResponse.data?.success || !statusResponse.data?.data?.state) {
      throw new Error("Invalid gateway response - no state");
    }

    const status = statusResponse.data.data.state.toUpperCase();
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
      ...statusResponse.data,
      checkedAt: new Date(),
      checkDuration: duration,
    };

    if (mappedStatus === "COMPLETED") {
      order.completedAt = new Date();
      order.transactionId =
        statusResponse.data.data.transactionId ||
        statusResponse.data.data.merchantTransactionId;
    }

    await order.save();

    // Log status check
    console.log({
      event: "PAYMENT_STATUS_CHECK",
      merchantOrderId,
      status: mappedStatus,
      durationMs: duration,
      transactionId: statusResponse.data.data?.transactionId,
      timestamp: new Date().toISOString(),
    });

    // Redirect based on status
    return handleStatusRedirect(res, mappedStatus, merchantOrderId, req.query);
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

    return handleStatusError(res, error, merchantOrderId, req.query);
  }
});

// Payment webhook handler
router.post("/webhook", async (req, res) => {
  console.log("Webhook received:", req.body);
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
    REFUNDED: "success", // Treat refund as success for now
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
