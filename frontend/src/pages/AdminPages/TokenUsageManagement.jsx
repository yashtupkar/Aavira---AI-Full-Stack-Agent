import React, { useEffect, useState, useCallback } from "react";
import {
  Download,
  Filter,
  RefreshCw,
  TrendingUp,
  DollarSign,
  Activity,
  Users,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  BarChart3,
  FileText,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";

const TokenUsageManagement = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const token = localStorage.getItem("token");

  // State management
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    userId: "",
    model: "",
    requestType: "",
    page: 1,
    limit: 50,
  });

  const [availableModels, setAvailableModels] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0,
  });

  // Date presets
  const datePresets = {
    today: () => {
      const today = new Date();
      return {
        startDate: new Date(today.setHours(0, 0, 0, 0)).toISOString().split("T")[0],
        endDate: new Date().toISOString().split("T")[0],
      };
    },
    thisWeek: () => {
      const today = new Date();
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      return {
        startDate: weekAgo.toISOString().split("T")[0],
        endDate: today.toISOString().split("T")[0],
      };
    },
    thisMonth: () => {
      const today = new Date();
      const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      return {
        startDate: monthAgo.toISOString().split("T")[0],
        endDate: today.toISOString().split("T")[0],
      };
    },
  };

  // Fetch token usage logs
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);
      if (filters.userId) params.append("userId", filters.userId);
      if (filters.model) params.append("model", filters.model);
      if (filters.requestType) params.append("requestType", filters.requestType);
      params.append("page", filters.page);
      params.append("limit", filters.limit);

      const response = await axios.get(
        `${apiURL}/api/admin/token-usage?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setLogs(response.data.data.logs || []);
        setPagination(response.data.data.pagination || {});
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      if (error.response?.status === 403) {
        toast.error("Access denied. Admin privileges required.");
      } else if (error.response?.status === 401) {
        toast.error("Authentication required. Please log in again.");
      } else {
        toast.error("Failed to fetch token usage logs");
      }
    } finally {
      setLoading(false);
    }
  }, [filters, apiURL, token]);

  // Fetch statistics
  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${apiURL}/api/admin/token-usage/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      if (error.response?.status === 403) {
        toast.error("Access denied. Admin privileges required.");
      } else if (error.response?.status === 401) {
        toast.error("Authentication required. Please log in again.");
      } else {
        toast.error("Failed to fetch statistics");
      }
    }
  }, [apiURL, token]);

  // Fetch available models
  const fetchModels = useCallback(async () => {
    try {
      const response = await axios.get(`${apiURL}/api/admin/token-usage/models`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setAvailableModels(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching models:", error);
    }
  }, [apiURL, token]);

  // Fetch available users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${apiURL}/api/admin/token-usage/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setAvailableUsers(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  }, [apiURL, token]);

  // Export to CSV
  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);
      if (filters.userId) params.append("userId", filters.userId);
      if (filters.model) params.append("model", filters.model);
      if (filters.requestType) params.append("requestType", filters.requestType);

      const response = await axios.get(
        `${apiURL}/api/admin/token-usage/export?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `token-usage-${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Export successful");
    } catch (error) {
      console.error("Error exporting:", error);
      toast.error("Failed to export data");
    } finally {
      setExporting(false);
    }
  };

  // Apply date preset
  const applyDatePreset = (preset) => {
    const dates = datePresets[preset]();
    setFilters((prev) => ({
      ...prev,
      ...dates,
      page: 1,
    }));
  };

  // Update filter
  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === "page" ? value : 1, // Reset to page 1 if not changing page
    }));
  };

  // Load data on mount and filter changes
  useEffect(() => {
    fetchStats();
    fetchModels();
    fetchUsers();
  }, [fetchStats, fetchModels, fetchUsers]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Format number with commas
  const formatNumber = (num) => {
    return new Intl.NumberFormat("en-US").format(num || 0);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 6,
      maximumFractionDigits: 6,
    }).format(amount || 0);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Token Usage Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Monitor and manage OpenRouter API token usage
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                fetchLogs();
                fetchStats();
              }}
              className="px-4 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2"
            >
              <RefreshCw size={18} />
              Refresh
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Download size={18} />
              )}
              Export CSV
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Today"
              tokens={stats.today?.totalTokens || 0}
              cost={stats.today?.totalCost || 0}
              requests={stats.today?.totalRequests || 0}
              icon={<Activity className="text-blue-500" size={24} />}
            />
            <StatCard
              title="This Week"
              tokens={stats.week?.totalTokens || 0}
              cost={stats.week?.totalCost || 0}
              requests={stats.week?.totalRequests || 0}
              icon={<TrendingUp className="text-green-500" size={24} />}
            />
            <StatCard
              title="This Month"
              tokens={stats.month?.totalTokens || 0}
              cost={stats.month?.totalCost || 0}
              requests={stats.month?.totalRequests || 0}
              icon={<BarChart3 className="text-purple-500" size={24} />}
            />
            <StatCard
              title="Lifetime"
              tokens={stats.lifetime?.totalTokens || 0}
              cost={stats.lifetime?.totalCost || 0}
              requests={stats.lifetime?.totalRequests || 0}
              icon={<DollarSign className="text-orange-500" size={24} />}
            />
          </div>
        )}

        {/* Filters */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} className="text-gray-600 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Filters
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Date Presets */}
            <div className="lg:col-span-5 flex gap-2 flex-wrap">
              <button
                onClick={() => applyDatePreset("today")}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-zinc-800 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => applyDatePreset("thisWeek")}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-zinc-800 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
              >
                This Week
              </button>
              <button
                onClick={() => applyDatePreset("thisMonth")}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-zinc-800 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
              >
                This Month
              </button>
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => updateFilter("startDate", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => updateFilter("endDate", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white"
              />
            </div>

            {/* User Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                User
              </label>
              <select
                value={filters.userId}
                onChange={(e) => updateFilter("userId", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white"
              >
                <option value="">All Users</option>
                {availableUsers.map((user) => (
                  <option key={user.userId} value={user.userId}>
                    {user.username || user.name || user.email || "Unknown"}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Model
              </label>
              <select
                value={filters.model}
                onChange={(e) => updateFilter("model", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white"
              >
                <option value="">All Models</option>
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            {/* Request Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Request Type
              </label>
              <select
                value={filters.requestType}
                onChange={(e) => updateFilter("requestType", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white"
              >
                <option value="">All Types</option>
                <option value="chat">Chat</option>
                <option value="generation">Generation</option>
                <option value="enhancement">Enhancement</option>
                <option value="iterative_update">Iterative Update</option>
                <option value="web_clone">Web Clone</option>
                <option value="prompt_enhancement">Prompt Enhancement</option>
                <option value="code_enhancement">Code Enhancement</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Token Usage Logs
            </h2>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="animate-spin mx-auto mb-4 text-blue-600" size={32} />
              <p className="text-gray-600 dark:text-gray-400">Loading logs...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-gray-600 dark:text-gray-400">No logs found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-zinc-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Timestamp
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Model
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Prompt Tokens
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Completion Tokens
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Total Tokens
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Cost (USD)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Request Type
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-zinc-900 divide-y divide-gray-200 dark:divide-zinc-800">
                    {logs.map((log, idx) => (
                      <tr
                        key={log._id || idx}
                        className="hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {log.userId?.username ||
                            log.userId?.name ||
                            log.username ||
                            "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {log.model}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatNumber(log.promptTokens)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatNumber(log.completionTokens)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {formatNumber(log.totalTokens)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400">
                          {formatCurrency(log.costUSD)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200">
                            {log.requestType}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to{" "}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                    {formatNumber(pagination.total)} entries
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateFilter("page", pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="px-3 py-1.5 border border-gray-300 dark:border-zinc-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-zinc-800"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span className="px-3 py-1.5 text-sm text-gray-900 dark:text-white">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                      onClick={() => updateFilter("page", pagination.page + 1)}
                      disabled={pagination.page >= pagination.pages}
                      className="px-3 py-1.5 border border-gray-300 dark:border-zinc-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-zinc-800"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, tokens, cost, requests, icon }) => {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {title}
        </h3>
        {icon}
      </div>
      <div className="space-y-2">
        <div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {new Intl.NumberFormat("en-US").format(tokens)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Tokens</p>
        </div>
        <div>
          <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }).format(cost)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Cost</p>
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {new Intl.NumberFormat("en-US").format(requests)} requests
          </p>
        </div>
      </div>
    </div>
  );
};

export default TokenUsageManagement;

