import React from "react";
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiXCircle,
  FiClock,
  FiActivity,
} from "react-icons/fi";

const ServiceStatusCard = ({ service }) => {
  const { serviceName, status, responseTime, error, timestamp } = service;

  const getStatusConfig = (status) => {
    switch (status) {
      case "operational":
        return {
          color: "text-green-500",
          bgColor: "bg-green-500/10",
          borderColor: "border-green-500/20",
          icon: FiCheckCircle,
          label: "Operational",
        };
      case "degraded":
        return {
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/20",
          icon: FiAlertTriangle,
          label: "Degraded",
        };
      case "down":
        return {
          color: "text-red-500",
          bgColor: "bg-red-500/10",
          borderColor: "border-red-500/20",
          icon: FiXCircle,
          label: "Down",
        };
      case "maintenance":
        return {
          color: "text-blue-500",
          bgColor: "bg-blue-500/10",
          borderColor: "border-blue-500/20",
          icon: FiClock,
          label: "Maintenance",
        };
      default:
        return {
          color: "text-gray-500",
          bgColor: "bg-gray-500/10",
          borderColor: "border-gray-500/20",
          icon: FiActivity,
          label: "Unknown",
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div
      className={`p-6 rounded-xl border ${config.borderColor} ${config.bgColor} backdrop-blur-sm transition-all duration-300`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {serviceName}
          </h3>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.color} border ${config.borderColor}`}
          >
            <Icon size={12} />
            {config.label}
          </span>
        </div>
        <div className={`p-3 rounded-full ${config.bgColor} ${config.color}`}>
          <Icon size={24} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">
            Response Time
          </span>
          <span className="font-medium text-gray-900 dark:text-gray-200">
            {responseTime}ms
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">Last Checked</span>
          <span className="font-medium text-gray-900 dark:text-gray-200">
            {timestamp ? new Date(timestamp).toLocaleTimeString() : "Never"}
          </span>
        </div>

        {error && (
          <div className="mt-3 p-2 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 break-words">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceStatusCard;
