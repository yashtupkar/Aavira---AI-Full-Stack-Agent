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

router.get("/check-status", async (req, res) => {
  try {
    const { merchantOrderId } = req.query;

    if (!merchantOrderId) {
      return res.status(400).send("MerchantOrderId is required");
    }

    const response = await client.getOrderStatus(merchantOrderId);

    const status = response.state;

    if (status === "COMPLETED") {
      return res.redirect("https://www.devplex.in/success");
    } else {
      return res.redirect("https://www.devplex.in/failure");
    }
  } catch (error) {
    console.error("error creating order" + error);
    res.status(500).send("Error getting status");
  }
});

module.exports = router;
