// // const express = require("express");
// // const crypto = require("crypto");
// // const axios = require("axios");
// // const router = express.Router();

// // // PhonePe Configuration with validation
// // const PHONEPE_CONFIG = {
// //   merchantId: process.env.PHONEPE_MERCHANT_ID,
// //   apiKey: process.env.PHONEPE_API_KEY,
// //   keyIndex: process.env.PHONEPE_KEY_INDEX || "1", // Default to 1
// //   baseUrl:
// //     process.env.NODE_ENV === "production"
// //       ? "https://api.phonepe.com/apis/hermes"
// //       : "https://api-preprod.phonepe.com/apis/hermes",
// //   redirectUrl: process.env.PHONEPE_REDIRECT_URL,
// //   callbackUrl: process.env.PHONEPE_CALLBACK_URL,
// // };

// // // Validate configuration on startup
// // function validateConfig() {
// //   const required = ["merchantId", "apiKey", "redirectUrl", "callbackUrl"];
// //   const missing = required.filter((key) => !PHONEPE_CONFIG[key]);

// //   if (missing.length > 0) {
// //     throw new Error(`Missing PhonePe configuration: ${missing.join(", ")}`);
// //   }

// //   console.log("PhonePe Config:", {
// //     merchantId: PHONEPE_CONFIG.merchantId,
// //     keyIndex: PHONEPE_CONFIG.keyIndex,
// //     baseUrl: PHONEPE_CONFIG.baseUrl,
// //     // Don't log API key for security
// //     apiKeyPresent: !!PHONEPE_CONFIG.apiKey,
// //   });
// // }

// // // Call validation on module load
// // validateConfig();

// // // Generate checksum for PhonePe API
// // function generateChecksum(payload, endpoint) {
// //   const string = payload + endpoint + PHONEPE_CONFIG.apiKey;
// //   const sha256 = crypto.createHash("sha256").update(string).digest("hex");
// //   const checksum = sha256 + "###" + PHONEPE_CONFIG.keyIndex;

// //   console.log("Checksum generation:", {
// //     endpoint,
// //     payloadLength: payload.length,
// //     checksumLength: checksum.length,
// //     keyIndex: PHONEPE_CONFIG.keyIndex,
// //   });

// //   return checksum;
// // }

// // // Initiate Payment
// // router.post("/initiate-payment", async (req, res) => {
// //   try {
// //     const { amount, orderId, userId, userPhone } = req.body;

// //     // Validate required fields
// //     if (!amount || !orderId || !userId) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Missing required fields: amount, orderId, userId",
// //       });
// //     }

// //     // Create payment payload
// //     const paymentPayload = {
// //       merchantId: PHONEPE_CONFIG.merchantId,
// //       merchantTransactionId: orderId,
// //       merchantUserId: userId,
// //       amount: amount * 100, // Convert to paise
// //       redirectUrl: `${PHONEPE_CONFIG.redirectUrl}?orderId=${orderId}`,
// //       redirectMode: "REDIRECT",
// //       callbackUrl: PHONEPE_CONFIG.callbackUrl,
// //       paymentInstrument: {
// //         type: "PAY_PAGE",
// //       },
// //     };

// //     // Add mobile number if provided
// //     if (userPhone) {
// //       paymentPayload.mobileNumber = userPhone;
// //     }

// //     console.log("Payment payload:", JSON.stringify(paymentPayload, null, 2));

// //     // Convert payload to base64
// //     const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString(
// //       "base64"
// //     );
// //     console.log("Base64 payload:", base64Payload);

// //     // Generate checksum
// //     const endpoint = "/pg/v1/pay";
// //     const checksum = generateChecksum(base64Payload, endpoint);

// //     const requestHeaders = {
// //       "Content-Type": "application/json",
// //       "X-VERIFY": checksum,
// //       accept: "application/json",
// //     };

// //     console.log("Request headers:", requestHeaders);
// //     console.log("API URL:", `${PHONEPE_CONFIG.baseUrl}${endpoint}`);

// //     // Make API call to PhonePe
// //     const response = await axios.post(
// //       `${PHONEPE_CONFIG.baseUrl}${endpoint}`,
// //       {
// //         request: base64Payload,
// //       },
// //       {
// //         headers: requestHeaders,
// //       }
// //     );

// //     console.log("PhonePe API Response:", response.data);

