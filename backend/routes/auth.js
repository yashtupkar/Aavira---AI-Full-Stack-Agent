const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User.js");
const Chat = require("../models/ChatSchema.js");
const Project = require("../models/ProjectSchema.js");
const authMiddleware = require("../middleWares/authMiddleware.js");
const { sendEmail } = require("../config/emailSender.js"); // Import the new email service
const { createNotification } = require("../services/notificationService");
const {
  EMAIL_VERIFY_TEMPLATE,
  PASSWORD_RESET_TEMPLATE,
  ADMIN_VERIFY_TEMPLATE,
} = require("../config/emailTampletes.js");
const Subscription = require("../models/Subscription.js");
const { createLog } = require("../utils/activityLogger.js");

const router = express.Router();

//google login
router.post("/google-login", async (req, res) => {
  const { sub, name, email, picture } = req.body;

  try {
    let user = await User.findOne({ email }).populate("subscription");
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Create new user
      user = new User({
        googleId: sub,
        name,
        email,
        avatar: picture,
        isAccountVerified: true,
      });

      await user.save();

      // ⚠️ SECURITY FIX: Create free subscription with consistent token amount
      // Check if subscription already exists to prevent duplication
      let subscription = await Subscription.findOne({ userId: user._id });

      if (!subscription) {
        subscription = new Subscription({
          userId: user._id,
          plan: "free",
          tokensAllocated: 10000, // Consistent free tier tokens (was 500k)
          tokensUsed: 0,
          remainingTokens: 10000,
          subscribedAt: new Date(),
          status: "active",
        });

        await subscription.save();
      }

      // Link subscription to user
      user.subscription = subscription._id;
      await user.save();
    } else {
      // Existing user — update Google info if not present
      if (!user.googleId) {
        user.googleId = sub;
        user.avatar = user.avatar || picture;
        user.name = user.name || name;
        await user.save();
      }

      // If no subscription exists, create free one (but don't overwrite existing)
      if (!user.subscription) {
        let subscription = await Subscription.findOne({ userId: user._id });

        if (!subscription) {
          subscription = new Subscription({
            userId: user._id,
            plan: "free",
            tokensAllocated: 10000, // Consistent amount
            tokensUsed: 0,
            remainingTokens: 10000,
            subscribedAt: new Date(),
            status: "active",
          });

          await subscription.save();
          user.subscription = subscription._id;
          await user.save();
        }
      }
    }

    // Create JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Send Welcome Notification for New User (Google)
    if (isNewUser) {
       await createNotification({
        recipient: user._id,
        title: "Welcome to Devplex!",
        description: "We're excited to have you on board. Start creating your first project now.",
        type: "welcome"
       });
    }

    // Log success
    await createLog({
      userId: user._id,
      username: user.username || user.name || email,
      activity: "LOGIN",
      description: `${user.username || user.name || email} logged in`,
      status: "success",
    });

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.githubAccessToken;


    res.status(200).json({
      message: "Login successful",
      user: safeUser,
      token,
    });
  } catch (error) {
    // Log failure safely
    await createLog({
      userId: (typeof user !== "undefined" && user?._id) || null,
      username:
        (typeof user !== "undefined" && (user.username || user.name)) || email,
      activity: "LOGIN",
      description: `Login failed for ${email}: ${error.message}`,
      status: "failed",
    });

    res.status(500).json({ message: "Server error" });
  }
});

// GitHub login endpoint - called after OAuth callback
// GitHub login endpoint - called after OAuth callback
router.post("/github-login", async (req, res) => {
  const { userId } = req.body;

  try {
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const user = await User.findById(userId).populate("subscription");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.githubAccessToken) {
      return res.status(400).json({ error: "GitHub account not linked" });
    }

    // Ensure subscription exists
    if (!user.subscription) {
      let subscription = await Subscription.findOne({ userId: user._id });

      if (!subscription) {
        subscription = new Subscription({
          userId: user._id,
          plan: "free",
          tokensAllocated: 10000, // ⚠️ SECURITY FIX: Consistent free tier tokens
          tokensUsed: 0,
          remainingTokens: 10000,
          subscribedAt: new Date(),
          status: "active",
        });

        await subscription.save();
        user.subscription = subscription._id;
        await user.save();
      }
    }

    // Create JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Send Welcome Notification for New User (GitHub)
    if (!user.subscription) {
      await createNotification({
       recipient: user._id,
       title: "Welcome to Devplex!",
       description: "We're excited to have you on board. Start creating your first project now.",
       type: "welcome"
      });
   }

    // Log success
    await createLog({
      userId: user._id,
      username: user.username || user.name || user.email,
      activity: "LOGIN",
      description: `${
        user.username || user.name || user.email
      } logged in via GitHub`,
      status: "success",
    });

    // Remove sensitive data before sending
    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.githubAccessToken;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;

    res.status(200).json({
      message: "Login successful",
      user: safeUser,
      token,
    });
  } catch (error) {
    await createLog({
      userId: userId || null,
      username: userId || "unknown",
      activity: "LOGIN",
      description: `GitHub login failed: ${error.message}`,
      status: "failed",
    });

    res.status(500).json({ message: "Server error" });
  }
});

