const mongoose = require("mongoose");
const { Schema } = mongoose;

const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true },
    assignedTo: [{ type: Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    dueDate: Date,
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    subTasks: [{
      title: {type: String, required: true},
      completed: {
        type: Boolean,
        default: false,
      },}],
    tags: [String],
    attachements: [{
      type: String,
    }],
    comments: [{
      user: { type: Schema.Types.ObjectId, ref: "User" },
      text: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    }],
    activityLogs: [{
      user: { type: Schema.Types.ObjectId, ref: "User" },
      action: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    }],
    lastUpdatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    completedAt: Date,
  },
  { timestamps: true }
);

// Add an index for frequently queried fields
taskSchema.index({ assignedTo: 1, status: 1 });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