// //     if (response.data.success) {
// //       // Save transaction details in database
// //       // You should implement this based on your database schema

// //       res.json({
// //         success: true,
// //         paymentUrl: response.data.data.instrumentResponse.redirectInfo.url,
// //         merchantTransactionId: orderId,
// //       });
// //     } else {
// //       console.error("PhonePe API Error:", response.data);
// //       res.status(400).json({
// //         success: false,
// //         message: "Payment initiation failed",
// //         error: response.data,
// //       });
// //     }
// //   } catch (error) {
// //     console.error("Payment initiation error:", error.message);

// //     // Log more details for axios errors
// //     if (error.response) {
// //       console.error("Response status:", error.response.status);
// //       console.error("Response data:", error.response.data);
// //       console.error("Response headers:", error.response.headers);
// //     }

// //     res.status(500).json({
// //       success: false,
// //       message: "Internal server error",
// //       error: error.response?.data || error.message,
// //     });
// //   }
// // });

// // // Check Payment Status
// // router.get("/check-status/:merchantTransactionId", async (req, res) => {
// //   try {
// //     const { merchantTransactionId } = req.params;

// //     const endpoint = `/pg/v1/status/${PHONEPE_CONFIG.merchantId}/${merchantTransactionId}`;
// //     const checksum = generateChecksum("", endpoint);

// //     console.log("Status check:", {
// //       merchantTransactionId,
// //       endpoint,
// //       checksum: checksum.substring(0, 20) + "...", // Log partial checksum
// //     });

// //     const response = await axios.get(`${PHONEPE_CONFIG.baseUrl}${endpoint}`, {
// //       headers: {
// //         "Content-Type": "application/json",
// //         "X-VERIFY": checksum,
// //         "X-MERCHANT-ID": PHONEPE_CONFIG.merchantId,
// //         accept: "application/json",
// //       },
// //     });

// //     console.log("Status response:", response.data);

// //     if (response.data.success) {
// //       const paymentStatus = response.data.data.state;

// //       // Update database with payment status
// //       // Implement based on your database schema

// //       res.json({
// //         success: true,
// //         status: paymentStatus,
// //         data: response.data.data,
// //       });
// //     } else {
// //       res.status(400).json({
// //         success: false,
// //         message: "Status check failed",
// //         error: response.data,
// //       });
// //     }
// //   } catch (error) {
// //     console.error("Status check error:", error.message);
// //     if (error.response) {
// //       console.error("Status check response error:", error.response.data);
// //     }

// //     res.status(500).json({
// //       success: false,
// //       message: "Internal server error",
// //       error: error.response?.data || error.message,
// //     });
// //   }
// // });

// // // Callback endpoint (PhonePe will call this)
// // router.post("/callback", (req, res) => {
// //   try {
// //     console.log("Callback received:", req.body);
// //     console.log("Callback headers:", req.headers);

// //     const { response } = req.body;

// //     if (!response) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No response data in callback",
// //       });
// //     }

// //     // Decode the response
// //     const decodedResponse = JSON.parse(
// //       Buffer.from(response, "base64").toString()
// //     );

// //     console.log("Decoded callback response:", decodedResponse);

// //     // Verify checksum (recommended for security)
// //     const receivedChecksum = req.headers["x-verify"];
// //     const expectedChecksum = generateChecksum(response, "/pg/v1/callback");

// //     console.log("Checksum verification:", {
// //       received: receivedChecksum,
// //       expected: expectedChecksum,
// //       match: receivedChecksum === expectedChecksum,
// //     });

// //     if (receivedChecksum === expectedChecksum) {
// //       // Process the callback
// //       console.log("Payment callback received:", decodedResponse);

// //       // Update your database with payment status
// //       // Send notifications, emails, etc.

// //       res.json({ success: true });
// //     } else {
// //       console.error("Checksum verification failed");
// //       res.status(400).json({ success: false, message: "Invalid checksum" });
// //     }
// //   } catch (error) {
// //     console.error("Callback processing error:", error);
// //     res.status(500).json({
// //       success: false,
// //       message: "Callback processing failed",
// //       error: error.message,
// //     });
// //   }
// // });

// // module.exports = router;
// // const express = require("express");
// // const crypto = require("crypto");
// // const axios = require("axios");
// // const router = express.Router();