// Check GitHub authentication status
router.get("/github/status", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      isConnected: !!user.githubAccessToken,
      githubUsername: user.githubUsername || null,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

//local signup
router.post("/sign-up", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // ⚠️ SECURITY FIX: Comprehensive input validation
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required." });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    // Validate password complexity
    if (password.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters long.",
      });
    }

    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        error: "Password must contain at least one uppercase letter.",
      });
    }

    if (!/[a-z]/.test(password)) {
      return res.status(400).json({
        error: "Password must contain at least one lowercase letter.",
      });
    }

    if (!/[0-9]/.test(password)) {
      return res
        .status(400)
        .json({ error: "Password must contain at least one number." });
    }

    if (!/[!@#$%^&*]/.test(password)) {
      return res.status(400).json({
        error:
          "Password must contain at least one special character (!@#$%^&*).",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (!existingUser.password && existingUser.googleId) {
        return res.status(403).json({
          message: "Email is already registered. Try to Login",
        });
      }
      return res.status(400).json({ error: "Email already exists." });
    }

    // Create new user with hashed password
    const hashedPassword = await bcrypt.hash(password, 10);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      verifyOtp: otp,
      verifyOtpExpireAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      isAccountVerified: false, // ⚠️ SECURITY FIX: Require email verification
    });

    await newUser.save();

    // Send Welcome Notification
    await createNotification({
      recipient: newUser._id,
      title: "Welcome to Devplex!",
      description: "We're excited to have you on board. Please verify your email to get started.",
      type: "welcome"
    });

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Send email using Brevo API
    await sendEmail(
      newUser.email,
      "Account Verification OTP",
      EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace(
        "{{email}}",
        newUser.email,
      ),
    );

    // ✅ Log successful signup
    await createLog({
      userId: newUser._id,
      username: newUser.username || newUser.email,
      activity: "SIGNUP",
      description: `New account created for ${newUser.email} (pending email verification)`,
      status: "success",
    });

    const safeUser = newUser.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.createdTasks;
    delete safeUser.assignedTasks;

    res.status(201).json({
      message: "User registered successfully. OTP sent to email.",
      token,
      user: safeUser,
      isNewUser: true,
      note: "Please verify your email with the OTP sent to complete registration.",
    });
  } catch (error) {
    // ✅ Log failed signup attempt (use email from request)
    await createLog({
      userId: null,
      username: email,
      activity: "SIGNUP",
      description: `Failed signup attempt for ${email}: ${error.message}`,
      status: "failed",
    });

    res.status(500).json({ error: "Internal server error." });
  }
});

//Send Verification OTP
router.post("/send-verification-otp", async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (user.isAccountVerified) {
      return res.json({
        success: false,
        message: "Account Already Verified",
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();

    // Send email using Brevo API
    await sendEmail(
      user.email,
      "Account Verification OTP",
      EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace(
        "{{email}}",
        user.email,
      ),
    );

    res.json({ success: true, message: "Verification OTP Sent on Email." });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

//Verify Account
router.post("/verify-account", async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    return res.json({ success: false, message: "Missing Details" });
  }
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "User Not Found!" });
    }
    if (user.verifyOtp === "" || user.verifyOtp !== otp) {
      return res.json({ success: false, message: "Invalid OTP" });
    }
    if (user.verifyOtpExpireAt < Date.now()) {
      return res.json({ success: false, message: "OTP Expired" });
    }
    user.isAccountVerified = true;
    user.verifyOtp = "";
    user.verifyOtpExpireAt = 0;

    await user.save();
    return res.json({ success: true, message: "Email Verified succesfully" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
});

//Send Password Reset OTP
router.post("/send-reset-pass-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.json({ success: false, message: "Email is required" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User Not Found!" });
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));

    user.resetPassOtp = otp;
    user.resetPassOtpExpireAt = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Send email using Brevo API
    await sendEmail(
      user.email,
      "Password Reset OTP",
      PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace(
        "{{email}}",
        user.email,
      ),
    );

    res.json({ success: true, message: "Reset OTP Sent to your Email." });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
});

