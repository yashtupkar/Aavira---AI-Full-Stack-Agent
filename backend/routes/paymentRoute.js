// const express = require("express");
// const router = express.Router();
// const { randomUUID } = require("crypto");
// const crypto = require("crypto");
// const rateLimit = require("express-rate-limit");
// const Order = require("../models/Order");

// // Enhanced Configuration
// const config = {
//   merchantId: process.env.PHONEPE_MERCHANT_ID,
//   saltKey: process.env.PHONEPE_SALT_KEY,
//   saltIndex: parseInt(process.env.PHONEPE_SALT_INDEX) || 1,
//   environment: process.env.NODE_ENV === "production" ? "production" : "sandbox",
//   frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
//   backendUrl: process.env.BACKEND_URL || "http://localhost:5000",
//   redirectUrl:
//     process.env.PHONEPE_REDIRECT_URL ||
//     `${process.env.FRONTEND_URL}/payment-status`,
//   callbackUrl:
//     process.env.PHONEPE_CALLBACK_URL ||
//     `${process.env.BACKEND_URL}/api/payments/callback`,
//   minAmount: 100, // 1 INR (100 paise)
//   maxAmount: 10000000, // 100,000 INR (10,000,000 paise)
//   gstPercentage: 18,
//   maxRetries: 3,
//   timeoutMs: 15000,
// };

// // PhonePe API URLs
// const PHONEPE_URLS = {
//   sandbox: "https://api-preprod.phonepe.com/apis/pg-sandbox",
//   production: "https://api.phonepe.com/apis/hermes",
// };

// const baseUrl = PHONEPE_URLS[config.environment];

// // Validate required environment variables
// const requiredEnvVars = [
//   "PHONEPE_MERCHANT_ID",
//   "PHONEPE_SALT_KEY",
//   "FRONTEND_URL",
//   "BACKEND_URL",
// ];

// for (const envVar of requiredEnvVars) {
//   if (!process.env[envVar]) {
//     throw new Error(`Missing required environment variable: ${envVar}`);
//   }
// }

// // Rate limiting configurations
// const createOrderLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 10, // limit each IP to 10 requests per windowMs
//   message: {
//     success: false,
//     error: "Too many payment requests, please try again later",
//     code: "RATE_LIMIT_EXCEEDED",
//   },
//   standardHeaders: true,
//   legacyHeaders: false,
// });

// const statusCheckLimiter = rateLimit({
//   windowMs: 5 * 60 * 1000, // 5 minutes
//   max: 50, // Allow more frequent status checks
//   message: {
//     success: false,
//     error: "Too many status check requests, please try again later",
//     code: "RATE_LIMIT_EXCEEDED",
//   },
// });

// // Enhanced helper functions
// const helpers = {
//   // Logging utility
//   logPaymentEvent: (event, data, level = "info") => {
//     const logData = {
//       timestamp: new Date().toISOString(),
//       event,
//       level,
//       environment: config.environment,
//       ...data,
//     };

//     if (level === "error") {
//       console.error(JSON.stringify(logData));
//     } else {
//       console.log(JSON.stringify(logData));
//     }
//   },

//   // Enhanced amount validation
//   validateAmount: (amount) => {
//     const amountNum = Number(amount);
//     return (
//       !isNaN(amountNum) &&
//       amountNum >= config.minAmount &&
//       amountNum <= config.maxAmount &&
//       Number.isInteger(amountNum)
//     );
//   },

//   // Enhanced duration parsing
//   parseDuration: (duration) => {
//     let months = 1;
//     let label = "1 Month";

//     if (typeof duration === "string") {
//       label = duration;
//       const lowerDuration = duration.toLowerCase();

//       if (lowerDuration.includes("6")) months = 6;
//       else if (lowerDuration.includes("12") || lowerDuration.includes("year"))
//         months = 12;
//       else if (lowerDuration.includes("24") || lowerDuration.includes("2 year"))
//         months = 24;
//       else if (lowerDuration.includes("3")) months = 3;
//     }

//     return { months, label };
//   },

//   // PhonePe API request helper
//   makePhonePeRequest: async (endpoint, payload) => {
//     const axios = require("axios");
//     const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString(
//       "base64"
//     );
//     const string = payloadBase64 + endpoint + config.saltKey;
//     const sha256 = crypto.createHash("sha256").update(string).digest("hex");
//     const xVerify = sha256 + "###" + config.saltIndex;

//     try {
//       const response = await axios.post(
//         baseUrl + endpoint,
//         {
//           request: payloadBase64,
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             "X-VERIFY": xVerify,
//             "X-MERCHANT-ID": config.merchantId,
//           },
//           timeout: config.timeoutMs,
//         }
//       );

//       return response.data;
//     } catch (error) {
//       helpers.logPaymentEvent(
//         "PHONEPE_API_ERROR",
//         {
//           endpoint,
//           error: error.message,
//           status: error.response?.status,
//           data: error.response?.data,
//         },
//         "error"
//       );
//       throw error;
//     }
//   },

//   // Status check helper
//   checkPaymentStatus: async (merchantTransactionId) => {
//     const axios = require("axios");
//     const endpoint = `/pg/v1/status/${config.merchantId}/${merchantTransactionId}`;
//     const string = endpoint + config.saltKey;
//     const sha256 = crypto.createHash("sha256").update(string).digest("hex");
//     const xVerify = sha256 + "###" + config.saltIndex;

//     try {
//       const response = await axios.get(baseUrl + endpoint, {
//         headers: {
//           "Content-Type": "application/json",
//           "X-VERIFY": xVerify,
//           "X-MERCHANT-ID": config.merchantId,
//           accept: "application/json",
//         },
//         timeout: config.timeoutMs,
//       });

//       return response.data;
//     } catch (error) {
//       helpers.logPaymentEvent(
//         "STATUS_CHECK_ERROR",
//         {
//           merchantTransactionId,
//           error: error.message,
//         },
//         "error"
//       );
//       throw error;
//     }
//   },

//   // Enhanced redirect function
//   redirectToFrontendRoute: (
//     res,
//     route,
//     merchantOrderId,
//     additionalParams = {}
//   ) => {
//     const routeMap = {
//       success: "/payment/success",
//       failure: "/payment/failure",
//       error: "/payment/error",
//       pending: "/payment/pending",
//     };

//     const targetRoute = routeMap[route] || "/payment/error";

