import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Search,
  Filter,
  Pause,
  Play,
  Copy,
  X,
  Info,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Terminal,
  Activity,
  Eye,
  List
} from "lucide-react";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";
import { toast } from "react-hot-toast";

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]); // Store all logs for filtering
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [dateFilter, setDateFilter] = useState("today"); // New state for date filtering
  const containerRef = useRef(null);
  const apiURL = import.meta.env.VITE_BASE_URL;

  async function fetchLogs() {
    try {
      const response = await axios.get(`${apiURL}/api/activities/logs`);
      const logsData = Array.isArray(response.data) ? response.data : [];
      setAllLogs(logsData);
      setLogs(logsData);
      setError(null);
    } catch (err) {
      if (!axios.isCancel(err)) {
        setError(err.message);
      }
    }
  }

  useEffect(() => {
    let intervalId;

    // Initial fetch
    fetchLogs();

    // Setup polling interval if not paused
    if (!isPaused) {
      intervalId = setInterval(fetchLogs, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [filter, statusFilter, isPaused]);

  // Apply date filtering when dateFilter changes
  useEffect(() => {
    if (dateFilter === "all") {
      setLogs(allLogs);
      return;
    }

    const now = new Date();
    let startDate;

    switch (dateFilter) {
      case "today":
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        break;
      case "thisWeek":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
        startDate.setHours(0, 0, 0, 0);
        break;
      case "thisMonth":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "last2Months":
        startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
        break;
      default:
        startDate = null;
    }

    if (startDate) {
      const filtered = allLogs.filter((log) => {
        const logDate = new Date(log.timestamp || log.createdAt);
        return logDate >= startDate;
      });
      setLogs(filtered);
    }
  }, [dateFilter, allLogs]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  function formatTime(ts) {
    if (!ts) return "-";
    try {
      const d = new Date(ts);
      return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
    } catch {
      return ts;
    }
  }

  function copyLogJson(log) {
    const payload = JSON.stringify(log, null, 2);
    navigator.clipboard.writeText(payload);
    toast.success("Log JSON copied to clipboard");
  }

  const filteredLogs = logs
    .filter((log) => {
      const matchesSearch =
        filter === "" ||
        (log.username &&
          log.username.toLowerCase().includes(filter.toLowerCase())) ||
        (log.userId &&
          log.userId.toLowerCase().includes(filter.toLowerCase())) ||
        (log.activity &&
          log.activity.toLowerCase().includes(filter.toLowerCase())) ||
        (log.logId && log.logId.toLowerCase().includes(filter.toLowerCase())) ||
        (log._id && log._id.toLowerCase().includes(filter.toLowerCase()));

      const matchesStatus =
        statusFilter === "" ||
        (log.status && log.status.toLowerCase() === statusFilter.toLowerCase());

      return matchesSearch && matchesStatus;
    })
  
  const getStatusIcon = (status) => {
    switch ((status || "").toLowerCase()) {
      case "success": return <CheckCircle size={14} className="text-green-500" />;
      case "error":
      case "failed": return <XCircle size={14} className="text-red-500" />;
      case "warning": return <AlertTriangle size={14} className="text-yellow-500" />;
      default: return <Info size={14} className="text-blue-500" />;
    }
  };

  return (
    <AdminPageLayout
      title="Activity Live Logs"
      subtitle="Monitor system activities and logs in real-time."
      actions={
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg px-3 py-2 shadow-sm">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Auto-scroll</span>
            </label>
          </div>
          <button
            onClick={() => setIsPaused((p) => !p)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors shadow-sm text-sm font-medium ${
              isPaused
                ? "bg-yellow-600 hover:bg-yellow-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
            <span>{isPaused ? "Resume" : "Pause"}</span>
          </button>
        </div>
      }
    >
      {/* Stats Bar */}
      <div className="flex items-center flex-wrap gap-4 mb-6">
        <StatCard
          title="Total Logs"
          value={filteredLogs.length}
          icon={<List size={20} />}
          iconClassName="text-gray-600 bg-gray-50 dark:bg-gray-500/10 dark:text-gray-400"
        />
        <StatCard
          title="Success"
          value={
            filteredLogs.filter(
              (log) => log.status?.toLowerCase() === "success"
            ).length
          }
          icon={<CheckCircle size={20} />}
          iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
        />
        <StatCard
          title="Errors"
          value={
            filteredLogs.filter((log) =>
              ["error", "failed"].includes(log.status?.toLowerCase())
            ).length
          }
          icon={<XCircle size={20} />}
          iconClassName="text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400"
        />
        <StatCard
          title="Warnings"
          value={
            filteredLogs.filter(
              (log) => log.status?.toLowerCase() === "warning"
            ).length
          }
          icon={<AlertTriangle size={20} />}
          iconClassName="text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10 dark:text-yellow-400"
        />
        <StatCard
          title="Info"
          value={
            filteredLogs.filter(
              (log) => !log.status || log.status?.toLowerCase() === "info"
            ).length
          }
          icon={<Info size={20} />}
          iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
        />
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-6 mb-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Filters
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Search
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                placeholder="Search by user, activity, id..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Status
            </label>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none"
              >
                <option value="">All Status</option>
                <option value="success">Success</option>
                <option value="failed">Failed</option>
                <option value="error">Error</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                <svg
                  className="fill-current h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Date Range
            </label>
            <div className="relative">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="thisWeek">This Week</option>
                <option value="thisMonth">This Month</option>
                <option value="last2Months">Last 2 Months</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                <svg
                  className="fill-current h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Console area */}
      <div className="bg-zinc-900 rounded-xl border border-gray-800 shadow-inner overflow-hidden flex flex-col h-[600px]">
        <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono">
            <Terminal size={14} />
            <span>Console Output</span>
          </div>
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
          </div>
        </div>
        <div
          className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-sm"
          ref={containerRef}
        >
          {error && (
            <div className="p-3 rounded bg-red-900/20 border border-red-800 text-red-400 flex items-center gap-2">
              <AlertTriangle size={16} />
              Error fetching logs: {error}
            </div>
          )}

          {filteredLogs.length === 0 && !error ? (
            <div className="text-center py-10 text-zinc-600">
              <Terminal size={32} className="mx-auto mb-3 opacity-50" />
              No logs found matching your criteria
            </div>
          ) : null}

          {filteredLogs.map((log) => {
            let statusColor = "text-blue-400";
            let bgHover = "hover:bg-zinc-800/50";

            switch ((log.status || "").toLowerCase()) {
              case "success":
                statusColor = "text-green-400";
                break;
              case "error":
              case "failed":
                statusColor = "text-red-400";
                break;
              case "warning":
                statusColor = "text-yellow-400";
                break;
              case "enterprise":
                statusColor = "text-purple-400";
                break;
              case "contact":
                statusColor = "text-teal-400";
                break;
              default:
                statusColor = "text-blue-400";
            }

            return (
              <div
                key={log.logId || log._id}
                className={`group flex items-start gap-3 p-2 rounded transition-colors ${bgHover} cursor-pointer`}
                onClick={() => setSelectedLog(log)}
              >
                <div className="mt-0.5 opacity-70">
                  {getStatusIcon(log.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-zinc-500 text-xs">
                      {formatTime(log.timestamp || log.createdAt)}
                    </span>
                    <span className={`text-xs font-bold ${statusColor}`}>
                      {(log.status || "INFO").toUpperCase()}
                    </span>
                    <span className="text-zinc-300 font-medium truncate">
                      {log.activity}
                    </span>
                  </div>
                  <div className="text-zinc-400 text-xs truncate">
                    <span className="text-zinc-500">User:</span>{" "}
                    {log.username || log.userId || "Unknown"}
                    <span className="mx-2 text-zinc-700">|</span>
                    <span className="text-zinc-500">ID:</span>{" "}
                    {log.logId || log._id}
                  </div>
                  {log.description && (
                    <div className="text-zinc-300 mt-1 break-words">
                      {log.description}
                    </div>
                  )}
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      copyLogJson(log);
                    }}
                    className="p-1.5 hover:bg-zinc-700 rounded text-zinc-400 hover:text-white"
                    title="Copy JSON"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLog(log);
                    }}
                    className="p-1.5 hover:bg-zinc-700 rounded text-zinc-400 hover:text-white"
                    title="View Details"
                  >
                    <Eye size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
        <div>
          <span className="hidden md:inline">
            Tip: Click any log to view details.{" "}
          </span>
          The UI polls every second.
        </div>
        <div>
          Showing {filteredLogs.length} of {logs.length} logs
        </div>
      </div>

      {/* Modal for selected log */}
      {selectedLog && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-4xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                {getStatusIcon(selectedLog.status)}
                Log Details
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyLogJson(selectedLog)}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700 text-sm flex items-center gap-2 text-gray-700 dark:text-gray-300 transition-colors"
                >
                  <Copy size={14} />
                  Copy JSON
                </button>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-0">
              <pre
                className="p-6 bg-zinc-950 text-zinc-300 overflow-auto font-mono text-sm"
                style={{ maxHeight: "70vh" }}
              >
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
}