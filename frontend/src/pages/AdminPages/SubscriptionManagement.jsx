import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  CreditCard, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  Search,
  Filter,
  MoreVertical,
  CheckCircle,
  XCircle,
  AlertCircle,
  Crown,
  User,
  Zap,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
  BarChart2,
  RefreshCw,
  Gem
} from 'lucide-react';

import UserGrowthChart from '../../components/AdminComponents/UserGrowthChart';
import PlanUsageChart from '../../components/AdminComponents/PlanUsageChart';
import SubscriptionUsageChart from '../../components/AdminComponents/SubscriptionUsageChart';
import RevenueGrowthChart from '../../components/AdminComponents/RevenueGrowthChart';
import CustomAvatar from '../../components/globalComponents/CustomAvatar';

const SubscriptionManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPlan, setFilterPlan] = useState("All");
  const [subscriptionsPerPage, setSubscriptionsPerPage] = useState(12);

  const [error, setError] = useState(null);

  const apiURL = import.meta.env.VITE_BASE_URL;
  const fetchSubscriptions = async () => {
    try {
      setIsRefreshing(true);
      setError(null);
      setLoading(true);
      
      const token = localStorage.getItem("token");
      const config = token ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      } : {};
      
      const response = await axios.get(`${apiURL}/api/subscription/all`, config);
      
      // Handle different response structures
      let subscriptionData = [];
      if (response.data) {
        if (Array.isArray(response.data)) {
          subscriptionData = response.data;
        } else if (response.data.subscriptions && Array.isArray(response.data.subscriptions)) {
          subscriptionData = response.data.subscriptions;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          subscriptionData = response.data.data;
        } else if (response.data.success && Array.isArray(response.data.data)) {
          subscriptionData = response.data.data;
        }
      }
      
      console.log("Subscription data received:", subscriptionData);
      
      const formattedData = subscriptionData.map((sub) => {
        const userId = sub.userId;
        const userName = userId?.name || sub.userName || "Unknown User";
        const userEmail = userId?.email || sub.userEmail || "No Email";
        const userAvatar = userId?.avatar || null;
        
        // Ensure tokensAllocated is at least 1 to avoid division by zero
        const tokensAllocated = sub.tokensAllocated || 1;
        const tokensUsed = sub.tokensUsed || 0;
        
        return {
          id: sub._id || sub.id,
          user: userName,
          email: userEmail,
          avatar: userAvatar,
          tokensAllocated: tokensAllocated,
          tokensUsed: tokensUsed,
          plan: sub.plan || "free",
          status: sub.status || "active",
          amount: parseFloat(sub.amount || 0),
          billingCycle: sub.billingCycle || "monthly",
          nextBilling: sub.nextBilling || sub.expiresAt || new Date().toISOString().split("T")[0],
          subscribedAt: sub.subscribedAt || new Date().toISOString(),
          paymentMethod: sub.paymentMethod || "unknown",
          lastPayment: sub.lastPayment || null,
        };
      });
      
      setSubscriptions(formattedData);
      setError(null);
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch subscriptions';
      setError(`Failed to fetch subscriptions: ${errorMessage}`);
      setSubscriptions([]);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleUpdateSubscription = async (subscriptionId, updates) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError('Authentication required. Please log in.');
        return;
      }
      
      await axios.put(
        `${apiURL}/api/subscription/update/${subscriptionId}`,
        updates,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchSubscriptions(); // Refresh the list
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update subscription';
      setError(`Failed to update subscription: ${errorMessage}`);
    }
  };

  const handleDeleteSubscription = async (subscriptionId) => {
    if (!window.confirm('Are you sure you want to delete this subscription?')) return;
    
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError('Authentication required. Please log in.');
        return;
      }
      
      await axios.delete(`${apiURL}/api/subscription/delete/${subscriptionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchSubscriptions(); // Refresh the list
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete subscription';
      setError(`Failed to delete subscription: ${errorMessage}`);
    }
  };

  // Mock data for development - remove when API is ready
  const mockSubscriptions = [
    {
      id: 'sub_001',
      user: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      plan: 'Pro',
      status: 'Active',
      amount: 29.99,
      billingCycle: 'Monthly',
      nextBilling: '2024-03-15',
      subscribedAt: '2024-01-15',
      paymentMethod: 'visa',
      lastPayment: '2024-02-15',
      usage: 85
    },
    {
      id: 'sub_002',
      user: 'Mike Chen',
      email: 'mike.chen@email.com',
      plan: 'Enterprise',
      status: 'Active',
      amount: 499.99,
      billingCycle: 'Yearly',
      nextBilling: '2024-11-20',
      subscribedAt: '2023-11-20',
      paymentMethod: 'mastercard',
      lastPayment: '2023-11-20',
      usage: 42
    },
];

  // Filter subscriptions based on search and status
  // Use real data in production, mock data only in development
  const isDevelopment = !apiURL || apiURL.includes('localhost');
  const currentData = isDevelopment && loading ? mockSubscriptions : (subscriptions || []);
  const filteredSubscriptions = currentData.filter(sub => {
    if (!sub) return false;
    const matchesSearch =
      (sub.user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.plan?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.id?.toLowerCase().includes(searchTerm.toLowerCase())) ??
      false;
    
      const userPlan = sub?.plan || "free";

    const matchesStatus = filterStatus === 'All' || sub.status?.toLowerCase() === filterStatus.toLowerCase();
    const matchesPlan =
      filterPlan === "All" || userPlan === filterPlan.toLowerCase();
    return matchesSearch && matchesStatus && matchesPlan;
  });

  // Pagination
  const totalPages = Math.ceil(filteredSubscriptions.length / subscriptionsPerPage);
  const paginatedSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * subscriptionsPerPage,
    currentPage * subscriptionsPerPage
  );

  const handleRefresh = () => {
    fetchSubscriptions();
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <CheckCircle className="text-green-500 dark:text-green-400" size={16} />;
      case 'cancelled':
        return <XCircle className="text-red-500 dark:text-red-400" size={16} />;
      case 'pastdue':
        return <AlertCircle className="text-yellow-500 dark:text-yellow-400" size={16} />;
      case 'trialing':
        return <Zap className="text-blue-500 dark:text-blue-400" size={16} />;
      default:
        return <AlertCircle className="text-gray-500 dark:text-gray-400" size={16} />;
    }
  };

  const getPlanIcon = (plan) => {
    if (!plan)
      return <User className="text-gray-500 dark:text-gray-400" size={16} />;

    switch (plan.toLowerCase()) {
      case "enterprise":
        return (
          <Crown className="text-yellow-500 dark:text-yellow-400" size={16} />
        );
      case "starter":
        return <Zap className="text-blue-500 dark:text-blue-400" size={16} />;
      case "business":
        return (
          <Gem className="text-purple-500 dark:text-purple-400" size={16} />
        );
      default:
        return <User className="text-gray-500 dark:text-gray-400" size={16} />;
    }
  };

  const getStatusColor = (status) => {
    if (!status) return "bg-gray-500";

    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-500";
      case "inactive":
        return "bg-yellow-500";
      case "suspended":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPlanColor = (plan) => {
    if (!plan)
      return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200";

    switch (plan.toLowerCase()) {
      case "enterprise":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200";
      case "business":
        return "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200";
      case "starter":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200";
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200";
    }
  };

  const capitalizeFirstLetter = (string) => {
    if (!string) return "";
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      return "N/A";
    }
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString();
    } catch (error) {
      return "N/A";
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'visa':
        return 'VISA';
      case 'mastercard':
        return 'MC';
      case 'amex':
        return 'AMEX';
      case 'paypal':
        return 'PP';
      default:
        return 'CC';
    }
  };

  const currentSubscriptions = loading ? mockSubscriptions : (subscriptions || []);

  const totalRevenue = currentSubscriptions
    .filter(sub => {
      const status = sub?.status?.toLowerCase();
      return status === 'active' || status === 'past due';
    })
    .reduce((sum, sub) => sum + (sub?.amount || 0), 0);

  const mrr = currentSubscriptions
    .filter(sub => {
      const status = sub?.status?.toLowerCase();
      return status === 'active' || status === 'past due';
    })
    .reduce((sum, sub) => sum + (sub?.billingCycle?.toLowerCase() === 'monthly' ? (sub?.amount || 0) : (sub?.amount || 0) / 12), 0);

  const activeSubscriptions = currentSubscriptions.filter(sub => sub?.status?.toLowerCase() === 'active').length;
  const totalSubs = currentSubscriptions.length || 1; // Prevent division by zero
  const churnRate = (currentSubscriptions.filter(sub => sub?.status?.toLowerCase() === 'cancelled').length / totalSubs * 100).toFixed(1);

  const statusDistribution = currentSubscriptions.reduce((acc, sub) => {
    if (sub?.status) {
      acc[sub.status] = (acc[sub.status] || 0) + 1;
    }
    return acc;
  }, {});

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Subscription Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">
            Monitor and manage all customer subscriptions
            {isDevelopment && (
              <span className="ml-2 text-yellow-500">(Development Mode)</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <RefreshCw
              size={20}
              className={`text-gray-700 dark:text-gray-300 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
          </button>
          <button
            onClick={() =>
              handleUpdateSubscription(selectedSubscription?.id, {
                status: "Active",
              })
            }
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            <Plus size={16} />
            <span>Add Subscription</span>
          </button>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Active Subscriptions
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {activeSubscriptions}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span className="text-green-500 dark:text-green-400">
                  ↑ 12%
                </span>{" "}
                from last month
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-500/10 rounded-lg">
              <CheckCircle
                className="text-green-500 dark:text-green-400"
                size={24}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Monthly Revenue
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ${mrr.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span className="text-green-500 dark:text-green-400">
                  ↑ 8.5%
                </span>{" "}
                from last month
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-500/10 rounded-lg">
              <DollarSign
                className="text-blue-500 dark:text-blue-400"
                size={24}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Churn Rate
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {churnRate}%
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span className="text-red-500 dark:text-red-400">↑ 2.1%</span>{" "}
                from last month
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-500/10 rounded-lg">
              <TrendingUp
                className="text-red-500 dark:text-red-400"
                size={24}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Avg. Revenue/User
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ${(totalRevenue / activeSubscriptions || 0).toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span className="text-green-500 dark:text-green-400">
                  ↑ 3.2%
                </span>{" "}
                from last month
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-500/10 rounded-lg">
              <BarChart2
                className="text-purple-500 dark:text-purple-400"
                size={24}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Revenue Overview
            </h2>
            <select className="text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500">
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>This year</option>
            </select>
          </div>
          <div className="h-64 ">
            <RevenueGrowthChart subscriptions={subscriptions} />
          </div>
        </div>

        <div className="bg-white col-span-2 dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Subscription Status
          </h2>
          <SubscriptionUsageChart subscriptions={subscriptions} />
        </div>
      </div>

      {/* Subscriptions Table/Card View */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm relative">
        {loading && !isDevelopment && (
          <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center z-10">
            <div className="flex items-center gap-2">
              <RefreshCw
                className="animate-spin text-purple-600 dark:text-purple-400"
                size={24}
              />
              <span className="text-gray-600 dark:text-gray-400">
                Loading subscriptions...
              </span>
            </div>
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
              <AlertCircle size={20} />
              <p>{error}</p>
            </div>
          </div>
        )}
        {!loading && !error && filteredSubscriptions.length === 0 && (
          <div className="text-center py-8">
            <div className="flex flex-col items-center gap-2">
              <AlertCircle className="text-gray-400" size={24} />
              <p className="text-gray-600 dark:text-gray-400">
                No subscriptions found
              </p>
              {searchTerm || filterStatus !== "All" ? (
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Try adjusting your search or filter
                </p>
              ) : null}
            </div>
          </div>
        )}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search customers, emails, IDs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-sm pl-10 pr-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 text-sm py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Past Due">Past Due</option>
              <option value="Trialing">Trialing</option>
            </select>
            <div className="flex gap-2 flex-wrap">
              <select
                value={filterPlan}
                onChange={(e) => {
                  setFilterPlan(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              >
                <option value="All">All Plans</option>
                <option value="Free">Free</option>
                <option value="Starter">Starter</option>
                <option value="Business">Business</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>

            <div className="flex gap-2 items-center flex-wrap">
              <select
                value={subscriptionsPerPage}
                onChange={(e) => {
                  setSubscriptionsPerPage(e.target.value);
                }}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              >
                <option value="6">6</option>
                <option value="12">12</option>
                <option value="24">24</option>
                <option value="48">48</option>
                <option value="60">60</option>
              </select>{" "}
              <span className="text-sm dark:text-white">
                of {filteredSubscriptions.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1 rounded-md text-sm ${
                  viewMode === "table"
                    ? "bg-white dark:bg-gray-600 shadow-sm"
                    : ""
                }`}
              >
                Table
              </button>
              <button
                onClick={() => setViewMode("card")}
                className={`px-3 py-1 rounded-md text-sm ${
                  viewMode === "card"
                    ? "bg-white dark:bg-gray-600 shadow-sm"
                    : ""
                }`}
              >
                Cards
              </button>
            </div>
            <button className="flex text-sm items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
              <Download size={16} />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {viewMode === "table" ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Customer
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Plan
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Amount
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Payment
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Next Billing
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Usage
                    </th>
                    <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedSubscriptions.map((subscription) => (
                    <tr
                      key={subscription.id}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedSubscription(subscription)}
                    >
                      <td className="py-4 px-4 flex items-center gap-2 text-sm">
                        {subscription?.user ? (
                          <CustomAvatar user={subscription?.user} />
                        ) : (
                          <CustomAvatar user={subscription?.email} />
                        )}

                        <div>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {subscription.user}
                          </p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">
                            {subscription.email}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getPlanIcon(subscription?.plan || "free")}
                          <span
                            className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(
                              subscription?.plan || "free"
                            )}`}
                          >
                            {capitalizeFirstLetter(
                              subscription?.plan || "free"
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(subscription.status)}
                          <span className="text-gray-900 text-sm dark:text-white">
                            {capitalizeFirstLetter(subscription.status)}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-gray-900 dark:text-white font-medium">
                            ${subscription.amount}
                          </p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">
                            per {subscription.billingCycle.toLowerCase()}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-6 h-6 bg-gray-100 dark:bg-gray-700 rounded text-xs font-medium">
                            {getPaymentMethodIcon(subscription.paymentMethod)}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400 text-sm">
                            {formatDateShort(subscription.lastPayment)}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-500 text-sm  dark:text-white">
                        {formatDate(subscription.subscribedAt)}
                      </td>
                      <td className="py-4 px-4">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              subscription.tokensAllocated > 0 &&
                              (subscription.tokensUsed /
                                subscription.tokensAllocated) *
                                100 >
                              90
                                ? "bg-red-500"
                                : subscription.tokensAllocated > 0 &&
                                  (subscription.tokensUsed /
                                    subscription.tokensAllocated) *
                                    100 >
                                  70
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            }`}
                            style={{
                              width: `${
                                subscription.tokensAllocated > 0
                                  ? Math.min(
                                      100,
                                      (subscription.tokensUsed /
                                        subscription.tokensAllocated) *
                                        100
                                    )
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {subscription.tokensAllocated > 0
                            ? (
                                (subscription.tokensUsed /
                                  subscription.tokensAllocated) *
                                100
                              ).toFixed(1)
                            : 0}
                          % utilized
                        </p>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors">
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedSubscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedSubscription(subscription)}
              >
                <div className="p-4 border-b border-gray-200 dark:border-gray-600 flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    {subscription?.user ? (
                      <CustomAvatar user={subscription?.user} />
                    ) : (
                      <CustomAvatar user={subscription?.email} />
                    )}
                    <div className="text-sm">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {subscription.user}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {subscription.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(subscription.status)}
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-gray-200">
                      {capitalizeFirstLetter(subscription.status)}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center">
                      {getPlanIcon(subscription?.plan || "free")}
                      <span
                        className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(
                          subscription?.plan || "free"
                        )}`}
                      >
                        {capitalizeFirstLetter(subscription?.plan || "free")}
                      </span>
                    </div>

                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      ${subscription.amount}
                      <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                        /{subscription.billingCycle.toLowerCase()}
                      </span>
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Next Billing
                      </p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {formatDate(subscription.nextBilling)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Usage
                      </p>
                      <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            subscription.tokensAllocated > 0 &&
                            (subscription.tokensUsed /
                              subscription.tokensAllocated) *
                              100 >
                            90
                              ? "bg-red-500"
                              : subscription.tokensAllocated > 0 &&
                                (subscription.tokensUsed /
                                  subscription.tokensAllocated) *
                                  100 >
                                70
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          }`}
                          style={{
                            width: `${
                              subscription.tokensAllocated > 0
                                ? Math.min(
                                    100,
                                    (subscription.tokensUsed /
                                      subscription.tokensAllocated) *
                                      100
                                  )
                                : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {subscription.tokensAllocated > 0
                          ? (
                              (subscription.tokensUsed /
                                subscription.tokensAllocated) *
                              100
                            ).toFixed(1)
                          : 0}
                        % utilized
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <span className="inline-flex items-center gap-1 text-xs">
                        <span className="inline-flex items-center justify-center w-5 h-5 bg-gray-100 dark:bg-gray-600 rounded text-xs font-medium">
                          {getPaymentMethodIcon(subscription.paymentMethod)}
                        </span>
                        {subscription.paymentMethod}
                      </span>
                      <button className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 gap-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-medium">
              {filteredSubscriptions.length > 0
                ? (currentPage - 1) * subscriptionsPerPage + 1
                : 0}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(
                currentPage * subscriptionsPerPage,
                filteredSubscriptions.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-medium">{filteredSubscriptions.length}</span>{" "}
            subscriptions
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-10 h-10 rounded-lg ${
                    currentPage === pageNum
                      ? "bg-purple-600 text-white"
                      : "border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Subscription Detail Modal */}
      {selectedSubscription && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedSubscription.user}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedSubscription.email}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedSubscription(null)}
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
                >
                  <XCircle size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Subscription Details
                    </h3>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Plan
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium flex items-center gap-1">
                          {getPlanIcon(selectedSubscription.plan)}
                          {selectedSubscription.plan}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Status
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium flex items-center gap-1">
                          {getStatusIcon(selectedSubscription.status)}
                          {selectedSubscription.status}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Subscription ID
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {selectedSubscription.id}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Start Date
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {formatDateShort(selectedSubscription.subscribedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Billing Information
                    </h3>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Amount
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          ${selectedSubscription.amount} per{" "}
                          {selectedSubscription.billingCycle.toLowerCase()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Next Billing Date
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {formatDateShort(selectedSubscription.nextBilling)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Last Payment
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {formatDateShort(selectedSubscription.lastPayment)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          Payment Method
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {selectedSubscription.paymentMethod
                            ? selectedSubscription.paymentMethod
                                .charAt(0)
                                .toUpperCase() +
                              selectedSubscription.paymentMethod.slice(1)
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Usage Analytics
                  </h3>
                  <div className="mt-2 space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600 dark:text-gray-300">
                          Feature Utilization
                        </span>
                        <span className="text-sm text-gray-900 dark:text-white font-medium">
                          {selectedSubscription.tokensUsed} tokens
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                        <div
                          className={`h-2 rounded-full ${
                            selectedSubscription.tokensAllocated > 0 &&
                            (selectedSubscription.tokensUsed /
                              selectedSubscription.tokensAllocated) *
                              100 >
                            90
                              ? "bg-red-500"
                              : selectedSubscription.tokensAllocated > 0 &&
                                (selectedSubscription.tokensUsed /
                                  selectedSubscription.tokensAllocated) *
                                  100 >
                                70
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          }`}
                          style={{
                            width: `${
                              selectedSubscription.tokensAllocated > 0
                                ? Math.min(
                                    100,
                                    (selectedSubscription.tokensUsed /
                                      selectedSubscription.tokensAllocated) *
                                      100
                                  )
                                : 0
                            }%`,
                          }}
                        ></div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {selectedSubscription.tokensAllocated > 0
                            ? (
                                (selectedSubscription.tokensUsed /
                                  selectedSubscription.tokensAllocated) *
                                100
                              ).toFixed(1)
                            : 0}
                          % utilized
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Recent Activity
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 flex-shrink-0">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-900 dark:text-white">
                              Subscription plan updated
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              2 days ago
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="mt-1 flex-shrink-0">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-900 dark:text-white">
                              Payment processed
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              1 month ago
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Cancel Subscription
                </button>
                <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
                  Update Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;