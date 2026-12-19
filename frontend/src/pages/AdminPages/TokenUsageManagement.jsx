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
  Clock,
  Zap,
  Cpu,
  Layers,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";

import ModelUsageGraph from "../../components/AdminComponents/ModelUsageGraph";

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
        startDate: new Date(today.setHours(0, 0, 0, 0))
          .toISOString()
          .split("T")[0],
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
      if (filters.requestType)
        params.append("requestType", filters.requestType);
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
      const response = await axios.get(
        `${apiURL}/api/admin/token-usage/stats`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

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
      const response = await axios.get(
        `${apiURL}/api/admin/token-usage/models`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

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
      const response = await axios.get(
        `${apiURL}/api/admin/token-usage/users`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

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
      if (filters.requestType)
        params.append("requestType", filters.requestType);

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
    <AdminPageLayout
      title="Token Usage Management"
      subtitle="Monitor and manage OpenRouter API token usage"
      actions={
        <div className="flex gap-3">
          <button
            onClick={() => {
              fetchLogs();
              fetchStats();
            }}
            className="p-2 rounded-lg bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors shadow-sm"
          >
            <RefreshCw
              size={20}
              className={`text-gray-500 dark:text-gray-400 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <Download size={18} />
            )}
            <span>Export CSV</span>
          </button>
        </div>
      }
    >
      {/* Statistics Cards */}
      {stats && (
        <div className="flex items-center flex-wrap gap-4 mb-6">
          <StatCard
            title="Today"
            value={formatNumber(stats.today?.totalTokens || 0)}
            icon={<Activity size={24} />}
            iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
          >
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex justify-between">
              <span>Cost: {formatCurrency(stats.today?.totalCost)}</span>
              <span>Reqs: {formatNumber(stats.today?.totalRequests)}</span>
            </div>
          </StatCard>
          <StatCard
            title="This Week"
            value={formatNumber(stats.week?.totalTokens || 0)}
            icon={<TrendingUp size={24} />}
            iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
          >
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex justify-between">
              <span>Cost: {formatCurrency(stats.week?.totalCost)}</span>
              <span>Reqs: {formatNumber(stats.week?.totalRequests)}</span>
            </div>
          </StatCard>
          <StatCard
            title="This Month"
            value={formatNumber(stats.month?.totalTokens || 0)}
            icon={<BarChart3 size={24} />}
            iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
          >
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex justify-between">
              <span>Cost: {formatCurrency(stats.month?.totalCost)}</span>
              <span>Reqs: {formatNumber(stats.month?.totalRequests)}</span>
            </div>
          </StatCard>
          <StatCard
            title="Lifetime"
            value={formatNumber(stats.lifetime?.totalTokens || 0)}
            icon={<DollarSign size={24} />}
            iconClassName="text-orange-600 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-400"
          >
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex justify-between">
              <span>Cost: {formatCurrency(stats.lifetime?.totalCost)}</span>
              <span>Reqs: {formatNumber(stats.lifetime?.totalRequests)}</span>
            </div>
          </StatCard>
        </div>
      )}

      {/* Model Usage Graph */}
      <ModelUsageGraph stats={stats} loading={!stats} />

      {/* Filters */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-6 mb-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Filters
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Date Presets */}
          <div className="lg:col-span-5 flex gap-2 flex-wrap">
            <button
              onClick={() => applyDatePreset("today")}
              className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => applyDatePreset("thisWeek")}
              className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              This Week
            </button>
            <button
              onClick={() => applyDatePreset("thisMonth")}
              className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              This Month
            </button>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => updateFilter("startDate", e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => updateFilter("endDate", e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
          </div>

          {/* User Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              User
            </label>
            <div className="relative">
              <select
                value={filters.userId}
                onChange={(e) => updateFilter("userId", e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm appearance-none"
              >
                <option value="">All Users</option>
                {availableUsers.map((user) => (
                  <option key={user.userId} value={user.userId}>
                    {user.username || user.name || user.email || "Unknown"}
                  </option>
                ))}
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

          {/* Model Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Model
            </label>
            <div className="relative">
              <select
                value={filters.model}
                onChange={(e) => updateFilter("model", e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm appearance-none"
              >
                <option value="">All Models</option>
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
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

          {/* Request Type Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Request Type
            </label>
            <div className="relative">
              <select
                value={filters.requestType}
                onChange={(e) => updateFilter("requestType", e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm appearance-none"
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

      {/* Data Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex items-center gap-2">
          <Layers className="text-indigo-600 dark:text-indigo-400" size={20} />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Token Usage Logs
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <Loader2
              className="animate-spin mx-auto mb-4 text-indigo-600 dark:text-indigo-400"
              size={32}
            />
            <p className="text-gray-600 dark:text-gray-400">Loading logs...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <FileText
              className="mx-auto mb-4 text-gray-300 dark:text-zinc-600"
              size={48}
            />
            <p className="text-gray-500 dark:text-zinc-500">
              No logs found matching your criteria
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-zinc-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Mode
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Model
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Bill (USD)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Request Cost
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Source
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                  {logs.map((log, idx) => (
                    <tr
                      key={log._id || idx}
                      className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-medium text-xs">
                            {(
                              log.userId?.username ||
                              log.userId?.name ||
                              log.username ||
                              "?"
                            )
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium">
                              {log.userId?.username ||
                                log.userId?.name ||
                                log.username ||
                                "Unknown"}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {log.userId?.email || ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/20">
                          {log.requestType || "other"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        <span className="px-2 py-1 bg-gray-100 dark:bg-zinc-800 rounded text-xs font-mono border border-gray-200 dark:border-zinc-700">
                          {log.model}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        N/A
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(log.costUSD)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        <span className="capitalize">
                          {log.subscriptionPlan || "free"} Plan
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between bg-gray-50 dark:bg-zinc-800/30">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}{" "}
                  of {formatNumber(pagination.total)} entries
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateFilter("page", pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="p-2 border border-gray-200 dark:border-zinc-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => updateFilter("page", pagination.page + 1)}
                    disabled={pagination.page >= pagination.pages}
                    className="p-2 border border-gray-200 dark:border-zinc-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white dark:hover:bg-zinc-700 transition-colors text-gray-600 dark:text-gray-300"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminPageLayout>
  );
};

export default TokenUsageManagement;