// // // PhonePe Configuration with validation
// // const PHONEPE_CONFIG = {
// //   merchantId: process.env.PHONEPE_MERCHANT_ID || "PGTESTPAYUAT86", // Official test merchant
// //   apiKey: process.env.PHONEPE_API_KEY || "96434309-7796-489d-8924-ab56988a6076", // Official test API key
// //   keyIndex: process.env.PHONEPE_KEY_INDEX || "1", // Default to 1
// //   baseUrl:
// //     process.env.PHONEPE_ENVIRONMENT === "production"
// //       ? "https://api.phonepe.com/apis/hermes"
// //       : "https://api-preprod.phonepe.com/apis/hermes",
// //   redirectUrl:
// //     process.env.PHONEPE_REDIRECT_URL || "http://localhost:5173/payment-status",
// //   callbackUrl:
// //     process.env.PHONEPE_CALLBACK_URL ||
// //     "http://localhost:5000/api/payments/callback",
// // };

// // // Validate configuration on startup
// // function validateConfig() {
// //   const required = ["merchantId", "apiKey", "redirectUrl", "callbackUrl"];
// //   const missing = required.filter((key) => !PHONEPE_CONFIG[key]);

// //   if (missing.length > 0) {
// //     throw new Error(`Missing PhonePe configuration: ${missing.join(", ")}`);
// //   }

// //   console.log("PhonePe Config:", {
// //     merchantId: PHONEPE_CONFIG.merchantId,
// //     keyIndex: PHONEPE_CONFIG.keyIndex,
// //     baseUrl: PHONEPE_CONFIG.baseUrl,
// //     // Don't log API key for security
// //     apiKeyPresent: !!PHONEPE_CONFIG.apiKey,
// //   });
// // }

// // // Call validation on module load
// // validateConfig();

// // // Debug environment variables
// // console.log("🔍 Environment Variables Debug:");
// // console.log("PHONEPE_MERCHANT_ID:", process.env.PHONEPE_MERCHANT_ID);
// // console.log("PHONEPE_API_KEY present:", !!process.env.PHONEPE_API_KEY);
// // console.log("PHONEPE_API_KEY length:", process.env.PHONEPE_API_KEY?.length);
// // console.log("NODE_ENV:", process.env.NODE_ENV);
// // console.log("PHONEPE_ENVIRONMENT:", process.env.PHONEPE_ENVIRONMENT);
// // console.log("");
// // console.log("🔧 Final PHONEPE_CONFIG:");
// // console.log("merchantId:", PHONEPE_CONFIG.merchantId);
// // console.log("apiKey present:", !!PHONEPE_CONFIG.apiKey);
// // console.log("apiKey length:", PHONEPE_CONFIG.apiKey?.length);
// // console.log("baseUrl:", PHONEPE_CONFIG.baseUrl);
// // console.log("======================================");

// // // Generate checksum for PhonePe API
// // function generateChecksum(payload, endpoint) {
// //   const string = payload + endpoint + PHONEPE_CONFIG.apiKey;
// //   const sha256 = crypto.createHash("sha256").update(string).digest("hex");
// //   const checksum = sha256 + "###" + PHONEPE_CONFIG.keyIndex;

// //   console.log("Checksum generation:", {
// //     endpoint,
// //     payloadLength: payload.length,
// //     checksumLength: checksum.length,
// //     keyIndex: PHONEPE_CONFIG.keyIndex,
// //   });

// //   return checksum;
// // }

// // // Initiate Payment
// // router.post("/initiate-payment", async (req, res) => {
// //   try {
// //     const { amount, orderId, userId, userPhone, userEmail } = req.body;

// //     // Validate required fields
// //     if (!amount || !orderId) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Missing required fields: amount, orderId",
// //       });
// //     }

// //     // Generate merchantUserId if not provided
// //     let merchantUserId = userId;
// //     if (!merchantUserId) {
// //       if (userEmail) {
// //         merchantUserId = userEmail;
// //       } else if (userPhone) {
// //         merchantUserId = `phone_${userPhone}`;
// //       } else {
// //         merchantUserId = `guest_${Date.now()}_${Math.random()
// //           .toString(36)
// //           .substring(7)}`;
// //       }
// //     }

