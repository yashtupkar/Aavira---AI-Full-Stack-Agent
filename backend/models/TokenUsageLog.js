const mongoose = require("mongoose");

const TokenUsageLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    username: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      default: "",
    },
    model: {
      type: String,
      required: true,
      index: true,
    },
    promptTokens: {
      type: Number,
      required: true,
      default: 0,
    },
    completionTokens: {
      type: Number,
      required: true,
      default: 0,
    },
    totalTokens: {
      type: Number,
      required: true,
      default: 0,
    },
    costUSD: {
      type: Number,
      required: true,
      default: 0,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true,
    },
    sessionId: {
      type: String,
      default: null,
    },
    requestType: {
      type: String,
      enum: [
        "chat",
        "generation",
        "enhancement",
        "iterative_update",
        "web_clone",
        "prompt_enhancement",
        "code_enhancement",
        "error_fix",
        "new_app",
        "targeted_edit",
        "bug_fix",
        "question_only",
        "other",
      ],
      default: "other",
    },
    endpoint: {
      type: String,
      default: "",
    },
    subscriptionPlan: {
      type: String,
      default: "free",
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Compound indexes for efficient queries
TokenUsageLogSchema.index({ createdAt: -1 }); // For date-based queries
TokenUsageLogSchema.index({ userId: 1, createdAt: -1 }); // For user-specific queries
TokenUsageLogSchema.index({ model: 1, createdAt: -1 }); // For model-specific queries
TokenUsageLogSchema.index({ projectId: 1, createdAt: -1 }); // For project-specific queries
TokenUsageLogSchema.index({ requestType: 1, createdAt: -1 }); // For request type queries
TokenUsageLogSchema.index({ createdAt: 1, userId: 1, model: 1 }); // Compound index for common filters

const TokenUsageLog = mongoose.model("TokenUsageLog", TokenUsageLogSchema);

module.exports = TokenUsageLog;
