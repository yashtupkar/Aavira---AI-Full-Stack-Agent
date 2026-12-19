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
  Activity,
  ArrowUp,
  ArrowDown
} from "lucide-react";

const UserActivityLog = ({ logs }) => {
  const getActionIcon = (action) => {
    switch (action?.toLowerCase()) {
      case "login":
        return <Check className="text-emerald-500" size={16} />;
      case "logout":
        return <X className="text-gray-500" size={16} />;
      case "failed_login":
        return <AlertTriangle className="text-amber-500" size={16} />;
      case "password_change":
        return <Lock className="text-blue-500" size={16} />;
      case "account_lock":
        return <Lock className="text-red-500" size={16} />;
      case "account_unlock":
        return <Unlock className="text-emerald-500" size={16} />;
      case "plan_upgrade":
        return <ArrowUp className="text-violet-500" size={16} />;
      case "plan_downgrade":
        return <ArrowDown className="text-orange-500" size={16} />;
      default:
        return <Activity className="text-gray-500" size={16} />;
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {logs.map((log, logIdx) => (
          <li key={log._id || logIdx}>
            <div className="relative pb-8">
              {logIdx !== logs.length - 1 ? (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-100 dark:bg-zinc-800"
                  aria-hidden="true"
                />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-zinc-900 ${
                      log.action === "login"
                        ? "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20"
                        : log.action === "failed_login"
                        ? "bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20"
                        : log.action === "logout"
                        ? "bg-gray-50 dark:bg-gray-500/10 border border-gray-100 dark:border-gray-500/20"
                        : "bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20"
                    }`}
                  >
                    {getActionIcon(log.action)}
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                  <div>
                    <p className="text-sm text-gray-900 dark:text-gray-100">
                      <span className="font-medium capitalize">{log.action?.replace(/_/g, ' ')}</span>
                      {log.description && <span className="text-gray-500 dark:text-gray-400"> - {log.description}</span>}
                    </p>
                    {log.metadata && (
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-zinc-800/50 p-2 rounded-lg border border-gray-100 dark:border-zinc-800 inline-block">
                        {Object.entries(log.metadata).map(([key, value]) => (
                          <div key={key} className="flex gap-1">
                            <span className="font-medium text-gray-700 dark:text-gray-300">{key}:</span>
                            <span>{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right text-xs whitespace-nowrap text-gray-400 dark:text-gray-500 flex items-center gap-1">
                    <Clock size={12} />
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
          <div className="text-center py-8 text-gray-500 dark:text-gray-400 flex flex-col items-center gap-2">
            <Activity className="text-gray-300 dark:text-zinc-700" size={32} />
            <p>No activity logs found</p>
          </div>
        )}
      </ul>
    </div>
  );
};

export default UserActivityLog;
