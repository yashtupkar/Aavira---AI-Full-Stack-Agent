const express = require("express");
const router = express.Router();
const Task = require("../models/TaskSchema");
const User = require("../models/User");
const mongoose = require("mongoose")

// Create a new task
router.post("/new-task", async (req, res) => {
  const session = await mongoose.startSession();
  try {
    await session.startTransaction();

    const {
      userId,
      title,
      description,
      assignedTo = [],
      dueDate,
      ...rest
    } = req.body;

    // Validate required fields
    if (!userId || !title) {
      return res.status(400).json({ error: "User ID and title are required" });
    }

    // Create new task
    const task = new Task({
      title: title.trim(),
      description: description?.trim(),
      assignedTo,
      createdBy: userId,
      dueDate: dueDate ? new Date(dueDate) : null,
      ...rest,
    });

    const savedTask = await task.save({ session });

    // Update user relationships
    await User.findByIdAndUpdate(
      userId,
      { $push: { createdTasks: savedTask._id } },
      { session }
    );

    if (assignedTo.length > 0) {
      await User.updateMany(
        { _id: { $in: assignedTo } },
        { $push: { assignedTasks: savedTask._id } },
        { session }
      );
    }

    await session.commitTransaction();

    const populatedTask = await Task.findById(savedTask._id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    res.status(201).json(populatedTask);
  } catch (err) {
    await session.abortTransaction();
    console.error("Error creating task:", err);
    res.status(500).json({
      error: "Failed to create task",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  } finally {
    session.endSession();
  }
});
// Get all tasks (with filtering)
router.get("/fetch-all-tasks", async (req, res) => {
  try {
    const { status, assignedTo } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email avatar");
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single task
router.get("/fetch-task/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email avatar")
      .populate("subTasks")
      .populate("comments")
      .populate("tags")
      .populate("attachements")
      .populate("createdBy", "name email avatar");

    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task
router.patch("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task progress
router.patch("/:id/progress", async (req, res) => {
  try {
    const { progress } = req.body;
    if (progress < 0 || progress > 100) {
      return res.status(400).json({ error: "Progress must be 0-100" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });

    task.progress = progress;
    if (progress === 100) task.status = "completed";
    await task.save();

    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