// //     // Create payment payload
// //     const paymentPayload = {
// //       merchantId: PHONEPE_CONFIG.merchantId,
// //       merchantTransactionId: orderId,
// //       merchantUserId: merchantUserId, // Use the generated or provided merchantUserId
// //       amount: amount * 100, // Convert to paise
// //       redirectUrl: `${PHONEPE_CONFIG.redirectUrl}?orderId=${orderId}`,
// //       redirectMode: "REDIRECT",
// //       callbackUrl: PHONEPE_CONFIG.callbackUrl,
// //       paymentInstrument: {
// //         type: "PAY_PAGE",
// //       },
// //     };

// //     // Add mobile number if provided
// //     if (userPhone) {
// //       paymentPayload.mobileNumber = userPhone;
// //     }

// //     console.log("Payment payload:", JSON.stringify(paymentPayload, null, 2));

// //     // Convert payload to base64
// //     const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString(
// //       "base64"
// //     );
// //     console.log("Base64 payload:", base64Payload);

// //     // Generate checksum
// //     const endpoint = "/pg/v1/pay";
// //     const checksum = generateChecksum(base64Payload, endpoint);

// //     const requestHeaders = {
// //       "Content-Type": "application/json",
// //       "X-VERIFY": checksum,
// //       accept: "application/json",
// //     };

// //     console.log("Request headers:", requestHeaders);
// //     console.log("API URL:", `${PHONEPE_CONFIG.baseUrl}${endpoint}`);

// //     // Make API call to PhonePe
// //     const response = await axios.post(
// //       `${PHONEPE_CONFIG.baseUrl}${endpoint}`,
// //       {
// //         request: base64Payload,
// //       },
// //       {
// //         headers: requestHeaders,
// //       }
// //     );

// //     console.log("PhonePe API Response:", response.data);

// //     if (response.data.success) {
// //       // Save transaction details in database
// //       // You should implement this based on your database schema

// //       res.json({
// //         success: true,
// //         paymentUrl: response.data.data.instrumentResponse.redirectInfo.url,
// //         merchantTransactionId: orderId,
// //       });
// //     } else {
// //       console.error("PhonePe API Error:", response.data);
// //       res.status(400).json({
// //         success: false,
// //         message: "Payment initiation failed",
// //         error: response.data,
// //       });
// //     }
// //   } catch (error) {
// //     console.error("Payment initiation error:", error.message);

// //     // Log more details for axios errors
// //     if (error.response) {
// //       console.error("Response status:", error.response.status);
// //       console.error("Response data:", error.response.data);
// //       console.error("Response headers:", error.response.headers);
// //     }

// //     res.status(500).json({
// //       success: false,
// //       message: "Internal server error",
// //       error: error.response?.data || error.message,
// //     });
// //   }
// // });

// // // Check Payment Status
// // router.get("/check-status/:merchantTransactionId", async (req, res) => {
// //   try {
// //     const { merchantTransactionId } = req.params;

// //     const endpoint = `/pg/v1/status/${PHONEPE_CONFIG.merchantId}/${merchantTransactionId}`;
// //     const checksum = generateChecksum("", endpoint);

// //     console.log("Status check:", {
// //       merchantTransactionId,
// //       endpoint,
// //       checksum: checksum.substring(0, 20) + "...", // Log partial checksum
// //     });

// //     const response = await axios.get(`${PHONEPE_CONFIG.baseUrl}${endpoint}`, {
// //       headers: {
// //         "Content-Type": "application/json",
// //         "X-VERIFY": checksum,
// //         "X-MERCHANT-ID": PHONEPE_CONFIG.merchantId,
// //         accept: "application/json",
// //       },
// //     });

// //     console.log("Status response:", response.data);

// //     if (response.data.success) {
// //       const paymentStatus = response.data.data.state;

// //       // Update database with payment status
// //       // Implement based on your database schema

// //       res.json({
// //         success: true,
// //         status: paymentStatus,
// //         data: response.data.data,
// //       });
// //     } else {
// //       res.status(400).json({
// //         success: false,
// //         message: "Status check failed",
// //         error: response.data,
// //       });
// //     }
// //   } catch (error) {
// //     console.error("Status check error:", error.message);
// //     if (error.response) {
// //       console.error("Status check response error:", error.response.data);
// //     }

// //     res.status(500).json({
// //       success: false,
// //       message: "Internal server error",
// //       error: error.response?.data || error.message,
// //     });
// //   }
// // });

