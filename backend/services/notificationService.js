const Notification = require('../models/Notification');

/**
 * Create a new notification
 * @param {Object} data - Notification data
 * @param {string} data.recipient - User ID
 * @param {string} data.title - Title
 * @param {string} data.description - Description
 * @param {string} [data.type='info'] - Type (welcome, system, invite, info, alert)
 * @param {Object} [data.data] - Additional data (projectId, actionUrl, etc.)
 */
const createNotification = async ({ recipient, title, description, type = 'info', data = {} }) => {
  try {
    const notification = new Notification({
      recipient,
      title,
      description,
      type,
      data
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    // Don't throw, just log - we don't want to break the main flow if notification fails
    return null;
  }
};

module.exports = {
  createNotification
};
