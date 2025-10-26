// const mongoose = require("mongoose");

// const ChatMessageSchema = new mongoose.Schema({
//   sessionId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "ChatSession",
//     required: true,
//   },
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   model: { type: String, required: true },
//   role: { type: String, enum: ["user", "assistant"], required: true },
//   content: { type: String, required: true },
//   usage: {
//     prompt_tokens: Number,
//     completion_tokens: Number,
//     total_tokens: Number,
//   },
//   createdAt: { type: Date, default: Date.now },
// });

//

const mongoose = require("mongoose");

// More flexible ChatMessage Schema
const ChatMessageSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ChatSession",
    required: true,
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  model: { type: String, required: true },
  role: { type: String, enum: ["user", "assistant", "system", "search"], required: true },
  content: { type: String, required: true },
  usage: {
    prompt_tokens: Number,
    completion_tokens: Number,
    total_tokens: Number,
  },
  searchData: {
    sources: [{
      // Mixed type to handle both objects and strings
      type: mongoose.Schema.Types.Mixed,
      default: []
    }],
    images: [{
      type: mongoose.Schema.Types.Mixed,
      default: []
    }],
    videos: [{
      type: mongoose.Schema.Types.Mixed,
      default: []
    }],
    searchDomainFilter: String
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("ChatMessage", ChatMessageSchema);
