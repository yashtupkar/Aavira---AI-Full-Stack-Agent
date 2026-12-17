const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  sessionId: {
    type: String,
    required: true,
    index: true,
  },
  messages: [
    {
      role: {
        type: String,
        enum: ["user", "assistant"],
        required: true,
      },
      content: {
        type: String,
        required: true,
      },
      // Track sender info for collaborator attribution
      senderInfo: {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        name: { type: String },
        email: { type: String },
        avatar: { type: String },
      },
      updates: [
        {
          operation: {
            type: String,
            required: function () {
              return this.role === "assistant"; // Only required for assistant messages
            },
          },
          file: {
            type: String,
            required: function () {
              return this.role === "assistant";
            },
          },
          status: { type: String }, // pending, in-progress, complete
        },
      ],
      title: { type: String },
      explanation: { type: String },
      versionNumber: { type: Number },
      model: { type: String },
      usage: {
        prompt_tokens: { type: Number },
        completion_tokens: { type: Number },
        total_tokens: { type: Number },
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    model: { type: String },
    streaming: { type: Boolean, default: false },
    aiSuccess: { type: Boolean, default: false },
    error: { type: String },
    tokensUsed: { type: Number },
    promptTokens: { type: Number },
    completionTokens: { type: Number },
    stopped: { type: Boolean, default: false },
  },
});

const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;
