// models/Session.js
const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    conversationHistory: { type: Array, default: [] },
    flowState: {
      stage: { type: String, enum:["welcome", "analyzing", "gathering", "generating", "enhancing", "error"], default: "welcome" },
      projectType: { type: String, default: null },
      userPrompt: { type: String, default: "" },
        collectedInfo: { type: Object, default: {} },
        autoProgress: { type: Boolean, default: true },
        questionCount: { type: Number, default: 0 },
    
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", SessionSchema);
