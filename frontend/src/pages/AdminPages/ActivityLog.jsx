import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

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
  

  return (
    <div className=" flex flex-col  bg-zinc-50 dark:bg-zinc-900 p-4 md:p-6 lg:p-8 text-gray-900 dark:text-zinc-100 transition-colors duration-200">
      {/* Header */}
      <div className="flex  flex-col md:flex-row md:items-center justify-between px-4 py-3 border-b border-gray-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-2 md:space-y-0">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold">Activity Live Logs</h2>
        </div>

        <p className="text-sm text-gray-500 dark:text-zinc-400 md:hidden">
          Polling REST logs every 1s (no sockets)
        </p>

        <div className="flex flex-wrap gap-2 items-center">
          <input
            aria-label="Search logs"
            placeholder="search by user, activity, id..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 text-sm px-3 py-1.5 rounded-md outline-none focus:ring-2 focus:ring-sky-500 w-full md:w-48 border border-gray-300 dark:border-zinc-700"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 text-sm px-2 py-1.5 rounded-md outline-none w-full md:w-32 border border-gray-300 dark:border-zinc-700"
          >
            <option value="">All Status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="error">Error</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>

          {/* Date filter dropdown */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 text-sm px-2 py-1.5 rounded-md outline-none w-full md:w-40 border border-gray-300 dark:border-zinc-700"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="thisWeek">This Week</option>
            <option value="thisMonth">This Month</option>
            <option value="last2Months">Last 2 Months</option>
          </select>

          <button
            onClick={() => setIsPaused((p) => !p)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium ${
              isPaused
                ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>

          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="rounded text-sky-500"
            />{" "}
            Auto-scroll
          </label>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="px-4 py-2 bg-gray-200 dark:bg-zinc-800 border-b border-gray-300 dark:border-zinc-800 flex flex-wrap gap-4 text-xs">
        <div className="text-gray-700 dark:text-zinc-300">
          Total: <span className="font-bold">{filteredLogs.length}</span> logs
        </div>
        <div className="text-green-700 dark:text-green-400">
          Success:{" "}
          <span className="font-bold">
            {
              filteredLogs.filter(
                (log) => log.status?.toLowerCase() === "success"
              ).length
            }
          </span>
        </div>
        <div className="text-red-700 dark:text-red-400">
          Errors:{" "}
          <span className="font-bold">
            {
              filteredLogs.filter((log) =>
                ["error", "failed"].includes(log.status?.toLowerCase())
              ).length
            }
          </span>
        </div>
        <div className="text-yellow-700 dark:text-yellow-400">
          Warnings:{" "}
          <span className="font-bold">
            {
              filteredLogs.filter(
                (log) => log.status?.toLowerCase() === "warning"
              ).length
            }
          </span>
        </div>
        <div className="text-blue-700 dark:text-blue-400">
          Info:{" "}
          <span className="font-bold">
            {
              filteredLogs.filter(
                (log) => !log.status || log.status?.toLowerCase() === "info"
              ).length
            }
          </span>
        </div>
      </div>

      {/* Console area */}
      <div
        className="flex-1 h-[70vh] min-h-[70vh] overflow-y-auto p-4 space-y-3"
        ref={containerRef}
        style={{
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, monospace",
          fontSize: 13,
          maxHeight: "100vh",
        }}
      >
        {error && (
          <div className="p-3 mb-3 rounded-md bg-red-100 dark:bg-red-900/80 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-200 flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            Error fetching logs: {error}
          </div>
        )}

        {filteredLogs.length === 0 && !error ? (
          <div className="text-center py-10 text-gray-500 dark:text-zinc-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 mx-auto mb-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            No logs found matching your criteria
          </div>
        ) : null}

        {filteredLogs.map((log) => {
          // Determine status-based styling
          let statusStyles = "";
          let statusTextStyles = "";

          switch ((log.status || "").toLowerCase()) {
            case "success":
              statusStyles =
                "border-l-4 border-green-500 bg-green-50 dark:bg-green-900/20";
              statusTextStyles = "text-green-700 dark:text-green-400";
              break;

            case "error":
            case "failed":
              statusStyles =
                "border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20";
              statusTextStyles = "text-red-700 dark:text-red-400";
              break;

            case "warning":
              statusStyles =
                "border-l-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20";
              statusTextStyles = "text-yellow-700 dark:text-yellow-400";
              break;

            case "enterprise":
              statusStyles =
                "border-l-4 border-purple-500 bg-purple-50 dark:bg-purple-900/20";
              statusTextStyles = "text-purple-700 dark:text-purple-400";
              break;

            case "contact":
              statusStyles =
                "border-l-4 border-teal-500 bg-teal-50 dark:bg-teal-900/20";
              statusTextStyles = "text-teal-700 dark:text-teal-400";
              break;

            case "info":
            default:
              statusStyles =
                "border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20";
              statusTextStyles = "text-blue-700 dark:text-blue-400";
              break;
          }

          return (
            <div
              key={log.logId || log._id}
              className={`${statusStyles} rounded-sm p-3 hover:opacity-90 transition-opacity cursor-pointer`}
              onClick={() => setSelectedLog(log)}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-gray-600 dark:text-zinc-400 text-xs">
                    {formatTime(log.timestamp || log.createdAt)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusTextStyles} bg-white/80 dark:bg-black/20`}
                  >
                    {(log.status || "info").toUpperCase()}
                  </span>
                  <span className="text-sky-700 dark:text-sky-300 font-medium">
                    {log.activity}
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-300">
                    {log.username || log.userId || "Unknown User"}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    title="View details"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLog(log);
                    }}
                    className="px-2 py-1 text-xs bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-zinc-100 rounded-md hover:bg-gray-300 dark:hover:bg-zinc-600"
                  >
                    Details
                  </button>

                  <button
                    title="Copy JSON"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyLogJson(log);
                    }}
                    className="px-2 py-1 text-xs bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-zinc-100 rounded-md hover:bg-gray-300 dark:hover:bg-zinc-600"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {log.description && (
                <div className="mt-2 text-gray-800 dark:text-zinc-200">
                  {log.description}
                </div>
              )}

              {log.details && (
                <div className="mt-1 text-sm text-gray-600 dark:text-zinc-400">
                  {typeof log.details === "string"
                    ? log.details
                    : JSON.stringify(log.details)}
                </div>
              )}

              <div className="mt-1 text-xs text-gray-500 dark:text-zinc-500">
                ID: {log.logId || log._id}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-300 dark:border-zinc-800 text-sm text-gray-600 dark:text-zinc-400 bg-white dark:bg-zinc-950 flex justify-between items-center">
        <div>
          Tip: Click any log to view details. The UI polls every second — keep
          it paused when debugging.
        </div>
        <div className="text-xs">
          Showing {filteredLogs.length} of {logs.length} logs
        </div>
      </div>

      {/* Modal for selected log */}
      {selectedLog && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-4xl bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800 rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-zinc-800 border-b border-gray-300 dark:border-zinc-800">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full ${
                    (selectedLog.status || "").toLowerCase() === "success"
                      ? "bg-green-500"
                      : (selectedLog.status || "").toLowerCase() === "error" ||
                        (selectedLog.status || "").toLowerCase() === "failed"
                      ? "bg-red-500"
                      : (selectedLog.status || "").toLowerCase() === "warning"
                      ? "bg-yellow-500"
                      : "bg-blue-500"
                  }`}
                ></span>
                Log Details — {selectedLog.logId || selectedLog._id}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyLogJson(selectedLog)}
                  className="px-3 py-1.5 rounded bg-gray-200 dark:bg-zinc-700 hover:bg-gray-300 dark:hover:bg-zinc-600 text-sm flex items-center gap-1"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                    />
                  </svg>
                  Copy JSON
                </button>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-sm flex items-center gap-1"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  Close
                </button>
              </div>
            </div>

            <div className="p-1">
              <pre
                className="p-4 bg-gray-800 text-gray-100 overflow-auto"
                style={{ maxHeight: "70vh", fontSize: 13 }}
              >
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}