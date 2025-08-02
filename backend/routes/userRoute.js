const express = require("express");
const router = express.Router();
const User = require("../models/User");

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

// Update a user
router.put("/update-user/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("subscription");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error updating user",
      error: error.message,
    });
  }
});

// Delete a user
router.delete("/delete-user/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting user",
      error: error.message,
    });
  }
});



module.exports = router;