// Reset User Password
router.post("/reset-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.json({
      success: false,
      message: "Email, OTP and New password required",
    });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: "User not found!",
      });
    }

    if (user.resetPassOtp === "" || user.resetPassOtp !== otp) {
      return res.json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (user.resetPassOtpExpireAt < Date.now()) {
      return res.json({
        success: false,
        message: "OTP Expired",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPassOtp = "";
    user.resetPassOtpExpireAt = 0;

    await user.save();
    return res.json({
      success: true,
      message: "Password has been reset succesfully.",
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
});

//local signin
router.post("/sign-in", async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ explicitly select password
    const user = await User.findOne({ email })
      .select("+password")
      .populate("chats")
      .populate("subscription");

    // ✅ check if user exists & password is valid
    if (
      !user ||
      !user.password ||
      !(await bcrypt.compare(password, user.password))
    ) {
      if (user) {
        await createLog({
          userId: user._id,
          username: user.username || user.email,
          activity: "LOGIN",
          description: `${
            user.username || user.email
          } failed to login (invalid credentials)`,
          status: "failed",
        });
      }
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // ✅ create JWT
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // ✅ set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });

    // ✅ ensure subscription exists
    if (!user.subscription) {
      let subscription = await Subscription.findOne({ userId: user._id });

      if (!subscription) {
        subscription = new Subscription({
          userId: user._id,
          plan: "free",
          tokensAllocated: 10000, // ⚠️ SECURITY FIX: Consistent free tier tokens
          tokensUsed: 0,
          remainingTokens: 10000,
          subscribedAt: new Date(),
          status: "active",
        });

        await subscription.save();
        user.subscription = subscription._id;
        await user.save();
      }
    }

    // ✅ log success
    await createLog({
      userId: user._id,
      username: user.username || user.email,
      activity: "LOGIN",
      description: `${user.username || user.email} logged in successfully`,
      status: "success",
    });

    // Sanitized user object
    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.githubAccessToken;

    // ✅ response
    res.json({
      message: "Login successful",
      token,
      userId: user.id,
      firstLogin: user.firstLogin,
      user: safeUser,
    });
  } catch (error) {
    // ✅ safe log for failed attempts
    if (req.body?.email) {
      const failedUser = await User.findOne({ email: req.body.email });
      if (failedUser) {
        await createLog({
          userId: failedUser._id,
          username: failedUser.username || failedUser.email,
          activity: "LOGIN",
          description: `${
            failedUser.username || failedUser.email
          } login attempt failed due to server error`,
          status: "failed",
        });
      }
    }

    res.status(500).json({ error: "Error! Please try again." });
  }
});

//logout
router.post("/logout", async (req, res) => {
  const { user } = req.body;
  await createLog({
    userId: user._id,
    username: user.username || user.email,
    activity: "LOGOUT",
    description: `${user.username || user.email} logged out`,
    status: "success",
  });
  return res
    .status(200)
    .json({ success: true, message: "Logged out successfully" });
});

//Admin Login
router.post("/admin-signin", async (req, res) => {
  try {
    const { email } = req.body;

    // Check if admin exists
    const admin = await User.findOne({ email });
    if (!admin || admin.role !== "admin") {
      return res.status(404).json({
        success: false,
        error: "Unauthorized access",
      });
    }

    // Generate and save OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    admin.verifyOtp = otp;
    admin.verifyOtpExpireAt = otpExpiry;
    await admin.save();

    // Send OTP via Brevo API
    await sendEmail(
      admin.email,
      "Admin Login Verification OTP",
      ADMIN_VERIFY_TEMPLATE.replace("{{otp}}", otp)
        .replace("{{email}}", admin.email)
        .replace("{{expiry}}", "10 minutes"),
    );

    const safeAdmin = admin.toObject();
    delete safeAdmin.password;
    delete safeAdmin.verifyOtp;
    delete safeAdmin.verifyOtpExpireAt;
    delete safeAdmin.resetPassOtp;
    delete safeAdmin.resetPassOtpExpireAt;
    delete safeAdmin.googleId;
    delete safeAdmin.firstLogin;
    delete safeAdmin.isAccountVerified;
    delete safeAdmin.avatar;
    delete safeAdmin.projects;

    res.json({
      success: true,
      message: "OTP sent to admin email",
      admin: safeAdmin,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "OTP generation failed",
    });
  }
});

// Admin OTP Verification
router.post("/admin-verification", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const admin = await User.findOne({
      email,
      role: "admin",
    });

    if (!admin) {
      return res.status(404).json({
        success: false,
        error: "Admin not found",
      });
    }

    // OTP Validation
    if (
      !admin.verifyOtp ||
      admin.verifyOtp !== otp ||
      new Date() > admin.verifyOtpExpireAt
    ) {
      return res.status(401).json({
        success: false,
        error: "Invalid/expired OTP",
      });
    }

    // Clear OTP after successful login
    admin.verifyOtp = "";
    admin.verifyOtpExpireAt = 0;
    await admin.save();

    // Generate token
    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );

    await createLog({
      userId: admin._id,
      username: admin.username || admin.email,
      activity: "ADMIN_LOGIN",
      description: `Admin ${admin.username || admin.email} logged in`,
      status: "success",
    });

    const safeAdmin = admin.toObject();
    delete safeAdmin.password;
    delete safeAdmin.verifyOtp;
    delete safeAdmin.verifyOtpExpireAt;
    delete safeAdmin.resetPassOtp;
    delete safeAdmin.resetPassOtpExpireAt;
    delete safeAdmin.googleId;
    delete safeAdmin.firstLogin;
    delete safeAdmin.isAccountVerified;
    delete safeAdmin.avatar;
    delete safeAdmin.projects;

    res.json({
      success: true,
      message: "Admin login successful",
      user: safeAdmin,
      token: token,
    });
  } catch (error) {
    await createLog({
      userId: null,
      username: email,
      activity: "ADMIN_LOGIN",
      description: `Failed admin login attempt for ${email}: ${error.message}`,
      status: "failed",
    });
    res.status(500).json({
      success: false,
      error: "Login failed",
    });
  }
});

