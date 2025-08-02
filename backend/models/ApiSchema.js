const mongoose = require("mongoose");

const ApiSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  usage: {
    type: Number,
    default: 0,
  },
  lastUpdated: {
    type: Date,
  },
  apiKey: {
    type: String,
    required: true,
  },
  rateLimit: {
    type: Number,
    default: 1000,
  },
  environment: {
    type: String,
    enum: ["development", "staging", "production"],
    default: "development",
  },
});

module.exports = mongoose.model("Api", ApiSchema);
