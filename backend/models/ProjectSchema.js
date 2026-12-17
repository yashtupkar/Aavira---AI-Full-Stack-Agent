const mongoose = require("mongoose");

const FileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  code: { type: String, required: true },
});

const SupabaseConfigSchema = new mongoose.Schema({
  url: { type: String, default: "" },
  anonKey: { type: String, default: "" },
  configured: { type: Boolean, default: false },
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
  templateType: { 
    type: String, 
    enum: ['frontend', 'fullstack'], 
    default: 'frontend' 
  },
  supabaseConfig: { 
    type: SupabaseConfigSchema, 
    default: () => ({}) 
  },
  // New: project visibility and collaborators
  visibility: {
    type: String,
    enum: ['private', 'public'],
    default: 'private',
  },
  collaborators: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      role: { type: String, enum: ['viewer', 'editor'], default: 'viewer' },
      addedAt: { type: Date, default: Date.now },
    },
  ],
  publishedUrl: { type: String, default: "" },
  deploymentStatus: {
    type: String,
    enum: ['not_deployed', 'deploying', 'deployed', 'failed'],
    default: 'not_deployed'
  },
  deploymentMetadata: {
    netlifySiteId: { type: String, default: "" },
    netlifyUrl: { type: String, default: "" },
    customSubdomain: { type: String, default: "" },
    deployedAt: { type: Date },
    lastUpdated: { type: Date }
  },
  currentVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
});

// Add index on publishedUrl for faster lookups
ProjectSchema.index({ publishedUrl: 1 });

const Project = mongoose.model("Project", ProjectSchema);
module.exports = Project;
