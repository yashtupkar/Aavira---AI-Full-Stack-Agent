const mongoose = require("mongoose");
const { Schema } = mongoose;

const OrderSchema = new Schema(
  {
    // Payment Gateway Identifiers
    merchantOrderId: {
      type: String,
      required: true,
      unique: true, // ✅ Keep this - it automatically creates a unique index
      // Removed: index: true (not needed since unique: true creates an index)
    },
    transactionId: String, // From payment gateway

    planPrice: {
      type: Number,
      required: true, // Amount in paise
      min: 100, // ₹1 minimum (100 paise)
      max: 10000000, // ₹100,000 maximum (10,000,000 paise)
    },
    // Payment Details
    amount: {
      type: Number,
      required: true, // Amount in paise
      min: 100, // ₹1 minimum (100 paise)
      max: 10000000, // ₹100,000 maximum (10,000,000 paise)
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR"], // Can extend for other currencies
    },
    status: {
      type: String,
      required: true,
      enum: [
        "CREATED",
        "PENDING",
        "COMPLETED",
        "FAILED",
        "CANCELLED",
        "REFUND_REQUESTED",
        "REFUNDED",
        "PARTIALLY_REFUNDED",
      ],
      default: "CREATED",
    },

    // Refund Information
    refundRequestedAt: {
      type: Date,
      default: null,
    },
    refundReason: {
      type: String,
      default: null,
    },
    refundedAt: {
      type: Date,
      default: null,
    },
    refundedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    refundNotes: {
      type: String,
      default: null,
    },
    tokensUsedAtRefund: {
      type: Number,
      default: null,
    },
    denialReason: {
      type: String,
      default: null,
    },

    // User Information
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },

    // Product/Plan Details
    planName: {
      type: String,
      required: true,
    },
    planDuration: {
      months: {
        type: Number,
        required: true,
        min: 1,
        max: 24,
      },
      label: {
        type: String,
        required: true,
      }, // e.g., "6 Months"
    },

    // Discount/Coupon Information
    couponCode: {
      type: String,
      default: null,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Payment Gateway Info
    paymentGateway: {
      type: String,
      required: true,
      enum: ["PHONEPE", "RAZORPAY", "STRIPE", "PAYPAL", "PAYU"],
      default: "PHONEPE",
    },
    checkoutPageUrl: String,

    // Tax Details (India specific)
    gstAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    gstPercentage: {
      type: Number,
      default: 18,
      min: 0,
      max: 28,
    },

    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },

    // Payment Gateway Responses
    paymentRequest: Schema.Types.Mixed, // Request sent to gateway
    paymentResponse: Schema.Types.Mixed, // Response from gateway
    callbackResponse: Schema.Types.Mixed, // Webhook/callback data

    // Security/Verification
    ipAddress: String,
    userAgent: String,

    // Metadata
    metadata: Schema.Types.Mixed, // For any additional data
  },
  {
    timestamps: true, // This will automatically handle createdAt and updatedAt
  }
);

// ✅ Compound Indexes for better query performance (keep these)
OrderSchema.index({ userId: 1, status: 1 });
OrderSchema.index({ status: 1, createdAt: -1 });
// ❌ REMOVE this line - it's causing the duplicate index warning:
// OrderSchema.index({ merchantOrderId: 1 }, { unique: true });
OrderSchema.index({ transactionId: 1 }, { sparse: true });
OrderSchema.index({ userEmail: 1, status: 1 });

// Pre-save middleware
OrderSchema.pre("save", function (next) {
  // Update the updatedAt field
  this.updatedAt = new Date();

  // Set completedAt when status changes to COMPLETED
  if (
    this.isModified("status") &&
    this.status === "COMPLETED" &&
    !this.completedAt
  ) {
    this.completedAt = new Date();
  }

  // Ensure userEmail is lowercase
  if (this.userEmail) {
    this.userEmail = this.userEmail.toLowerCase();
  }

  next();
});

// Static Methods
OrderSchema.statics.findByMerchantId = function (merchantOrderId) {
  return this.findOne({ merchantOrderId });
};

OrderSchema.statics.findByUserId = function (userId, limit = 10) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("userId", "name email");
};

OrderSchema.statics.findRecentOrders = function (limit = 50) {
  return this.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("userId", "name email");
};

OrderSchema.statics.findByStatus = function (status, limit = 50) {
  return this.find({ status })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("userId", "name email");
};

// Instance Methods
OrderSchema.methods.getFormattedAmount = function () {
  return (this.amount / 100).toFixed(2); // Convert paise to rupees
};

OrderSchema.methods.getTotalWithoutTax = function () {
  return ((this.amount - this.gstAmount) / 100).toFixed(2);
};

OrderSchema.methods.getFormattedGST = function () {
  return (this.gstAmount / 100).toFixed(2);
};

OrderSchema.methods.isExpired = function (expiryHours = 24) {
  if (this.status === "COMPLETED") return false;

  const expiryTime = new Date(
    this.createdAt.getTime() + expiryHours * 60 * 60 * 1000
  );
  return new Date() > expiryTime;
};

OrderSchema.methods.getStatusColor = function () {
  const statusColors = {
    CREATED: "blue",
    PENDING: "yellow",
    COMPLETED: "green",
    FAILED: "red",
    CANCELLED: "gray",
    REFUNDED: "purple",
  };
  return statusColors[this.status] || "gray";
};

OrderSchema.methods.getDurationInWords = function () {
  const months = this.planDuration.months;
  if (months === 1) return "1 Month";
  if (months === 6) return "6 Months";
  if (months === 12) return "1 Year";
  if (months === 24) return "2 Years";
  return `${months} Months`;
};

OrderSchema.methods.toJSON = function () {
  const order = this.toObject();

  // Add computed fields
  order.formattedAmount = this.getFormattedAmount();
  order.statusColor = this.getStatusColor();
  order.isExpired = this.isExpired();
  order.durationInWords = this.getDurationInWords();

  // Remove sensitive data from JSON output
  delete order.paymentRequest;
  delete order.paymentResponse;
  delete order.callbackResponse;
  delete order.ipAddress;
  delete order.userAgent;

  return order;
};

// Virtual for full plan description
OrderSchema.virtual("fullPlanDescription").get(function () {
  return `${this.planName} - ${this.getDurationInWords()}`;
});

// Ensure virtual fields are serialized
OrderSchema.set("toJSON", { virtuals: true });
OrderSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Order", OrderSchema);
