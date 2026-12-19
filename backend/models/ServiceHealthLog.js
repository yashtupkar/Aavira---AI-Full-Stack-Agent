const mongoose = require("mongoose");

const serviceHealthLogSchema = new mongoose.Schema({
  serviceName: {
    type: String,
    required: true,
    enum: [
      "Google Auth",
      "GitHub Auth",
      "OpenRouter API",
      "Brevo API",
      "PayU",
      "PhonePe",
      "Database",
      "Server",
      "Cloudinary",
    ],
    index: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["operational", "degraded", "down", "maintenance"],
    default: "operational",
  },
  responseTime: {
    type: Number, // in milliseconds
    default: 0,
  },
  error: {
    type: String,
    default: null,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
    expires: 60 * 60 * 24 * 30, // Auto-delete logs older than 30 days
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
});

module.exports = mongoose.model("ServiceHealthLog", serviceHealthLogSchema);
