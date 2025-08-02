import React from "react";
import {
  Clock,
  User,
  Mail,
  Calendar,
  Zap,
  Diamond,
  Crown,
  Check,
  X,
  AlertTriangle,
  Lock,
  Unlock,
} from "lucide-react";

const UserActivityLog = ({ logs }) => {
  const getActionIcon = (action) => {
    switch (action.toLowerCase()) {
      case "login":
        return <Check className="text-green-500" size={16} />;
      case "logout":
        return <X className="text-gray-500" size={16} />;
      case "failed_login":
        return <AlertTriangle className="text-yellow-500" size={16} />;
      case "password_change":
        return <Lock className="text-blue-500" size={16} />;
      case "account_lock":
        return <Lock className="text-red-500" size={16} />;
      case "account_unlock":
        return <Unlock className="text-green-500" size={16} />;
      case "plan_upgrade":
        return <ArrowUp className="text-purple-500" size={16} />;
      case "plan_downgrade":
        return <ArrowDown className="text-orange-500" size={16} />;
      default:
        return <Activity className="text-gray-500" size={16} />;
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {logs.map((log, logIdx) => (
          <li key={log._id}>
            <div className="relative pb-8">
              {logIdx !== logs.length - 1 ? (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-600"
                  aria-hidden="true"
                />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-gray-800 ${
                      log.action === "login"
                        ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                        : log.action === "failed_login"
                        ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200"
                        : log.action === "logout"
                        ? "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                        : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200"
                    }`}
                  >
                    {getActionIcon(log.action)}
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                  <div>
                    <p className="text-sm text-gray-800 dark:text-gray-200">
                      <span className="font-medium">{log.action}</span> -{" "}
                      {log.description}
                    </p>
                    {log.metadata && (
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {Object.entries(log.metadata).map(([key, value]) => (
                          <div key={key}>
                            <span className="font-medium">{key}:</span>{" "}
                            {String(value)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
                    <time dateTime={log.timestamp}>
                      {formatTimestamp(log.timestamp)}
                    </time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
        {logs.length === 0 && (
          <div className="text-center py-6 text-gray-500 dark:text-gray-400">
            No activity logs found
          </div>
        )}
      </ul>
    </div>
  );
};

export default UserActivityLog;
