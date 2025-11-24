const mongoose = require("mongoose");

const ProjectInviteSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  email: { type: String, required: true },
  role: { type: String, enum: ["viewer", "editor"], default: "viewer" },
  tokenHash: { type: String, required: true },
  status: { type: String, enum: ["pending", "accepted", "revoked", "expired"], default: "pending" },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

ProjectInviteSchema.index({ tokenHash: 1 }, { unique: true });

module.exports = mongoose.model("ProjectInvite", ProjectInviteSchema);