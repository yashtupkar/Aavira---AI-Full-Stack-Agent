const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['welcome', 'system', 'invite', 'info', 'alert'],
    default: 'info'
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  // Optional: store related entity IDs or action data
  data: {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project'
    },
    actionUrl: String,
    actionLabel: String,
    meta: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 30 // Optional: auto-delete after 30 days
  }
});

module.exports = mongoose.model('Notification', notificationSchema);
