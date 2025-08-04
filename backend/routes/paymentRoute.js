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
const env = Env.PRODUCTION; // Change to Env.PRODUCTION when going live

const client = StandardCheckoutClient.getInstance(
  clientId,
  clientSecret,
  clientVersion,
  env
);

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).send("Amount is required");
    }

    const merchantOrderId = randomUUID();

    const redirectUrl = `${BACKEND_URL}/check-status?merchantOrderId=${merchantOrderId}`;

    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount)
      .redirectUrl(redirectUrl)
      .build();

    const response = await client.pay(request);

  return res.json({
    success: true,
    message: "Order created successfully",
    data: {
      checkoutPageUrl: response.redirectUrl,
    },
  });
  } catch (error) {
    console.error("error creating order" + error);
    res.status(500).send("Error creating order");
  }
});

// router.get("/check-status", async (req, res) => {
//   try {
//     const { merchantOrderId } = req.query;

//     if (!merchantOrderId) {
//       return res.status(400).send("MerchantOrderId is required");
//     }

//     const response = await client.getOrderStatus(merchantOrderId);

//     const status = response.state;

//     if (status === "COMPLETED") {
//       return res.redirect("https://www.devplex.in/success");
//     } else {
//       return res.redirect("https://www.devplex.in/failure");
//     }
//   } catch (error) {
//     console.error("error creating order" + error);
//     res.status(500).send("Error getting status");
//   }
// });

router.get("/check-status", async (req, res) => {
  const { merchantOrderId, redirect } = req.query;
  const startTime = Date.now();

  try {
    // 1. Validate input
    if (!merchantOrderId || !/^[\w-]+$/.test(merchantOrderId)) {
      console.warn(`Invalid merchantOrderId: ${merchantOrderId}`);
      return res.status(400).json({
        success: false,
        error: "Valid merchantOrderId is required",
        code: "INVALID_ID",
      });
    }

    // 2. Get payment status with timeout
    const statusResponse = await Promise.race([
      client.getOrderStatus(merchantOrderId),
      new Promise(
        (_, reject) => setTimeout(() => reject(new Error("Timeout")), 10000) // 10s timeout
      ),
    ]);

    // 3. Verify response structure
    if (!statusResponse?.state) {
      console.error("Invalid response from payment gateway:", statusResponse);
      throw new Error("Invalid gateway response");
    }

    const status = statusResponse.state.toUpperCase();
    const duration = Date.now() - startTime;

    // 4. Log status check
    console.log({
      event: "PAYMENT_STATUS_CHECK",
      merchantOrderId,
      status,
      durationMs: duration,
      timestamp: new Date().toISOString(),
    });

    // 5. Determine redirect behavior
    const statusPaths = {
      COMPLETED: "success",
      FAILED: "failure",
      CANCELLED: "failure",
      PENDING: "pending",
      REFUNDED: "refund",
    };

    const path = statusPaths[status] || "unknown";
    const baseUrl = redirect || "https://www.devplex.in";
    const redirectUrl = `${baseUrl}/payment/${path}?orderId=${merchantOrderId}`;

    // 6. Respond
    if (req.query.noRedirect) {
      return res.json({
        success: true,
        status,
        redirectUrl,
        merchantOrderId,
      });
    }

    return res.redirect(302, redirectUrl);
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

    // Special handling for timeout
    if (error.message.includes("Timeout")) {
      return res.status(504).json({
        success: false,
        error: "Payment gateway timeout",
        code: "GATEWAY_TIMEOUT",
      });
    }

    // Fallback redirect
    const baseUrl = redirect || "https://www.devplex.in";
    const redirectUrl = `${baseUrl}/payment/error?orderId=${
      merchantOrderId || "unknown"
    }`;

    if (req.query.noRedirect) {
      return res.status(500).json({
        success: false,
        error: "Error checking payment status",
        code: "STATUS_CHECK_FAILED",
      });
    }

    return res.redirect(302, redirectUrl);
  }
});

module.exports = router;
