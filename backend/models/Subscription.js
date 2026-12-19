const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  plan: {
    type: String,
    enum: ["free", "starter", "business", "enterprise"],
    default: "free",
  },
  tokensAllocated: { type: Number, default: 500000 },
  tokensUsed: { type: Number, default: 0 },
  remainingTokens: { type: Number, default: 500000 },
  billingCycle: {
    type: String,
    enum: ["monthly", "yearly"],
    default: "monthly",
  },
  subscribedAt: Date,
  expiresAt: Date,
  amount: { type: Number, default: 0 },
  status: { 
    type: String, 
    enum: ["active", "cancelled", "past_due", "trialing", "incomplete", "paused"], 
    default: "active" 
  },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
  // Store remaining free tokens before upgrading to paid plan (for refund restoration)
  previousFreeTokens: { type: Number, default: null },
  cancellationReason: { type: String, default: null },
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);
module.exports = Subscription;
