import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";
import { getModelInfo } from "../../utils/modelConfig";

const getModelName = (modelId) => {
  if (!modelId) return "-";
  const data = getModelInfo(modelId);
  return data.name || "-";
};

const UsageHistoryTable = ({ userId: propUserId }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0); // Assuming API returns total count

  const apiURL = import.meta.env.VITE_BASE_URL;

  // 👇 get userId directly
  const userId = propUserId || localStorage.getItem("userId");

  useEffect(() => {
    if (userId) {
      fetchLogs();
    }
  }, [page, userId]);

  const fetchLogs = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${apiURL}/api/user/usage-history`, {
        params: {
          userId,
          page,
          limit: 10,
        },
      });

      setLogs(response.data.logs);
      setTotalPages(response.data.pages);
      // If API provides total count, use it. If not, we might need to adjust pagination text.
      // Assuming response.data.total exists or we infer.
      setTotalLogs(response.data.total || 0);
    } catch (err) {
      console.error(err);
      setError("Failed to load usage history");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const limit = 10;
  const startRange = (page - 1) * limit + 1;
  const endRange = startRange + logs.length - 1;

  return (
    <div className="bg-[#1d1d1c] rounded-[22px] border border-white/10 shadow-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          Usage Events
        </h2>
        <span className="text-[11px] font-mono text-zinc-400">
          {totalLogs || logs.length} events
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin text-zinc-300" size={18} />
        </div>
      ) : error ? (
        <div className="p-6 text-red-400 text-xs flex gap-2 items-center justify-center">
          <AlertCircle size={16} /> {error}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#272726]/80">
                <tr>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                    Mode
                  </th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                    Model
                  </th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-zinc-400 uppercase tracking-wider flex gap-1 items-center">
                    Bill (USD) <Info size={12} />
                  </th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                    Request Cost
                  </th>
                  <th className="px-5 py-2.5 text-left text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                    Source
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {logs.length ? (
                  logs.map((log) => (
                    <tr
                      key={log._id}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="px-5 py-3 whitespace-nowrap text-xs text-zinc-400 font-mono">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-xs text-zinc-200">
                        {log.requestType || "-"}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-xs font-medium text-white">
                        {getModelName(log.model)}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-xs text-zinc-500">
                        N/A
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-xs font-mono text-zinc-200">
                        ${Number(log.costUSD || 0).toFixed(6)}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-xs text-zinc-400">
                        {log.subscriptionPlan
                          ? `${log.subscriptionPlan} plan`
                          : "Free plan"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-10 text-xs text-zinc-500"
                    >
                      No usage history found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-[#1d1d1c] px-5 py-3 border-t border-white/10 flex items-center justify-between">
              <div className="text-xs text-zinc-400">
                Showing {startRange} to {endRange}{" "}
                {totalLogs > 0 ? `of ${totalLogs}` : ""} entries
              </div>
              <div className="flex gap-1.5 items-center">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="h-7 w-7 border border-white/10 bg-[#272726] rounded-full hover:bg-[#30302f] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-zinc-300 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="flex items-center px-3 text-xs font-medium text-zinc-300">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="h-7 w-7 border border-white/10 bg-[#272726] rounded-full hover:bg-[#30302f] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-zinc-300 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UsageHistoryTable;
