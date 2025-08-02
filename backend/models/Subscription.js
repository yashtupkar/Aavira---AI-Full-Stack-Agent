const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  plan: {
    type: String,
    enum: ["free", "starter", "business", "enterprise"],
    default: "free",
  },
  tokensAllocated: { type: Number, default: 1000 },
  tokensUsed: { type: Number, default: 0 },
  billingCycle: {
    type: String,
    enum: ["monthly", "yearly"],
    default: "monthly",
  },
  subscribedAt: Date,
  expiresAt: Date,
  amount: { type: Number, default: 0 },
  status: { type: String, enum: ["active", "cancelled"], default: "active" },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);
module.exports = Subscription;
