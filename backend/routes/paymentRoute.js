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
