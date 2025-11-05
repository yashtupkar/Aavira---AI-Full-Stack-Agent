const mongoose = require("mongoose");

const FileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  code: { type: String, required: true },
});

const ProjectSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  response: { type: String, default: "" },
  updates: [
    {
      operation: {
        type: String,
        required: true,
      },
      file: {
        type: String,
        required: true,
      },
    },
  ],
  projectTitle: { type: String, default: "" },
  explanation: { type: String, default: "" },
  setupInstructions: { type: String, default: "" },
  files: [FileSchema], // Store generated files
  createdAt: { type: Date, default: Date.now },
});

const Project = mongoose.model("Project", ProjectSchema);
module.exports = Project;
