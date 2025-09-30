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
        },
      ],
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  metadata: {
    status: {
      type: String,
      enum: ["starting","pending", "generating", "complete", "error"],
      default: "starting",
      index: true,
    },
    aiSuccess: {
      type: Boolean,
      default: null,
    },
    aiError: {
      message: String,
      code: String,
      timestamp: Date,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    duration: {
      type: Number, // milliseconds
      default: null,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;