//     const params = new URLSearchParams({
//       orderId: merchantOrderId,
//       ...additionalParams,
//     });

//     const redirectUrl = `${config.frontendUrl}${targetRoute}?${params}`;

//     helpers.logPaymentEvent("FRONTEND_ROUTE_REDIRECT", {
//       merchantOrderId,
//       route,
//       targetRoute,
//       redirectUrl,
//       additionalParams,
//     });

//     return res.redirect(302, redirectUrl);
//   },

//   // Update the existing redirectToFrontend function to use the new one
//   redirectToFrontend: (res, status, merchantOrderId, additionalParams = {}) => {
//     // Map old status names to route names
//     const statusToRoute = {
//       success: "success",
//       failure: "failure",
//       cancelled: "error",
//       pending: "pending",
//     };

//     const route = statusToRoute[status] || "error";
//     return helpers.redirectToFrontendRoute(
//       res,
//       route,
//       merchantOrderId,
//       additionalParams
//     );
//   },

//   // Input sanitization
//   sanitizeInput: (input) => {
//     if (typeof input === "string") {
//       return input.trim().replace(/[<>]/g, "");
//     }
//     return input;
//   },

//   // Validate merchant order ID format
//   isValidMerchantOrderId: (orderId) => {
//     return /^[a-zA-Z0-9_-]{1,50}$/.test(orderId);
//   },

//   // Webhook signature verification
//   verifyWebhookSignature: (reqBody, xVerifyHeader) => {
//     if (!xVerifyHeader) return false;

//     try {
//       const bodyString = JSON.stringify(reqBody);
//       const bodyBase64 = Buffer.from(bodyString).toString("base64");
//       const expectedSignature =
//         crypto
//           .createHash("sha256")
//           .update(bodyBase64 + config.saltKey)
//           .digest("hex") +
//         "###" +
//         config.saltIndex;

//       return xVerifyHeader === expectedSignature;
//     } catch (error) {
//       helpers.logPaymentEvent(
//         "SIGNATURE_VERIFICATION_ERROR",
//         {
//           error: error.message,
//         },
//         "error"
//       );
//       return false;
//     }
//   },
// };

// // Create payment order endpoint
// router.post("/create-order", createOrderLimiter, async (req, res) => {
//   const startTime = Date.now();
//   let merchantOrderId;

//   try {
//     const { amount, userId, metadata = {} } = req.body;

//     // Input validation and sanitization
//     if (!amount || !helpers.validateAmount(amount)) {
//       return res.status(400).json({
//         success: false,
//         error: `Invalid amount. Must be between ₹${
//           config.minAmount / 100
//         } and ₹${config.maxAmount / 100}`,
//         code: "INVALID_AMOUNT",
//       });
//     }

//     if (!userId || typeof userId !== "string") {
//       return res.status(400).json({
//         success: false,
//         error: "Valid User ID is required",
//         code: "INVALID_USER_ID",
//       });
//     }

//     // Sanitize metadata
//     const sanitizedMetadata = Object.keys(metadata).reduce((acc, key) => {
//       acc[key] = helpers.sanitizeInput(metadata[key]);
//       return acc;
//     }, {});

//     // Extract and validate metadata fields
//     const {
//       plan = "Unknown Plan",
//       duration = "1 Month",
//       customerName = "Unknown Customer",
//       customerEmail = "unknown@email.com",
//       customerPhone = "",
//       coupon = null,
//       discount = 0,
//       gstAmount = 0,
//     } = sanitizedMetadata;

