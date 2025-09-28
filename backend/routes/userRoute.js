const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const Subscription = require("../models/Subscription");

router.get("/fetch-all-users", async (req, res) => {
    try {
        const allUsers = await User.find({}).populate("subscription");
        res.json({
            success: true,
            message: "All users fetched successfully",
            data: allUsers,
        });
    } catch (error) {
        res.json({
            success: false,
            message: "Error fetching users",
            error: error.message,
        });
    }
})

// Get a single user by ID
router.get("/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate("subscription");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    res.json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching user",
      error: error.message,
    });
  }
});




//update user by id
router.put("/update-user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { ...updatedData, firstLogin: false },
      {
        new: true, // return the updated document
        runValidators: true, // ensure schema validations are applied
      }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const safeUser = updatedUser.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.createdTasks;
    delete safeUser.assignedTasks;

    res.status(200).json(safeUser);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating user", error: error.message });
  }
});

//route to delete user permanantly
router.delete("/delete-user/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    await User.findByIdAndDelete(id);
    await Chat.deleteMany({ userId: id });
    await Project.deleteMany({ userId: id });
    await Subscription.deleteMany({ userId: id });
    res.status(200).json({ message: "User and associated data deleted" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting user", error: error.message });
  }
});



module.exports = router;