router.get("/user", async (req, res) => {
  try {
    const id = req.headers["userid"];

    if (!id) {
      return res
        .status(400)
        .json({ message: "User ID is required in headers" });
    }

    const user = await User.findById(id).populate("subscription");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.githubAccessToken;

    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.post("/user", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res
        .status(400)
        .json({ message: "User ID is required in request body" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.githubAccessToken;

    res.json({ user: safeUser }); // Wrap user in an object to match frontend
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

//get user by id
router.get("/user/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Optimize project population - only fetch fields needed for sidebar
    const user = await User.findById(id)
      .populate("subscription")
      .populate({
        path: "projects",
        select: "_id sessionId projectTitle createdAt userId collaborators netlifyUrl publishedUrl", // Include collaborators & deployed URLs
        populate: [
          {
            path: "userId",
            select: "name avatar email", // Populate owner details
          },
          {
            path: "collaborators.userId",
            select: "name avatar email", // Populate collaborator details
          },
        ],
        options: {
          sort: { createdAt: -1 }, // Sort by newest first
          limit: 50, // Limit to 50 most recent projects
        },
      });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.verifyOtp;
    delete safeUser.verifyOtpExpireAt;
    delete safeUser.resetPassOtp;
    delete safeUser.resetPassOtpExpireAt;
    delete safeUser.githubAccessToken;

    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// ⚠️ SECURITY FIX: Refresh Token Endpoint
router.post("/refresh-token", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Issue a new access token
    const newToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      success: true,
      message: "Token refreshed successfully",
      token: newToken,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to refresh token",
      error: error.message,
    });
  }
});

// ⚠️ SECURITY FIX: Logout Endpoint (invalidate session)
router.post("/logout", authMiddleware, async (req, res) => {
  try {
    // In production, add token to blacklist or revoke in database
    // For now, just clear client-side
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });

    // Log logout activity
    await createLog({
      userId: req.user._id || req.user.id,
      username: req.user.email || "unknown",
      activity: "LOGOUT",
      description: `User logged out successfully`,
      status: "success",
    });

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Logout failed",
      error: error.message,
    });
  }
});

module.exports = router;