//     // Email validation
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (
//       customerEmail !== "unknown@email.com" &&
//       !emailRegex.test(customerEmail)
//     ) {
//       return res.status(400).json({
//         success: false,
//         error: "Invalid email format",
//         code: "INVALID_EMAIL",
//       });
//     }

//     merchantOrderId = randomUUID();
//     const { months: durationMonths, label: durationLabel } =
//       helpers.parseDuration(duration);

//     helpers.logPaymentEvent("ORDER_CREATION_STARTED", {
//       merchantOrderId,
//       amount,
//       userId,
//       plan,
//       customerEmail,
//     });

//     // Create order in database
//     const newOrder = new Order({
//       merchantOrderId,
//       amount,
//       currency: "INR",
//       status: "CREATED",
//       userId: helpers.sanitizeInput(userId),
//       userEmail: customerEmail.toLowerCase(),
//       planName: helpers.sanitizeInput(plan),
//       planDuration: {
//         months: durationMonths,
//         label: durationLabel,
//       },
//       couponCode: coupon ? helpers.sanitizeInput(coupon) : null,
//       discountAmount: Number(discount) || 0,
//       gstAmount:
//         Number(gstAmount) || Math.round(amount * (config.gstPercentage / 100)),
//       gstPercentage: config.gstPercentage,
//       paymentGateway: "PHONEPE",
//       ipAddress: req.ip || req.connection.remoteAddress || "unknown",
//       userAgent: req.get("User-Agent") || "unknown",
//       metadata: {
//         ...sanitizedMetadata,
//         customerName: helpers.sanitizeInput(customerName),
//         customerPhone: helpers.sanitizeInput(customerPhone),
//       },
//     });

//     await newOrder.save();

//     // Create PhonePe payment request
//     const phonePePayload = {
//       merchantId: config.merchantId,
//       merchantTransactionId: merchantOrderId,
//       merchantUserId: userId,
//       amount: amount,
//       redirectUrl: `${config.backendUrl}/api/payments/status/${merchantOrderId}`,
//       redirectMode: "REDIRECT",
//       callbackUrl: config.callbackUrl,
//       mobileNumber: customerPhone.replace(/\D/g, "").slice(-10) || "9999999999",
//       paymentInstrument: {
//         type: "PAY_PAGE",
//       },
//     };

//     const response = await helpers.makePhonePeRequest(
//       "/pg/v1/pay",
//       phonePePayload
//     );

//     // Validate PhonePe response
//     if (
//       !response.success ||
//       !response.data?.instrumentResponse?.redirectInfo?.url
//     ) {
//       throw new Error(
//         response.message || "Invalid response from payment gateway"
//       );
//     }

//     const checkoutUrl = response.data.instrumentResponse.redirectInfo.url;

//     // Update order with payment details
//     newOrder.checkoutPageUrl = checkoutUrl;
//     newOrder.status = "PENDING";
//     newOrder.paymentRequest = {
//       merchantOrderId,
//       amount,
//       redirectUrl: `${config.redirectUrl}?orderId=${merchantOrderId}`,
//       timestamp: new Date(),
//       phonePeOrderId: response.data.merchantTransactionId,
//     };

//     await newOrder.save();

//     helpers.logPaymentEvent("ORDER_CREATION_SUCCESS", {
//       merchantOrderId,
//       phonePeOrderId: response.data.merchantTransactionId,
//       amount,
//       duration: Date.now() - startTime,
//     });

//     return res.json({
//       success: true,
//       message: "Order created successfully",
//       data: {
//         checkoutPageUrl: checkoutUrl,
//         merchantOrderId,
//         phonePeOrderId: response.data.merchantTransactionId,
//         amount,
//         currency: "INR",
//       },
//     });
//   } catch (error) {
//     const duration = Date.now() - startTime;

//     helpers.logPaymentEvent(
//       "ORDER_CREATION_ERROR",
//       {
//         merchantOrderId,
//         error: error.message,
//         duration,
//       },
//       "error"
//     );

//     // Save failed order for debugging
//     if (merchantOrderId) {
//       try {
//         await Order.findOneAndUpdate(
//           { merchantOrderId },
//           {
//             status: "FAILED",
//             metadata: {
//               ...req.body.metadata,
//               error: error.message,
//               failedAt: new Date(),
//             },
//           }
//         );
//       } catch (saveError) {
//         helpers.logPaymentEvent(
//           "FAILED_ORDER_SAVE_ERROR",
//           {
//             saveError: saveError.message,
//           },
//           "error"
//         );
//       }
//     }

//     const isTimeoutError = error.message.includes("timeout");
//     const statusCode = isTimeoutError ? 504 : 500;
//     const errorCode = isTimeoutError ? "GATEWAY_TIMEOUT" : "INTERNAL_ERROR";

//     res.status(statusCode).json({
//       success: false,
//       error: isTimeoutError
//         ? "Payment gateway timeout. Please try again."
//         : "Internal server error while creating payment order",
//       code: errorCode,
//       details:
//         process.env.NODE_ENV === "development" ? error.message : undefined,
//     });
//   }
// });

// // Payment status check endpoint
// // router.get("/status/:merchantOrderId", async (req, res) => {
// //   try {
// //     const { merchantOrderId } = req.params;

// //     if (!merchantOrderId || !helpers.isValidMerchantOrderId(merchantOrderId)) {
// //       return res.status(400).json({
// //         success: false,
// //         error: "Invalid order ID format",
// //         code: "INVALID_ORDER_ID",
// //       });
// //     }

// //     helpers.logPaymentEvent("STATUS_CHECK_STARTED", { merchantOrderId });

// //     // Get order from database
// //     const order = await Order.findByMerchantId(merchantOrderId);
// //     if (!order) {
// //       return res.status(404).json({
// //         success: false,
// //         error: "Order not found",
// //         code: "ORDER_NOT_FOUND",
// //       });
// //     }

// //     // If already completed, return cached status
// //     if (order.status === "COMPLETED") {
// //       return res.json({
// //         success: true,
// //         data: {
// //           merchantOrderId,
// //           status: order.status,
// //           amount: order.amount,
// //           transactionId: order.transactionId,
// //           completedAt: order.completedAt,
// //         },
// //       });
// //     }

// //     // Check with PhonePe
// //     try {
// //       const statusResponse = await helpers.checkPaymentStatus(merchantOrderId);

// //       if (statusResponse.success && statusResponse.data) {
// //         const paymentState = statusResponse.data.state;

// //         // Update order based on PhonePe response
// //         const updateData = {
// //           paymentResponse: statusResponse,
// //           updatedAt: new Date(),
// //         };

// //         if (paymentState === "COMPLETED") {
// //           updateData.status = "COMPLETED";
// //           updateData.completedAt = new Date();
// //           updateData.transactionId = statusResponse.data.transactionId;
// //         } else if (paymentState === "FAILED") {
// //           updateData.status = "FAILED";
// //         } else if (paymentState === "CANCELLED") {
// //           updateData.status = "CANCELLED";
// //         }

// //         await Order.findOneAndUpdate({ merchantOrderId }, updateData);

// //         helpers.logPaymentEvent("STATUS_UPDATED", {
// //           merchantOrderId,
// //           status: updateData.status || order.status,
// //         });

// //         return res.json({
// //           success: true,
// //           data: {
// //             merchantOrderId,
// //             status: updateData.status || order.status,
// //             amount: order.amount,
// //             transactionId: updateData.transactionId || order.transactionId,
// //             completedAt: updateData.completedAt || order.completedAt,
// //             phonepeResponse: statusResponse.data,
// //           },
// //         });
// //       }
// //     } catch (statusError) {
// //       helpers.logPaymentEvent(
// //         "STATUS_CHECK_ERROR",
// //         {
// //           merchantOrderId,
// //           error: statusError.message,
// //         },
// //         "error"
// //       );

// //       return res.json({
// //         success: true,
// //         data: {
// //           merchantOrderId,
// //           status: order.status,
// //           amount: order.amount,
// //           error: "Could not verify payment status with gateway",
// //         },
// //       });
// //     }
// //   } catch (error) {
// //     helpers.logPaymentEvent(
// //       "STATUS_ENDPOINT_ERROR",
// //       {
// //         merchantOrderId: req.params.merchantOrderId,
// //         error: error.message,
// //       },
// //       "error"
// //     );

// //     res.status(500).json({
// //       success: false,
// //       error: "Internal server error",
// //       code: "INTERNAL_ERROR",
// //     });
// //   }
// // });
// router.get("/status/:merchantOrderId", async (req, res) => {
//   try {
//     const { merchantOrderId } = req.params;

//     if (!merchantOrderId || !helpers.isValidMerchantOrderId(merchantOrderId)) {
//       return helpers.redirectToFrontendRoute(res, "error", merchantOrderId, {
//         error: "Invalid order ID format",
//       });
//     }

//     helpers.logPaymentEvent("STATUS_REDIRECT_STARTED", { merchantOrderId });

//     // Get order from database
//     const order = await Order.findByMerchantId(merchantOrderId);
//     if (!order) {
//       return helpers.redirectToFrontendRoute(res, "error", merchantOrderId, {
//         error: "Order not found",
//       });
//     }

//     // If already completed, redirect to success
//     if (order.status === "COMPLETED") {
//       return helpers.redirectToFrontendRoute(res, "success", merchantOrderId, {
//         transactionId: order.transactionId,
//         amount: order.amount,
//       });
//     }

//     // If failed or cancelled, redirect accordingly
//     if (order.status === "FAILED") {
//       return helpers.redirectToFrontendRoute(res, "failure", merchantOrderId, {
//         error: "Payment failed",
//       });
//     }

//     if (order.status === "CANCELLED") {
//       return helpers.redirectToFrontendRoute(res, "error", merchantOrderId, {
//         error: "Payment cancelled",
//       });
//     }

//     // For pending/created orders, check with PhonePe
//     try {
//       const statusResponse = await helpers.checkPaymentStatus(merchantOrderId);

//       if (statusResponse.success && statusResponse.data) {
//         const paymentState = statusResponse.data.state;

//         // Update order based on PhonePe response
//         const updateData = {
//           paymentResponse: statusResponse,
//           updatedAt: new Date(),
//         };

//         let redirectRoute = "pending";
//         const redirectParams = {};

//         if (paymentState === "COMPLETED") {
//           updateData.status = "COMPLETED";
//           updateData.completedAt = new Date();
//           updateData.transactionId = statusResponse.data.transactionId;
//           redirectRoute = "success";
//           redirectParams.transactionId = statusResponse.data.transactionId;
//           redirectParams.amount = order.amount;
//         } else if (paymentState === "FAILED") {
//           updateData.status = "FAILED";
//           redirectRoute = "failure";
//           redirectParams.error = "Payment failed";
//         } else if (paymentState === "CANCELLED") {
//           updateData.status = "CANCELLED";
//           redirectRoute = "error";
//           redirectParams.error = "Payment cancelled";
//         } else {
//           // Still pending
//           redirectRoute = "pending";
//         }

//         // Update the order in database
//         await Order.findOneAndUpdate({ merchantOrderId }, updateData);

//         helpers.logPaymentEvent("STATUS_UPDATED_AND_REDIRECTED", {
//           merchantOrderId,
//           status: updateData.status || order.status,
//           redirectRoute,
//         });

//         return helpers.redirectToFrontendRoute(
//           res,
//           redirectRoute,
//           merchantOrderId,
//           redirectParams
//         );
//       } else {
//         // PhonePe API didn't return success, redirect to pending
//         helpers.logPaymentEvent("PHONEPE_STATUS_CHECK_FAILED", {
//           merchantOrderId,
//           response: statusResponse,
//         });

//         return helpers.redirectToFrontendRoute(
//           res,
//           "pending",
//           merchantOrderId,
//           {
//             error: "Unable to verify payment status",
//           }
//         );
//       }
//     } catch (statusError) {
//       helpers.logPaymentEvent(
//         "STATUS_CHECK_ERROR_REDIRECT",
//         {
//           merchantOrderId,
//           error: statusError.message,
//         },
//         "error"
//       );

//       // On error, redirect based on current order status or pending
//       const fallbackRoute = order.status === "CREATED" ? "pending" : "error";
//       return helpers.redirectToFrontendRoute(
//         res,
//         fallbackRoute,
//         merchantOrderId,
//         {
//           error: "Could not verify payment status",
//         }
//       );
//     }
//   } catch (error) {
//     helpers.logPaymentEvent(
//       "STATUS_ENDPOINT_ERROR",
//       {
//         merchantOrderId: req.params.merchantOrderId,
//         error: error.message,
//       },
//       "error"
//     );

//     return helpers.redirectToFrontendRoute(
//       res,
//       "error",
//       req.params.merchantOrderId,
//       {
//         error: "Internal server error",
//       }
//     );
//   }
// });
// // Callback handler
// router.post(
//   "/callback",
//   express.raw({ type: "application/json" }),
//   async (req, res) => {
//     try {
//       const callbackData = JSON.parse(req.body.toString());
//       const xVerifyHeader = req.headers["x-verify"];

//       helpers.logPaymentEvent("CALLBACK_RECEIVED", {
//         merchantOrderId: callbackData.merchantTransactionId,
//         hasSignature: !!xVerifyHeader,
//       });

//       // Verify signature
//       if (!helpers.verifyWebhookSignature(callbackData, xVerifyHeader)) {
//         helpers.logPaymentEvent(
//           "CALLBACK_INVALID_SIGNATURE",
//           {
//             merchantOrderId: callbackData.merchantTransactionId,
//           },
//           "error"
//         );
//         return res.status(401).json({ error: "Invalid signature" });
//       }

//       const { merchantTransactionId, transactionId, amount, state } =
//         callbackData;

//       // Find and update order
//       const order = await Order.findByMerchantId(merchantTransactionId);
//       if (!order) {
//         helpers.logPaymentEvent(
//           "CALLBACK_ORDER_NOT_FOUND",
//           {
//             merchantOrderId: merchantTransactionId,
//           },
//           "error"
//         );
//         return res.status(404).json({ error: "Order not found" });
//       }

//       // Update order based on callback
//       const updateData = {
//         callbackResponse: callbackData,
//         transactionId: transactionId,
//         updatedAt: new Date(),
//       };

//       switch (state) {
//         case "COMPLETED":
//           if (order.amount !== amount) {
//             helpers.logPaymentEvent(
//               "AMOUNT_MISMATCH",
//               {
//                 orderAmount: order.amount,
//                 callbackAmount: amount,
//               },
//               "error"
//             );
//             return res.status(400).json({ error: "Amount mismatch" });
//           }
//           updateData.status = "COMPLETED";
//           updateData.completedAt = new Date();
//           break;
//         case "FAILED":
//           updateData.status = "FAILED";
//           break;
//         case "CANCELLED":
//           updateData.status = "CANCELLED";
//           break;
//       }

//       await Order.findOneAndUpdate(
//         { merchantOrderId: merchantTransactionId },
//         updateData
//       );

//       helpers.logPaymentEvent("CALLBACK_PROCESSED", {
//         merchantOrderId: merchantTransactionId,
//         status: updateData.status || order.status,
//         transactionId,
//       });

//       // Redirect to frontend
//       return helpers.redirectToFrontend(
//         res,
//         updateData.status === "COMPLETED"
//           ? "success"
//           : updateData.status === "FAILED"
//           ? "failure"
//           : updateData.status === "CANCELLED"
//           ? "cancelled"
//           : "pending",
//         merchantTransactionId,
//         { transactionId }
//       );
//     } catch (error) {
//       helpers.logPaymentEvent(
//         "CALLBACK_ERROR",
//         {
//           error: error.message,
//         },
//         "error"
//       );

//       return res.status(500).json({ error: "Internal server error" });
//     }
//   }
// );

// // Get order details
// router.get("/order/:merchantOrderId", async (req, res) => {
//   try {
//     const { merchantOrderId } = req.params;

//     if (!helpers.isValidMerchantOrderId(merchantOrderId)) {
//       return res.status(400).json({
//         success: false,
//         error: "Invalid order ID format",
//         code: "INVALID_ORDER_ID",
//       });
//     }

//     const order = await Order.findByMerchantId(merchantOrderId);

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         error: "Order not found",
//         code: "ORDER_NOT_FOUND",
//       });
//     }

//     const responseData = {
//       merchantOrderId: order.merchantOrderId,
//       status: order.status,
//       amount: order.amount,
//       formattedAmount: order.getFormattedAmount(),
//       planName: order.planName,
//       planDuration: order.planDuration,
//       createdAt: order.createdAt,
//       completedAt: order.completedAt,
//       transactionId: order.transactionId,
//       paymentGateway: order.paymentGateway,
//       currency: order.currency,
//     };

//     res.json({
//       success: true,
//       data: responseData,
//     });
//   } catch (error) {
//     helpers.logPaymentEvent(
//       "ORDER_DETAILS_ERROR",
//       {
//         merchantOrderId: req.params.merchantOrderId,
//         error: error.message,
//       },
//       "error"
//     );

//     res.status(500).json({
//       success: false,
//       error: "Internal server error",
//       code: "INTERNAL_ERROR",
//     });
//   }
// });

// // Health check endpoint
// router.get("/health", (req, res) => {
//   res.json({
//     success: true,
//     status: "healthy",
//     timestamp: new Date().toISOString(),
//     environment: config.environment,
//     version: "1.0.0",
//   });
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const { randomUUID } = require("crypto");
const crypto = require("crypto");
const rateLimit = require("express-rate-limit");
const Order = require("../models/Order");

// Enhanced Configuration
const config = {
  merchantId: process.env.PHONEPE_MERCHANT_ID,
  saltKey: process.env.PHONEPE_SALT_KEY,
  saltIndex: parseInt(process.env.PHONEPE_SALT_INDEX) || 1,
  environment: process.env.NODE_ENV === "production" ? "production" : "sandbox",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  backendUrl: process.env.BACKEND_URL || "http://localhost:5000",
  redirectUrl:
    process.env.PHONEPE_REDIRECT_URL ||
    `${process.env.FRONTEND_URL}/payment-status`,
  callbackUrl:
    process.env.PHONEPE_CALLBACK_URL ||
    `${process.env.BACKEND_URL}/api/payments/callback`,
  minAmount: 100, // 1 INR (100 paise)
  maxAmount: 10000000, // 100,000 INR (10,000,000 paise)
  gstPercentage: 18,
  maxRetries: 3,
  timeoutMs: 15000,
};

// PhonePe API URLs - FIXED URLs
const PHONEPE_URLS = {
  sandbox: "https://api-preprod.phonepe.com/apis/pg-sandbox/checkout/v2/pay",
  production: "	https://api.phonepe.com/apis/pg/checkout/v2/pay", // This was correct
};

const baseUrl = PHONEPE_URLS[config.environment];

// Validate required environment variables
const requiredEnvVars = [
  "PHONEPE_MERCHANT_ID",
  "PHONEPE_SALT_KEY",
  "FRONTEND_URL",
  "BACKEND_URL",
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

// FIXED Rate limiting configurations with trustProxy
const createOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  trustProxy: true, // IMPORTANT: For Render.com deployment
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Handle proxy headers properly for Render
    return req.ip || req.connection.remoteAddress || "unknown";
  },
  message: {
    success: false,
    error: "Too many payment requests, please try again later",
    code: "RATE_LIMIT_EXCEEDED",
  },
});

const statusCheckLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 50, // Allow more frequent status checks
  trustProxy: true, // IMPORTANT: For Render.com deployment
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress || "unknown";
  },
  message: {
    success: false,
    error: "Too many status check requests, please try again later",
    code: "RATE_LIMIT_EXCEEDED",
  },
});

// Enhanced helper functions
const helpers = {
  // Logging utility with better environment detection
  logPaymentEvent: (event, data, level = "info") => {
    const logData = {
      timestamp: new Date().toISOString(),
      event,
      level,
      environment: config.environment,
      baseUrl, // Add this for debugging
      ...data,
    };

    if (level === "error") {
      console.error(JSON.stringify(logData));
    } else {
      console.log(JSON.stringify(logData));
    }
  },

  // Enhanced amount validation
  validateAmount: (amount) => {
    const amountNum = Number(amount);
    return (
      !isNaN(amountNum) &&
      amountNum >= config.minAmount &&
      amountNum <= config.maxAmount &&
      Number.isInteger(amountNum)
    );
  },

  // Enhanced duration parsing
  parseDuration: (duration) => {
    let months = 1;
    let label = "1 Month";

    if (typeof duration === "string") {
      label = duration;
      const lowerDuration = duration.toLowerCase();

      if (lowerDuration.includes("6")) months = 6;
      else if (lowerDuration.includes("12") || lowerDuration.includes("year"))
        months = 12;
      else if (lowerDuration.includes("24") || lowerDuration.includes("2 year"))
        months = 24;
      else if (lowerDuration.includes("3")) months = 3;
    }

    return { months, label };
  },

  // FIXED PhonePe API request helper with better error handling
  makePhonePeRequest: async (endpoint, payload) => {
    const axios = require("axios");

    // Log the request for debugging
    helpers.logPaymentEvent("PHONEPE_REQUEST_INITIATED", {
      endpoint,
      baseUrl,
      environment: config.environment,
      merchantId: config.merchantId,
      payloadKeys: Object.keys(payload),
    });

    const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString(
      "base64"
    );
    const string = payloadBase64 + endpoint + config.saltKey;
    const sha256 = crypto.createHash("sha256").update(string).digest("hex");
    const xVerify = sha256 + "###" + config.saltIndex;

    const requestUrl = baseUrl + endpoint;

    try {
      const response = await axios.post(
        requestUrl,
        {
          request: payloadBase64,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-VERIFY": xVerify,
            "X-MERCHANT-ID": config.merchantId,
            accept: "application/json", // Add accept header
          },
          timeout: config.timeoutMs,
        }
      );

      helpers.logPaymentEvent("PHONEPE_REQUEST_SUCCESS", {
        endpoint,
        status: response.status,
        success: response.data?.success,
      });

      return response.data;
    } catch (error) {
      // Enhanced error logging
      helpers.logPaymentEvent(
        "PHONEPE_API_ERROR",
        {
          endpoint,
          requestUrl,
          error: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          config: {
            baseUrl,
            environment: config.environment,
            merchantId: config.merchantId,
          },
        },
        "error"
      );
      throw error;
    }
  },

  // FIXED Status check helper
  checkPaymentStatus: async (merchantTransactionId) => {
    const axios = require("axios");
    const endpoint = `/pg/v1/status/${config.merchantId}/${merchantTransactionId}`;
    const string = endpoint + config.saltKey;
    const sha256 = crypto.createHash("sha256").update(string).digest("hex");
    const xVerify = sha256 + "###" + config.saltIndex;

    const requestUrl = baseUrl + endpoint;

    try {
      helpers.logPaymentEvent("STATUS_CHECK_REQUEST", {
        merchantTransactionId,
        requestUrl,
        environment: config.environment,
      });

      const response = await axios.get(requestUrl, {
        headers: {
          "Content-Type": "application/json",
          "X-VERIFY": xVerify,
          "X-MERCHANT-ID": config.merchantId,
          accept: "application/json",
        },
        timeout: config.timeoutMs,
      });

      return response.data;
    } catch (error) {
      helpers.logPaymentEvent(
        "STATUS_CHECK_ERROR",
        {
          merchantTransactionId,
          requestUrl,
          error: error.message,
          status: error.response?.status,
          data: error.response?.data,
        },
        "error"
      );
      throw error;
    }
  },

  // Enhanced redirect function
  redirectToFrontendRoute: (
    res,
    route,
    merchantOrderId,
    additionalParams = {}
  ) => {
    const routeMap = {
      success: "/payment/success",
      failure: "/payment/failure",
      error: "/payment/error",
      pending: "/payment/pending",
    };

    const targetRoute = routeMap[route] || "/payment/error";

    const params = new URLSearchParams({
      orderId: merchantOrderId,
      ...additionalParams,
    });

    const redirectUrl = `${config.frontendUrl}${targetRoute}?${params}`;

    helpers.logPaymentEvent("FRONTEND_ROUTE_REDIRECT", {
      merchantOrderId,
      route,
      targetRoute,
      redirectUrl,
      additionalParams,
    });

    return res.redirect(302, redirectUrl);
  },

  // Update the existing redirectToFrontend function to use the new one
  redirectToFrontend: (res, status, merchantOrderId, additionalParams = {}) => {
    // Map old status names to route names
    const statusToRoute = {
      success: "success",
      failure: "failure",
      cancelled: "error",
      pending: "pending",
    };

    const route = statusToRoute[status] || "error";
    return helpers.redirectToFrontendRoute(
      res,
      route,
      merchantOrderId,
      additionalParams
    );
  },

  // Input sanitization
  sanitizeInput: (input) => {
    if (typeof input === "string") {
      return input.trim().replace(/[<>]/g, "");
    }
    return input;
  },

  // Validate merchant order ID format
  isValidMerchantOrderId: (orderId) => {
    return /^[a-zA-Z0-9_-]{1,50}$/.test(orderId);
  },

  // Webhook signature verification
  verifyWebhookSignature: (reqBody, xVerifyHeader) => {
    if (!xVerifyHeader) return false;

    try {
      const bodyString = JSON.stringify(reqBody);
      const bodyBase64 = Buffer.from(bodyString).toString("base64");
      const expectedSignature =
        crypto
          .createHash("sha256")
          .update(bodyBase64 + config.saltKey)
          .digest("hex") +
        "###" +
        config.saltIndex;

      return xVerifyHeader === expectedSignature;
    } catch (error) {
      helpers.logPaymentEvent(
        "SIGNATURE_VERIFICATION_ERROR",
        {
          error: error.message,
        },
        "error"
      );
      return false;
    }
  },

  // ADDED: Environment validation helper
  validateEnvironmentConfig: () => {
    const issues = [];

    if (!config.merchantId) issues.push("PHONEPE_MERCHANT_ID not set");
    if (!config.saltKey) issues.push("PHONEPE_SALT_KEY not set");
    if (!baseUrl) issues.push("Invalid environment configuration");

    if (issues.length > 0) {
      helpers.logPaymentEvent(
        "CONFIG_VALIDATION_FAILED",
        {
          issues,
          environment: config.environment,
        },
        "error"
      );
      return false;
    }

    helpers.logPaymentEvent("CONFIG_VALIDATION_SUCCESS", {
      environment: config.environment,
      baseUrl,
      merchantId: config.merchantId?.substring(0, 6) + "...", // Log partial merchant ID for debugging
    });

    return true;
  },
};

