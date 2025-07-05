const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User.js");
const Chat = require("../models/ChatSchema.js");
const Project = require("../models/ProjectSchema.js");
const authMiddleware = require("../middleWares/authMiddleware.js");
const transporter  = require("../config/nodemailer.js");
const { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE, ADMIN_VERIFY_TEMPLATE } = require("../config/emailTampletes.js");
const Subscription = require("../models/Subscription.js");

require("../services/pasport.js")

const router = express.Router();

router.post("/google-login", async (req, res) => {
  const { sub, name, email, picture } = req.body;

  try {
    let user = await User.findOne({ email }).populate('subscription');

    if (!user) {
      // Create new user
      user = new User({
        googleId: sub,
        name,
        email,
        avatar: picture,
     
      });

      await user.save();

      // Create subscription for new user
      const subscription = new Subscription({
        userId: user._id,
        plan: "free",
        tokensAllocated: 10000,
        tokensUsed: 0,
        subscribedAt: new Date(),
        status: "active",
      });

      await subscription.save();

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

      // If no subscription exists, create free one
      if (!user.subscription) {
        const subscription = new Subscription({
          userId: user._id,
          plan: "free",
          tokensAllocated: 1000,
          tokensUsed: 0,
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
      expiresIn: "1h",
    });

    res.status(200).json({
      message: "Login successful",
      user,
      token,
    });
  } catch (error) {
    console.error("Google login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});



//Sign Up
router.post("/sign-up", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (!existingUser.password && existingUser.googleId) {
        return res.status(403).json({
          message: "Email is registered via Google. Please use Google Sign-In.",
        });
      }
      return res.status(400).json({ error: "Email already exists." });
    }

    // Create new user with hashed password
    const hashedPassword = await bcrypt.hash(password, 10);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const newUser = new User({
      email,
      password: hashedPassword,
      verifyOtp: otp,
      verifyOtpExpireAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    });

    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Email options
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: newUser.email,
      subject: "Account Verification OTP",
      html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace(
        "{{email}}",
        newUser.email
      ),
    };

    await transporter.sendMail(mailOptions);

   


    res.status(201).json({
      message: "User registered successfully. OTP sent to email.",
      token,
      user: newUser,
      isNewUser:true
    });
  } catch (error) {
    console.error("Sign-up error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

//Send Verification OTP
router.post('/send-verification-otp', async (req, res) => {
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

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Account Verification OTP",
      // text: `Your OTP is ${otp}. Verify your account using the OTP.`,
      html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace(
        "{{email}}",
        user.email
      ),
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: "Verification OTP Sent on Email." });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

//Verify Account
router.post('/verify-account', async (req, res) => {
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
router.post('/send-reset-pass-otp', async (req, res) => {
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

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Password Reset OTP",
      text: ` Your OTP for resetting you password is  ${otp}. Use this OTP to proceed with resseting your password.`,
      html: PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace(
        "{{email}}",
        user.email
      ),
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: "Reset OTP Sent to your Email." });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
});

// Reset User Password
router.post('/reset-password',async (req, res) => {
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

// Local sign-in
router.post("/sign-in", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });

     if (!user.subscription) {
       const subscription = new Subscription({
         userId: user._id,
         plan: "free",
         tokensAllocated: 1000,
         tokensUsed: 0,
         subscribedAt: new Date(),
         status: "active",
       });

       await subscription.save();

       user.subscription = subscription._id;
       await user.save();
     }

   

      res.json({
        message: "Login successful",
        token,
        userId: user.id,
        firstLogin: user.firstLogin,
        user: {
          _id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          phone: user.phone,
        
          bio: user.bio,
          username:user.username,
        },
      });
  } catch (error) {
    console.error("Error during sign-in:", error);
    res.status(500).json({ error: "Error! Please try again." });
  }
});

router.post("/logout", (req, res) => {
  return res.status(200).json({ message: "Logged out successfully" });
});

//Admin Login
router.post("/admin-signin", async (req, res) => {
  try {
    const { email } = req.body;
    
    // Check if admin exists
    const admin = await User.findOne({ 
      email, 
    });
    if (!admin || admin.role !== "admin") {
      return res.status(404).json({ 
        success: false,
        error: "Unauthorized access" 
      });
    }
    
  
    // Generate and save OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
    
    admin.verifyOtp = otp;
    admin.verifyOtpExpireAt = otpExpiry;
    await admin.save();

    // Send OTP via Email
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: admin.email,
      subject: "Admin Login Verification OTP",
      html: ADMIN_VERIFY_TEMPLATE
        .replace("{{otp}}", otp)
        .replace("{{email}}", admin.email)
        .replace("{{expiry}}", "10 minutes")
    };

    await transporter.sendMail(mailOptions);
    
    res.json({
      success: true,
      message: "OTP sent to admin email",
    });
  } catch (error) {
    console.error("Admin OTP error:", error);
    res.status(500).json({ 
      success: false,
      error: "OTP generation failed" 
    });
  }
});

// Admin OTP Verification
router.post("/admin-verification", async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    const admin = await User.findOne({ 
      email, 
      role: "admin" 
    });
    
    if (!admin) {
      return res.status(404).json({ 
        success: false,
        error: "Admin not found" 
      });
    }

    // OTP Validation
    if (!admin.verifyOtp || 
        admin.verifyOtp !== otp ||
        new Date() > admin.verifyOtpExpireAt) {
      return res.status(401).json({ 
        success: false,
        error: "Invalid/expired OTP" 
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
        role: admin.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Set secure cookie
    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 8 * 60 * 60 * 1000 // 8 hours
    });

    res.json({
      success: true,
      message: "Admin login successful",
      user: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      },
      redirect: "/admin/dashboard"
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({ 
      success: false,
      error: "Login failed" 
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

    const user = await User.findById(id).populate('subscription');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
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

    res.json({ user }); // Wrap user in an object to match frontend
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


router.get("/user/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(id).populate('subscription').populate("projects");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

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

    res.status(200).json(updatedUser);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating user", error: error.message });
  }
});



module.exports = router;