// // // Callback endpoint (PhonePe will call this)
// // router.post("/callback", (req, res) => {
// //   try {
// //     console.log("Callback received:", req.body);
// //     console.log("Callback headers:", req.headers);

// //     const { response } = req.body;

// //     if (!response) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No response data in callback",
// //       });
// //     }

// //     // Decode the response
// //     const decodedResponse = JSON.parse(
// //       Buffer.from(response, "base64").toString()
// //     );

// //     console.log("Decoded callback response:", decodedResponse);

// //     // Verify checksum (recommended for security)
// //     const receivedChecksum = req.headers["x-verify"];
// //     const expectedChecksum = generateChecksum(response, "/pg/v1/callback");

// //     console.log("Checksum verification:", {
// //       received: receivedChecksum,
// //       expected: expectedChecksum,
// //       match: receivedChecksum === expectedChecksum,
// //     });

// //     if (receivedChecksum === expectedChecksum) {
// //       // Process the callback
// //       console.log("Payment callback received:", decodedResponse);

// //       // Update your database with payment status
// //       // Send notifications, emails, etc.

// //       res.json({ success: true });
// //     } else {
// //       console.error("Checksum verification failed");
// //       res.status(400).json({ success: false, message: "Invalid checksum" });
// //     }
// //   } catch (error) {
// //     console.error("Callback processing error:", error);
// //     res.status(500).json({
// //       success: false,
// //       message: "Callback processing failed",
// //       error: error.message,
// //     });
// //   }
// // });

// // module.exports = router;

// const express = require("express");
// const crypto = require("crypto");
// const axios = require("axios");
// const router = express.Router();

// // PhonePe Configuration
// const PHONEPE_CONFIG = {
//   merchantId: process.env.PHONEPE_MERCHANT_ID || "TEST-M23MSE2TDVM3N_25070",
//   apiKey:
//     process.env.PHONEPE_API_KEY ||
//     "NWM1MWMyNTEtYjFkZS00ZWQ0LWIzOTItOTdhMWU5MTgzY2Vh",
//   keyIndex: process.env.PHONEPE_KEY_INDEX || "1",
//   baseUrl:
//     process.env.PHONEPE_ENVIRONMENT === "production"
//       ? "https://api.phonepe.com/apis/hermes"
//       : "https://api-preprod.phonepe.com/apis/pg-sandbox", // Updated sandbox URL
//   redirectUrl:
//     process.env.PHONEPE_REDIRECT_URL || "http://localhost:5173/payment-status",
//   callbackUrl:
//     process.env.PHONEPE_CALLBACK_URL ||
//     "http://localhost:5000/api/payments/callback",
// };

// // Generate checksum for PhonePe API
// function generateChecksum(payload, endpoint) {
//   const string =
//     Buffer.from(JSON.stringify(payload)).toString("base64") +
//     endpoint +
//     PHONEPE_CONFIG.apiKey;
//   const sha256 = crypto.createHash("sha256").update(string).digest("hex");
//   return sha256 + "###" + PHONEPE_CONFIG.keyIndex;
// }

// // Initiate Payment
// router.post("/initiate-payment", async (req, res) => {
//   try {
//     const { amount, orderId, userId, userPhone, userEmail } = req.body;

//     // Validate required fields
//     if (!amount || !orderId) {
//       return res.status(400).json({
//         success: false,
//         message: "Missing required fields: amount, orderId",
//       });
//     }

//     // Create payment payload
//     const paymentPayload = {
//       merchantId: PHONEPE_CONFIG.merchantId,
//       merchantTransactionId: orderId,
//       merchantUserId: userId || `user_${Date.now()}`,
//       amount: amount * 100, // Convert to paise
//       redirectUrl: `${PHONEPE_CONFIG.redirectUrl}?orderId=${orderId}`,
//       redirectMode: "POST", // Changed from REDIRECT to POST
//       callbackUrl: PHONEPE_CONFIG.callbackUrl,
//       paymentInstrument: {
//         type: "PAY_PAGE",
//       },
//       mobileNumber: userPhone || "9999999999", // PhonePe requires mobile number
//     };

//     // Generate checksum
//     const endpoint = "/pg/v1/pay";
//     const checksum = generateChecksum(paymentPayload, endpoint);
//     const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString(
//       "base64"
//     );

