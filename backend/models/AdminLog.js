const mongoose = require("mongoose");

const AdminLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: [
      "VIEW_DASHBOARD",
      "EXPORT_DATA",
      "PROCESS_REFUND",
      "DENY_REFUND",
      "UPDATE_USER",
      "DELETE_USER",
      "OTHER"
    ],
  },
  details: {
    type: String,
    required: true,
  },
  targetId: {
    type: String, // Can be ID of order, user, etc.
  },
  ip: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("AdminLog", AdminLogSchema);
