const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  plan: { type: String, enum: ["free", "starter", "buisness", "enterprise"], default: "free" },
  tokensAllocated: {type: Number, default:1000},
  tokensUsed: { type: Number, default: 0 },
  subscribedAt: Date,
  expiresAt: Date,
  status: { type: String, enum: ["active", "cancelled"], default: "active" },
  paymentProvider: String, // Stripe, Razorpay, etc.
  customerId: String,
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);
module.exports = Subscription;