// Validate configuration on startup
if (!helpers.validateEnvironmentConfig()) {
  throw new Error(
    "Invalid PhonePe configuration. Check environment variables."
  );
}

// Create payment order endpoint with enhanced validation
router.post("/create-order", createOrderLimiter, async (req, res) => {
  const startTime = Date.now();
  let merchantOrderId;

  try {
    const { amount, userId, metadata = {} } = req.body;

    // Input validation and sanitization
    if (!amount || !helpers.validateAmount(amount)) {
      return res.status(400).json({
        success: false,
        error: `Invalid amount. Must be between ₹${
          config.minAmount / 100
        } and ₹${config.maxAmount / 100}`,
        code: "INVALID_AMOUNT",
      });
    }

    if (!userId || typeof userId !== "string") {
      return res.status(400).json({
        success: false,
        error: "Valid User ID is required",
        code: "INVALID_USER_ID",
      });
    }

    // Sanitize metadata
    const sanitizedMetadata = Object.keys(metadata).reduce((acc, key) => {
      acc[key] = helpers.sanitizeInput(metadata[key]);
      return acc;
    }, {});

    // Extract and validate metadata fields
    const {
      plan = "Unknown Plan",
      duration = "1 Month",
      customerName = "Unknown Customer",
      customerEmail = "unknown@email.com",
      customerPhone = "",
      coupon = null,
      discount = 0,
      gstAmount = 0,
    } = sanitizedMetadata;

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      customerEmail !== "unknown@email.com" &&
      !emailRegex.test(customerEmail)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
        code: "INVALID_EMAIL",
      });
    }

    merchantOrderId = randomUUID();
    const { months: durationMonths, label: durationLabel } =
      helpers.parseDuration(duration);

    helpers.logPaymentEvent("ORDER_CREATION_STARTED", {
      merchantOrderId,
      amount,
      userId,
      plan,
      customerEmail,
    });

    // Create order in database
    const newOrder = new Order({
      merchantOrderId,
      amount,
      currency: "INR",
      status: "CREATED",
      userId: helpers.sanitizeInput(userId),
      userEmail: customerEmail.toLowerCase(),
      planName: helpers.sanitizeInput(plan),
      planDuration: {
        months: durationMonths,
        label: durationLabel,
      },
      couponCode: coupon ? helpers.sanitizeInput(coupon) : null,
      discountAmount: Number(discount) || 0,
      gstAmount:
        Number(gstAmount) || Math.round(amount * (config.gstPercentage / 100)),
      gstPercentage: config.gstPercentage,
      paymentGateway: "PHONEPE",
      ipAddress: req.ip || req.connection.remoteAddress || "unknown",
      userAgent: req.get("User-Agent") || "unknown",
      metadata: {
        ...sanitizedMetadata,
        customerName: helpers.sanitizeInput(customerName),
        customerPhone: helpers.sanitizeInput(customerPhone),
      },
    });

    await newOrder.save();

    // Create PhonePe payment request
    const phonePePayload = {
      merchantId: config.merchantId,
      merchantTransactionId: merchantOrderId,
      merchantUserId: userId,
      amount: amount, // Amount should already be in paise
      redirectUrl: `${config.backendUrl}/api/payments/status/${merchantOrderId}`,
      redirectMode: "REDIRECT",
      callbackUrl: config.callbackUrl,
      mobileNumber: customerPhone.replace(/\D/g, "").slice(-10) || "9999999999",
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    const response = await helpers.makePhonePeRequest(
      "/pg/v1/pay",
      phonePePayload
    );

    // Validate PhonePe response
    if (
      !response.success ||
      !response.data?.instrumentResponse?.redirectInfo?.url
    ) {
      throw new Error(
        response.message || "Invalid response from payment gateway"
      );
    }

    const checkoutUrl = response.data.instrumentResponse.redirectInfo.url;

    // Update order with payment details
    newOrder.checkoutPageUrl = checkoutUrl;
    newOrder.status = "PENDING";
    newOrder.paymentRequest = {
      merchantOrderId,
      amount,
      redirectUrl: `${config.redirectUrl}?orderId=${merchantOrderId}`,
      timestamp: new Date(),
      phonePeOrderId: response.data.merchantTransactionId,
    };

    await newOrder.save();

    helpers.logPaymentEvent("ORDER_CREATION_SUCCESS", {
      merchantOrderId,
      phonePeOrderId: response.data.merchantTransactionId,
      amount,
      duration: Date.now() - startTime,
    });

    return res.json({
      success: true,
      message: "Order created successfully",
      data: {
        checkoutPageUrl: checkoutUrl,
        merchantOrderId,
        phonePeOrderId: response.data.merchantTransactionId,
        amount,
        currency: "INR",
      },
    });
  } catch (error) {
    const duration = Date.now() - startTime;

    helpers.logPaymentEvent(
      "ORDER_CREATION_ERROR",
      {
        merchantOrderId,
        error: error.message,
        duration,
      },
      "error"
    );

    // Save failed order for debugging
    if (merchantOrderId) {
      try {
        await Order.findOneAndUpdate(
          { merchantOrderId },
          {
            status: "FAILED",
            metadata: {
              ...req.body.metadata,
              error: error.message,
              failedAt: new Date(),
            },
          }
        );
      } catch (saveError) {
        helpers.logPaymentEvent(
          "FAILED_ORDER_SAVE_ERROR",
          {
            saveError: saveError.message,
          },
          "error"
        );
      }
    }

    const isTimeoutError = error.message.includes("timeout");
    const statusCode = isTimeoutError ? 504 : 500;
    const errorCode = isTimeoutError ? "GATEWAY_TIMEOUT" : "INTERNAL_ERROR";

    res.status(statusCode).json({
      success: false,
      error: isTimeoutError
        ? "Payment gateway timeout. Please try again."
        : "Internal server error while creating payment order",
      code: errorCode,
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// FIXED Payment status check endpoint with better error handling
router.get("/status/:merchantOrderId", async (req, res) => {
  try {
    const { merchantOrderId } = req.params;

    if (!merchantOrderId || !helpers.isValidMerchantOrderId(merchantOrderId)) {
      return helpers.redirectToFrontendRoute(res, "error", merchantOrderId, {
        error: "Invalid order ID format",
      });
    }

    helpers.logPaymentEvent("STATUS_REDIRECT_STARTED", { merchantOrderId });

    // Get order from database
    const order = await Order.findByMerchantId(merchantOrderId);
    if (!order) {
      return helpers.redirectToFrontendRoute(res, "error", merchantOrderId, {
        error: "Order not found",
      });
    }

    // If already completed, redirect to success
    if (order.status === "COMPLETED") {
      return helpers.redirectToFrontendRoute(res, "success", merchantOrderId, {
        transactionId: order.transactionId,
        amount: order.amount,
      });
    }

    // If failed or cancelled, redirect accordingly
    if (order.status === "FAILED") {
      return helpers.redirectToFrontendRoute(res, "failure", merchantOrderId, {
        error: "Payment failed",
      });
    }

    if (order.status === "CANCELLED") {
      return helpers.redirectToFrontendRoute(res, "error", merchantOrderId, {
        error: "Payment cancelled",
      });
    }

    // For pending/created orders, check with PhonePe
    try {
      const statusResponse = await helpers.checkPaymentStatus(merchantOrderId);

      if (statusResponse.success && statusResponse.data) {
        const paymentState = statusResponse.data.state;

        // Update order based on PhonePe response
        const updateData = {
          paymentResponse: statusResponse,
          updatedAt: new Date(),
        };

        let redirectRoute = "pending";
        const redirectParams = {};

        if (paymentState === "COMPLETED") {
          updateData.status = "COMPLETED";
          updateData.completedAt = new Date();
          updateData.transactionId = statusResponse.data.transactionId;
          redirectRoute = "success";
          redirectParams.transactionId = statusResponse.data.transactionId;
          redirectParams.amount = order.amount;
        } else if (paymentState === "FAILED") {
          updateData.status = "FAILED";
          redirectRoute = "failure";
          redirectParams.error = "Payment failed";
        } else if (paymentState === "CANCELLED") {
          updateData.status = "CANCELLED";
          redirectRoute = "error";
          redirectParams.error = "Payment cancelled";
        } else {
          // Still pending
          redirectRoute = "pending";
        }

        // Update the order in database
        await Order.findOneAndUpdate({ merchantOrderId }, updateData);

        helpers.logPaymentEvent("STATUS_UPDATED_AND_REDIRECTED", {
          merchantOrderId,
          status: updateData.status || order.status,
          redirectRoute,
        });

        return helpers.redirectToFrontendRoute(
          res,
          redirectRoute,
          merchantOrderId,
          redirectParams
        );
      } else {
        // PhonePe API didn't return success, redirect to pending
        helpers.logPaymentEvent("PHONEPE_STATUS_CHECK_FAILED", {
          merchantOrderId,
          response: statusResponse,
        });

        return helpers.redirectToFrontendRoute(
          res,
          "pending",
          merchantOrderId,
          {
            error: "Unable to verify payment status",
          }
        );
      }
    } catch (statusError) {
      helpers.logPaymentEvent(
        "STATUS_CHECK_ERROR_REDIRECT",
        {
          merchantOrderId,
          error: statusError.message,
        },
        "error"
      );

      // On error, redirect based on current order status or pending
      const fallbackRoute = order.status === "CREATED" ? "pending" : "error";
      return helpers.redirectToFrontendRoute(
        res,
        fallbackRoute,
        merchantOrderId,
        {
          error: "Could not verify payment status",
        }
      );
    }
  } catch (error) {
    helpers.logPaymentEvent(
      "STATUS_ENDPOINT_ERROR",
      {
        merchantOrderId: req.params.merchantOrderId,
        error: error.message,
      },
      "error"
    );

    return helpers.redirectToFrontendRoute(
      res,
      "error",
      req.params.merchantOrderId,
      {
        error: "Internal server error",
      }
    );
  }
});

// Rest of your existing routes remain the same...
router.post(
  "/callback",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const callbackData = JSON.parse(req.body.toString());
      const xVerifyHeader = req.headers["x-verify"];

      helpers.logPaymentEvent("CALLBACK_RECEIVED", {
        merchantOrderId: callbackData.merchantTransactionId,
        hasSignature: !!xVerifyHeader,
      });

      // Verify signature
      if (!helpers.verifyWebhookSignature(callbackData, xVerifyHeader)) {
        helpers.logPaymentEvent(
          "CALLBACK_INVALID_SIGNATURE",
          {
            merchantOrderId: callbackData.merchantTransactionId,
          },
          "error"
        );
        return res.status(401).json({ error: "Invalid signature" });
      }

      const { merchantTransactionId, transactionId, amount, state } =
        callbackData;

      // Find and update order
      const order = await Order.findByMerchantId(merchantTransactionId);
      if (!order) {
        helpers.logPaymentEvent(
          "CALLBACK_ORDER_NOT_FOUND",
          {
            merchantOrderId: merchantTransactionId,
          },
          "error"
        );
        return res.status(404).json({ error: "Order not found" });
      }

      // Update order based on callback
      const updateData = {
        callbackResponse: callbackData,
        transactionId: transactionId,
        updatedAt: new Date(),
      };

      switch (state) {
        case "COMPLETED":
          if (order.amount !== amount) {
            helpers.logPaymentEvent(
              "AMOUNT_MISMATCH",
              {
                orderAmount: order.amount,
                callbackAmount: amount,
              },
              "error"
            );
            return res.status(400).json({ error: "Amount mismatch" });
          }
          updateData.status = "COMPLETED";
          updateData.completedAt = new Date();
          break;
        case "FAILED":
          updateData.status = "FAILED";
          break;
        case "CANCELLED":
          updateData.status = "CANCELLED";
          break;
      }

      await Order.findOneAndUpdate(
        { merchantOrderId: merchantTransactionId },
        updateData
      );

      helpers.logPaymentEvent("CALLBACK_PROCESSED", {
        merchantOrderId: merchantTransactionId,
        status: updateData.status || order.status,
        transactionId,
      });

      // Redirect to frontend
      return helpers.redirectToFrontend(
        res,
        updateData.status === "COMPLETED"
          ? "success"
          : updateData.status === "FAILED"
          ? "failure"
          : updateData.status === "CANCELLED"
          ? "cancelled"
          : "pending",
        merchantTransactionId,
        { transactionId }
      );
    } catch (error) {
      helpers.logPaymentEvent(
        "CALLBACK_ERROR",
        {
          error: error.message,
        },
        "error"
      );

      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Get order details
router.get("/order/:merchantOrderId", async (req, res) => {
  try {
    const { merchantOrderId } = req.params;

    if (!helpers.isValidMerchantOrderId(merchantOrderId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID format",
        code: "INVALID_ORDER_ID",
      });
    }

    const order = await Order.findByMerchantId(merchantOrderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
        code: "ORDER_NOT_FOUND",
      });
    }

    const responseData = {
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
      currency: order.currency,
    };

    res.json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    helpers.logPaymentEvent(
      "ORDER_DETAILS_ERROR",
      {
        merchantOrderId: req.params.merchantOrderId,
        error: error.message,
      },
      "error"
    );

    res.status(500).json({
      success: false,
      error: "Internal server error",
      code: "INTERNAL_ERROR",
    });
  }
});

// ENHANCED Health check endpoint with configuration validation
router.get("/health", (req, res) => {
  const configValid = helpers.validateEnvironmentConfig();

  res.json({
    success: true,
    status: configValid ? "healthy" : "configuration_error",
    timestamp: new Date().toISOString(),
    environment: config.environment,
    version: "1.0.1",
    config: {
      baseUrl,
      merchantIdSet: !!config.merchantId,
      saltKeySet: !!config.saltKey,
      environmentValid: configValid,
    },
  });
});

module.exports = router;