//     const response = await axios.post(
//       `${PHONEPE_CONFIG.baseUrl}${endpoint}`,
//       {
//         request: base64Payload,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//           "X-VERIFY": checksum,
//           accept: "application/json",
//         },
//       }
//     );

//     if (response.data.code === "PAYMENT_INITIATED") {
//       res.json({
//         success: true,
//         paymentUrl: response.data.data.instrumentResponse.redirectInfo.url,
//       });
//     } else {
//       throw new Error(response.data.message || "Payment initiation failed");
//     }
//   } catch (error) {
//     console.error(
//       "Payment error details:",
//       error.response?.data || error.message
//     );
//     res.status(500).json({
//       success: false,
//       message: "Payment failed",
//       error: error.response?.data || error.message,
//     });
//   }
// });


// // Check Payment Status
// router.get("/check-status/:merchantTransactionId", async (req, res) => {
//   try {
//     const { merchantTransactionId } = req.params;

//     const endpoint = `/pg/v1/status/${PHONEPE_CONFIG.merchantId}/${merchantTransactionId}`;
//     const checksum = generateChecksum("", endpoint);

//     const response = await axios.get(`${PHONEPE_CONFIG.baseUrl}${endpoint}`, {
//       headers: {
//         "Content-Type": "application/json",
//         "X-VERIFY": checksum,
//         "X-MERCHANT-ID": PHONEPE_CONFIG.merchantId,
//         accept: "application/json",
//       },
//     });

//     if (response.data.success) {
//       const paymentStatus = response.data.data.state;
//       res.json({
//         success: true,
//         status: paymentStatus,
//         data: response.data.data,
//       });
//     } else {
//       res.status(400).json({
//         success: false,
//         message: "Status check failed",
//         error: response.data,
//       });
//     }
//   } catch (error) {
//     console.error("Status check error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//       error: error.response?.data || error.message,
//     });
//   }
// });

// // Callback endpoint (PhonePe will call this)
// router.post("/callback", (req, res) => {
//   try {
//     const { response } = req.body;

//     if (!response) {
//       return res.status(400).json({
//         success: false,
//         message: "No response data in callback",
//       });
//     }

//     // Decode the response
//     const decodedResponse = JSON.parse(
//       Buffer.from(response, "base64").toString()
//     );

//     // Verify checksum
//     const receivedChecksum = req.headers["x-verify"];
//     const expectedChecksum = generateChecksum(response, "/pg/v1/callback");

//     if (receivedChecksum === expectedChecksum) {
//       // Process the callback
//       res.json({ success: true });
//     } else {
//       res.status(400).json({ success: false, message: "Invalid checksum" });
//     }
//   } catch (error) {
//     console.error("Callback processing error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Callback processing failed",
//       error: error.message,
//     });
//   }
// });

// module.exports = router;
const express = require("express");
 const router = express.Router();

const { randomUUID } = require("crypto");
const {
  StandardCheckoutClient,
  Env,
  StandardCheckoutPayRequest,
} = require("pg-sdk-node");



const clientId = process.env.PHONEPE_MERCHANT_ID;
const clientSecret = process.env.PHONEPE_API_KEY;
const clientVersion = 1;
const env = Env.SANDBOX; // Change to Env.PRODUCTION when going live

const client = StandardCheckoutClient.getInstance(
  clientId,
  clientSecret,
  clientVersion,
  env
);

router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).send("Amount is required");
    }

    const merchantOrderId = randomUUID();

    const redirectUrl = `http://localhost:5000/check-status?merchantOrderId=${merchantOrderId}`;

    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount)
      .redirectUrl(redirectUrl)
      .build();

    const response = await client.pay(request);

    return res.json({
      checkoutPageUrl: response.redirectUrl,
    });
  } catch (error) {
    console.error("error creating order" + error);
    res.status(500).send("Error creating order");
  }
});

router.get("/check-status", async (req, res) => {
  try {
    const { merchantOrderId } = req.query;

    if (!merchantOrderId) {
      return res.status(400).send("MerchantOrderId is required");
    }

    const response = await client.getOrderStatus(merchantOrderId);

    const status = response.state;

    if (status === "COMPLETED") {
      return res.redirect("http://locahost:5173/success");
    } else {
      return res.redirect("http://localhost:5173/failure");
    }
  } catch (error) {
    console.error("error creating order" + error);
    res.status(500).send("Error getting status");
  }
});

module.exports = router;
