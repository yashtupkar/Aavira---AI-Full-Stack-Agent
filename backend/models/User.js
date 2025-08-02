const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  googleId: { type: String, unique: true, sparse: true },
  name: { type: String },
  username: { type: String },
  phone: { type: String },
  bio: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  avatar: { type: String },
  createdAt: { type: Date, default: Date.now },
  projects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
  chats: [{ type: mongoose.Schema.Types.ObjectId, ref: "Chat" }],
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subscription",
  },
  firstLogin: {
    type: Boolean,
    default: true,
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  verifyOtp: {
    type: String,
    default: "",
  },
  verifyOtpExpireAt: {
    type: Number,
    default: 0,
  },
  isAccountVerified: {
    type: Boolean,
    default: false,
  },
  resetPassOtp: {
    type: String,
    default: "",
  },
  resetPassOtpExpireAt: {
    type: Number,
    default: 0,
  },
  createdTasks: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },
  ],
  assignedTasks: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },
  ],

});

const User = mongoose.model("User", UserSchema);
module.exports = User;
