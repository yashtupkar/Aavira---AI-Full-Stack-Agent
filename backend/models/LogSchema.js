const mongoose = require("mongoose");

const logSchema = new mongoose.Schema(
    {
        logId: {
         type: String,
         required: true,
         unique: true,
      },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    username: {
      type: String,
      index: true,
    },
    activity: {
      type: String,
      required: true,
      index: true,
    },
    description: String,
    details: mongoose.Schema.Types.Mixed, // For storing additional data
    status: {
      type: String,
      enum: ["success","failed", "error", "warning", "info", "enterprise", "contact"],
      default: "info",
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for common query patterns
logSchema.index({ activity: 1, timestamp: -1 });
logSchema.index({ status: 1, timestamp: -1 });
logSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model("Log", logSchema);
