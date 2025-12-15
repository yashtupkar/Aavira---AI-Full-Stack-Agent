const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const Subscription = require("../models/Subscription");
const { sendEmail } = require("../config/emailSender");
const { NEW_USER_WELCOME_TEMPLATE } = require("../config/emailTampletes");
const bcrypt = require("bcryptjs");
const TokenUsageLog = require("../models/TokenUsageLog");
const AdminLog = require("../models/AdminLog");
const verifyToken = require("../middleWares/authMiddleware");

//Create New User (Admin only)
router.post("/create-user", async (req, res) => {
  try {
    const { name, username, email, password, role, isAccountVerified } =
      req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          existingUser.email === email.toLowerCase()
            ? "User with this email already exists"
            : "Username already taken",
      });
    }

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required fields",
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = new User({
      name: name.trim(),
      username: username?.trim() || undefined,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: role || "user",
      isAccountVerified: isAccountVerified || false,
      firstLogin: true,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        name
      )}&background=random`,
    });

    await newUser.save();

    // Create subscription for the new user
    const subscription = new Subscription({
      userId: newUser._id,
      plan: "free",
      tokensAllocated: 500000,
      tokensUsed: 0,
      remainingTokens: 500000,
      subscribedAt: new Date(),
      status: "active",
    });

    await subscription.save();

    // Update user with subscription reference
    newUser.subscription = subscription._id;
    await newUser.save();

    await sendEmail(
      email,
      "Welcome to Our Platform - Account Created Successfully",
      NEW_USER_WELCOME_TEMPLATE.replace("{{userName}}", name)
        .replace(`{{userEmail}}`, email)
        .replace("{{passWord}}", password)
        .replace("{{accountType}}", role || "user")
        .replace(
          "{{verificationStatus}}",
          isAccountVerified ? "Verified" : "Not Verified"
        )
    );

    // Populate the user to get subscription data
    const populatedUser = await User.findById(newUser._id).populate(
      "subscription"
    );

    // Remove sensitive data before sending response
    const userResponse = populatedUser.toObject();
    delete userResponse.password;
    delete userResponse.verifyOtp;
    delete userResponse.verifyOtpExpireAt;
    delete userResponse.resetPassOtp;
    delete userResponse.resetPassOtpExpireAt;
    delete userResponse.createdTasks;
    delete userResponse.assignedTasks;

    // Send welcome email

    // Log admin action
    try {
      if (req.user && (req.user.role === 'admin' || role === 'admin')) { // Assuming req.user is populated by middleware
          await AdminLog.create({
              adminId: req.user.id || req.user._id, // Ensure this exists from middleware
              action: "CREATE_USER",
              details: `Created new user: ${email}`,
              targetId: newUser._id,
              ip: req.ip
          });
      }
    } catch (logErr) {
        // console.error("Logging failed", logErr);
    }


    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating user",
      error: error.message,
    });
  }
});

router.get("/fetch-all-users", async (req, res) => {
  try {
    const allUsers = await User.find({}).populate("subscription");
    
    // Sanitize all users
    const safeUsers = allUsers.map(user => {
      const safeUser = user.toObject();
      delete safeUser.password;
      delete safeUser.verifyOtp;
      delete safeUser.verifyOtpExpireAt;
      delete safeUser.resetPassOtp;
      delete safeUser.resetPassOtpExpireAt;
      delete safeUser.githubAccessToken;
      return safeUser;
    });

    res.json({
      success: true,
      message: "All users fetched successfully",
      data: safeUsers,
    });
  } catch (error) {
    res.json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    });
  }
});

// Get User Usage History
router.get("/user/usage-history", async (req, res) => {
  try {
    const { userId, page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const skip = (Number(page) - 1) * Number(limit);

    const logs = await TokenUsageLog.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const totalLogs = await TokenUsageLog.countDocuments({ userId });
    const pages = Math.ceil(totalLogs / Number(limit));

    res.status(200).json({
      success: true,
      logs,
      pages,
      totalLogs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch usage history",
    });
  }
});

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

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.githubAccessToken;

    res.json({
      success: true,
      message: "User fetched successfully",
      data: safeUser,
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

    // Log admin action
    try {
        if (req.user && req.user.role === 'admin') {
           await AdminLog.create({
              adminId: req.user.id || req.user._id,
              action: "UPDATE_USER",
              details: `Updated user: ${updatedUser.email}`,
              targetId: updatedUser._id,
              ip: req.ip
          });
        }
    } catch (logErr) {
       // Silent failure for logging
    }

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
    await Project.deleteMany({ userId: id });
    await Subscription.deleteMany({ userId: id });

    // Log admin action
    try {
        if (req.user && req.user.role === 'admin') {
            await AdminLog.create({
                adminId: req.user.id || req.user._id,
                action: "DELETE_USER",
                details: `Deleted user: ${user.email}`,
                targetId: id,
                ip: req.ip
            });
        }
    } catch (logErr) {
        // Silent failure for logging
    }

    res.status(200).json({ message: "User and associated data deleted" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting user", error: error.message });
  }
});




module.exports = router;
