import React, { useState, useEffect } from "react";


const NotificationBell = () => {

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // In a real app, you would fetch notifications from your API
    // fetch('/api/notifications')
    //   .then(res => res.json())
    //   .then(data => {
    //     setNotifications(data);
    //     setUnreadCount(data.filter(n => !n.read).length);
    //   });

    // Mock data for demonstration
    const mockNotifications = [
      {
        _id: "1",
        message:
          'Task "Implement user authentication" status updated to in-progress',
        type: "task-updated",
        read: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        task: { _id: "1", title: "Implement user authentication" },
      },
      {
        _id: "2",
        message: 'You have been assigned a new task: "Design database schema"',
        type: "task-assigned",
        read: true,
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        task: { _id: "2", title: "Design database schema" },
      },
    ];

    setNotifications(mockNotifications);
    setUnreadCount(mockNotifications.filter((n) => !n.read).length);
  }, []);

  const markAsRead = async (id) => {
    try {
      // In a real app, you would make an API call
      // await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });

      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => prev - 1);
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      // In a real app, you would make an API call
      // await fetch('/api/notifications/read-all', { method: 'PATCH' });

      setNotifications(notifications.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  return (
    <div className="relative">
      <button className="p-2 relative">
        🔔
        <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
          {unreadCount}
        </span>
      </button>

      <div className="absolute right-0 mt-2 w-72 rounded-md shadow-lg z-50 bg-white dark:bg-gray-800">
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold">Notifications</h3>
        </div>

        <div className="max-h-80 overflow-y-auto">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700">
            <p className="text-sm text-gray-800 dark:text-gray-300">
              Notification message
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationBell;
