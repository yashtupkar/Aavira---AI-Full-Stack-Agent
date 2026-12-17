const mongoose = require("mongoose");

const VersionFileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    code: { type: String, required: true },
  },
  { _id: false }
);

const ProjectVersionSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
    index: true,
  },
  sessionId: {
    type: String,
    required: true,
    index: true,
  },
  versionNumber: {
    type: Number,
    required: true,
  },
  label: {
    type: String,
    default: "Project snapshot",
  },
  source: {
    type: String,
    enum: ["ai_generate", "ai_edit", "manual_save", "checkpoint", "rollback"],
    default: "manual_save",
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  files: [VersionFileSchema],
  templateType: {
    type: String,
    enum: ["frontend", "fullstack"],
    default: "frontend",
  },
  projectTitle: {
    type: String,
    default: "",
  },
  fileStats: {
    totalFiles: { type: Number, default: 0 },
    added: { type: Number, default: 0 },
    modified: { type: Number, default: 0 },
    deleted: { type: Number, default: 0 },
  },
  restoredFromVersion: {
    type: Number,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

ProjectVersionSchema.index({ sessionId: 1, versionNumber: 1 }, { unique: true });
ProjectVersionSchema.index({ sessionId: 1, createdAt: -1 });

const ProjectVersion = mongoose.model("ProjectVersion", ProjectVersionSchema);
module.exports = ProjectVersion;
