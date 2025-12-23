import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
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
  Gem,
} from "lucide-react";

import UserGrowthChart from "../../components/AdminComponents/UserGrowthChart";
import PlanUsageChart from "../../components/AdminComponents/PlanUsageChart";
import SubscriptionUsageChart from "../../components/AdminComponents/SubscriptionUsageChart";
import RevenueGrowthChart from "../../components/AdminComponents/RevenueGrowthChart";
import CustomAvatar from "../../components/globalComponents/CustomAvatar";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";
import SubscriptionUpdateModal from "../../components/AdminComponents/modals/SubscriptionUpdateModal";

const SubscriptionManagement = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'card'
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPlan, setFilterPlan] = useState("All");
  const [subscriptionsPerPage, setSubscriptionsPerPage] = useState(12);

  const [error, setError] = useState(null);
  const [allTimeRevenue, setAllTimeRevenue] = useState(0);

  const apiURL = import.meta.env.VITE_BASE_URL;
  //   const fetchSubscriptions = async () => {
  //     try {
  //       setIsRefreshing(true);
  //       setError(null);
  //       setLoading(true);

  //       const token = localStorage.getItem("token");
  //       const config = token ? {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       } : {};

  //       const response = await axios.get(`${apiURL}/api/subscription/all`, config);

  //       // Handle different response structures
  //       let subscriptionData = [];
  //       if (response.data) {
  //         if (Array.isArray(response.data)) {
  //           subscriptionData = response.data;
  //         } else if (response.data.subscriptions && Array.isArray(response.data.subscriptions)) {
  //           subscriptionData = response.data.subscriptions;
  //         } else if (response.data.data && Array.isArray(response.data.data)) {
  //           subscriptionData = response.data.data;
  //         } else if (response.data.success && Array.isArray(response.data.data)) {
  //           subscriptionData = response.data.data;
  //         }
  //       }

  //       console.log("Subscription data received:", subscriptionData);

  //       const formattedData = subscriptionData.map((sub) => {
  //         const userId = sub.userId._id;
  //         const userName = userId?.name || sub.userName || "Unknown User";
  //         const userEmail = userId?.email || sub.userEmail || "No Email";
  //         const userAvatar = userId?.avatar || null;

  //         // Ensure tokensAllocated is at least 1 to avoid division by zero
  //         const tokensAllocated = sub.tokensAllocated || 1;
  //         const tokensUsed = sub.tokensUsed || 0;

  //         return {
  //           id: sub._id || sub.id,
  //           user: userName,
  //           email: userEmail,
  //           userId: userId,
  //           tokensAllocated: tokensAllocated,
  //           tokensUsed: tokensUsed,
  //           plan: sub.plan || "free",
  //           status: sub.status || "active",
  //           amount: parseFloat(sub.amount || 0) / 100,
  //           billingCycle: sub.billingCycle || "monthly",
  //           nextBilling: sub.nextBilling || sub.expiresAt || new Date().toISOString().split("T")[0],
  //           subscribedAt: sub.subscribedAt || new Date().toISOString(),          lastPayment: sub.lastPayment || null,
  //         };
  //       });

  //       setSubscriptions(formattedData);
  //       setError(null);
  //     } catch (err) {
  //       console.error("Error fetching subscriptions:", err);
  //       const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch subscriptions';
  //       setError(`Failed to fetch subscriptions: ${errorMessage}`);
  //       setSubscriptions([]);
  //     } finally {
  //       setIsRefreshing(false);
  //       setLoading(false);
  //     }
  //   };

  const fetchSubscriptions = async () => {
    try {
      setIsRefreshing(true);
      setError(null);
      setLoading(true);

      const token = localStorage.getItem("token");

      const config = token
        ? {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        : {};

      const response = await axios.get(
        `${apiURL}/api/subscription/all`,
        config
      );

      // Our backend always returns: { success, data, count }
      const subscriptionData = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      console.log("Subscription data received:", subscriptionData);

      const formattedData = subscriptionData.map((sub) => {
        // sub.userId is populated object: { _id, name, email, avatar? }
        const userObj =
          sub.userId && typeof sub.userId === "object" ? sub.userId : {};

        const userId = userObj._id || sub.userId || sub.user_id;
        const userName = userObj.name || sub.userName || "Unknown User";
        const userEmail = userObj.email || sub.userEmail || "No Email";
        const userAvatar = userObj.avatar || sub.userAvatar || null;

        const tokensAllocated = Number(sub.tokensAllocated) || 1; // avoid 0
        const tokensUsed = Number(sub.tokensUsed) || 0;

        return {
          id: sub._id || sub.id,
          user: userName,
          email: userEmail,
          userId: userId,
          avatar: userAvatar,

          tokensAllocated,
          tokensUsed,

          plan: sub.plan || "free",
          status: sub.status || "active",

          // ⚠️ Choose ONE of these based on how you store amount:

          // 1) If DB stores amount in RUPEES (e.g. 2331.68):
          amount: parseFloat(sub.amount || 0) / 100,

          // 2) If DB stores amount in PAISE (e.g. 233168) → comment above line and use:
          // amount: (Number(sub.amount) || 0) / 100,

          billingCycle: sub.billingCycle || "monthly",
          nextBilling: sub.nextBilling || sub.expiresAt || null,
          subscribedAt: sub.subscribedAt || null,
          lastPayment: sub.lastPayment || null,
        };
      });

      setSubscriptions(formattedData);
      try {
        const token2 = localStorage.getItem("token");
        if (token2) {
          const uniqueUserIds = Array.from(
            new Set(
              formattedData.map((s) => s.userId).filter((id) => Boolean(id))
            )
          );
          const calls = uniqueUserIds.map((uid) =>
            axios
              .get(`${apiURL}/api/subscription/user/${uid}/payment-history`, {
                headers: { Authorization: `Bearer ${token2}` },
              })
              .then((res) =>
                Array.isArray(res.data?.data) ? res.data.data : []
              )
              .catch(() => [])
          );
          const histories = await Promise.all(calls);
          const totalPaise = histories
            .flat()
            .reduce((sum, item) => sum + (Number(item?.amount) || 0), 0);
          setAllTimeRevenue(totalPaise / 100);
        } else {
          setAllTimeRevenue(0);
        }
      } catch {
        setAllTimeRevenue(0);
      }
      setError(null);
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to fetch subscriptions";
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

  const handleUpdateSubscription = (subscription) => {
    setSelectedSubscription(subscription);
    setIsUpdateModalOpen(true);
  };

  const handleUpdateSuccess = () => {
    fetchSubscriptions();
  };

  const handleDeleteSubscription = async (subscriptionId) => {
    if (!window.confirm("Are you sure you want to delete this subscription?"))
      return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required. Please log in.");
        return;
      }

      await axios.delete(
        `${apiURL}/api/subscription/delete/${subscriptionId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchSubscriptions(); // Refresh the list
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete subscription";
      setError(`Failed to delete subscription: ${errorMessage}`);
    }
  };

  // Mock data for development - remove when API is ready
  const mockSubscriptions = [
    {
      id: "sub_001",
      user: "Sarah Johnson",
      email: "sarah.johnson@email.com",
      plan: "Pro",
      status: "Active",
      amount: 29.99,
      billingCycle: "Monthly",
      nextBilling: "2024-03-15",
      subscribedAt: "2024-01-15",
      paymentMethod: "visa",
      lastPayment: "2024-02-15",
      usage: 85,
    },
    {
      id: "sub_002",
      user: "Mike Chen",
      email: "mike.chen@email.com",
      plan: "Enterprise",
      status: "Active",
      amount: 499.99,
      billingCycle: "Yearly",
      nextBilling: "2024-11-20",
      subscribedAt: "2023-11-20",
      paymentMethod: "mastercard",
      lastPayment: "2023-11-20",
      usage: 42,
    },
  ];

  // Filter subscriptions based on search and status
  // Use real data in production, mock data only in development
  const isDevelopment = !apiURL || apiURL.includes("localhost");
  const currentData =
    isDevelopment && loading ? mockSubscriptions : subscriptions || [];
  const filteredSubscriptions = currentData.filter((sub) => {
    if (!sub) return false;
    const matchesSearch =
      (sub.user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.plan?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.id?.toLowerCase().includes(searchTerm.toLowerCase())) ??
      false;

    const userPlan = sub?.plan || "free";

    const matchesStatus =
      filterStatus === "All" ||
      sub.status?.toLowerCase() === filterStatus.toLowerCase();
    const matchesPlan =
      filterPlan === "All" || userPlan === filterPlan.toLowerCase();
    return matchesSearch && matchesStatus && matchesPlan;
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredSubscriptions.length / subscriptionsPerPage
  );
  const paginatedSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * subscriptionsPerPage,
    currentPage * subscriptionsPerPage
  );

  console.log("paginatedSubscriptions", paginatedSubscriptions);

  const handleRefresh = () => {
    fetchSubscriptions();
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case "active":
        return (
          <CheckCircle
            className="text-green-500 dark:text-green-400"
            size={16}
          />
        );
      case "cancelled":
        return <XCircle className="text-red-500 dark:text-red-400" size={16} />;
      case "pastdue":
        return (
          <AlertCircle
            className="text-yellow-500 dark:text-yellow-400"
            size={16}
          />
        );
      case "trialing":
        return <Zap className="text-blue-500 dark:text-blue-400" size={16} />;
      default:
        return (
          <AlertCircle className="text-gray-500 dark:text-gray-400" size={16} />
        );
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
      return "bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200";

    switch (plan.toLowerCase()) {
      case "enterprise":
        return "bg-yellow-100 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-200";
      case "business":
        return "bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200";
      case "starter":
        return "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200";
      default:
        return "bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200";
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
      case "visa":
        return "VISA";
      case "mastercard":
        return "MC";
      case "amex":
        return "AMEX";
      case "paypal":
        return "PP";
      default:
        return "CC";
    }
  };

  const currentSubscriptions = loading
    ? mockSubscriptions
    : subscriptions || [];

  const totalRevenue = currentSubscriptions
    .filter((sub) => {
      const status = sub?.status?.toLowerCase();
      return status === "active" || status === "past due";
    })
    .reduce((sum, sub) => sum + (sub?.amount || 0), 0);

  const mrr = currentSubscriptions
    .filter((sub) => {
      const status = sub?.status?.toLowerCase();
      return status === "active" || status === "past due";
    })
    .reduce(
      (sum, sub) =>
        sum +
        (sub?.billingCycle?.toLowerCase() === "monthly"
          ? sub?.amount || 0
          : (sub?.amount || 0) / 12),
      0
    );

  const activeSubscriptions = currentSubscriptions.filter(
    (sub) => sub?.status?.toLowerCase() === "active"
  ).length;
  const totalSubs = currentSubscriptions.length || 1; // Prevent division by zero
  const churnRate = (
    (currentSubscriptions.filter(
      (sub) => sub?.status?.toLowerCase() === "cancelled"
    ).length /
      totalSubs) *
    100
  ).toFixed(1);

  return (
    <AdminPageLayout
      title="Subscription Management"
      subtitle="Monitor and manage all customer subscriptions"
      actions={
        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors shadow-sm"
          >
            <RefreshCw
              size={20}
              className={`text-gray-500 dark:text-gray-400 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
          </button>
          <button
            onClick={() => {
              setSelectedSubscription(null); // Or handle new subscription creation differently
              // For now, maybe just show a message or reuse the modal if it supported creation
              alert(
                "To add a subscription, please use the User Management page to assign a plan to a user."
              );
            }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium"
          >
            <Plus size={18} />
            <span>Add Subscription</span>
          </button>
        </div>
      }
    >
      <div className="">
        {/* Stats Cards */}
        <div className="flex items-center flex-wrap gap-4">
          <StatCard
            title="Active Subscriptions"
            value={activeSubscriptions}
            change="+12%"
            isPositive={true}
            icon={<CheckCircle size={24} />}
            iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
          />
          <StatCard
            title="Monthly Revenue"
            value={`₹${mrr.toFixed(2)}`}
            change="+8.5%"
            isPositive={true}
            icon={<DollarSign size={24} />}
            iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
          />
          <StatCard
            title="Total Billed"
            value={`₹${allTimeRevenue.toFixed(2)}`}
            change=""
            isPositive={true}
            icon={<CreditCard size={24} />}
            iconClassName="text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400"
          />
          <StatCard
            title="Churn Rate"
            value={`${churnRate}%`}
            change="+2.1%"
            isPositive={false}
            icon={<TrendingUp size={24} />}
            iconClassName="text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400"
          />
          <StatCard
            title="Avg. Revenue/User"
            value={`₹${(totalRevenue / activeSubscriptions || 0).toFixed(2)}`}
            change="+3.2%"
            isPositive={true}
            icon={<BarChart2 size={24} />}
            iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
          />
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-6">
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Revenue Overview
              </h2>
              <select className="text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
                <option>Last 30 days</option>
                <option>Last 90 days</option>
                <option>This year</option>
              </select>
            </div>
            <div className="h-64">
              <RevenueGrowthChart subscriptions={subscriptions} />
            </div>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl p-4 border border-gray-200 dark:border-zinc-800 shadow-sm">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-6">
              Subscription Status
            </h2>
            <div className="h-56">
              <SubscriptionUsageChart subscriptions={subscriptions} />
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm mt-4 overflow-hidden">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400 text-sm">
                <AlertCircle size={16} />
                <p>{error}</p>
              </div>
            </div>
          )}

          <div className="p-3 border-b border-gray-200 dark:border-zinc-800 flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search
                className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search subscriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-2 ml-auto">
              <div className="relative">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-2 py-1.5 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none pr-6"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Past Due">Past Due</option>
                  <option value="Trialing">Trialing</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-gray-500 dark:text-gray-400">
                  <svg
                    className="fill-current h-3 w-3"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>

              <div className="relative">
                <select
                  value={filterPlan}
                  onChange={(e) => {
                    setFilterPlan(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1.5 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none pr-6"
                >
                  <option value="All">All Plans</option>
                  <option value="Free">Free</option>
                  <option value="Starter">Starter</option>
                  <option value="Business">Business</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-gray-500 dark:text-gray-400">
                  <svg
                    className="fill-current h-3 w-3"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>

              <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-2.5 py-1 rounded-md text-sm transition-all ${
                    viewMode === "table"
                      ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                      : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Table
                </button>
                <button
                  onClick={() => setViewMode("card")}
                  className={`px-2.5 py-1 rounded-md text-sm transition-all ${
                    viewMode === "card"
                      ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                      : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Cards
                </button>
              </div>
            </div>
          </div>

          {viewMode === "table" ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-zinc-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Plan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Next Billing
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Usage
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                  {paginatedSubscriptions.map((subscription) => (
                    <tr
                      key={subscription.id}
                      className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                      <td className="px-3 py-2 whitespace-nowrap truncate">
                        <div className="flex items-center">
                          <CustomAvatar
                            user={{
                              name: subscription.user,
                              email: subscription.email,
                              avatar: subscription.avatar,
                            }}
                            size="xs"
                          />
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[10rem]">
                              {subscription.user}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[12rem]">
                              {subscription.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap truncate">
                        <div className="flex items-center">
                          {getPlanIcon(subscription?.plan)}
                          <span
                            className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(
                              subscription?.plan
                            )}`}
                          >
                            {capitalizeFirstLetter(
                              subscription?.plan || "free"
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(subscription.status)}
                          <span className="text-sm text-gray-900 dark:text-white">
                            {capitalizeFirstLetter(subscription.status)}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            ₹{subscription.amount}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            per {subscription.billingCycle.toLowerCase()}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap truncate">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 bg-gray-100 dark:bg-zinc-800 rounded text-xs font-medium text-gray-600 dark:text-gray-300">
                            {getPaymentMethodIcon(subscription.paymentMethod)}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDateShort(subscription.lastPayment)}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(subscription.nextBilling)}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <div className="w-24 bg-gray-200 dark:bg-zinc-700 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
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
                          />
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {(
                            (subscription.tokensUsed /
                              subscription.tokensAllocated) *
                            100
                          ).toFixed(0)}
                          % used
                        </div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleUpdateSubscription(subscription)}
                          className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mr-2"
                        >
                          <MoreVertical size={16} />
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteSubscription(subscription.id)
                          }
                          className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                        >
                          <XCircle size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedSubscriptions.map((subscription) => (
                <div
                  key={subscription.id}
                  className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4 hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => navigate(`/admin/user/${subscription.userId}`)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                      <CustomAvatar
                        user={{
                          name: subscription.user,
                          email: subscription.email,
                          avatar: subscription.avatar,
                        }}
                        size="xs"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {subscription.user}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {subscription.email}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(
                        subscription?.plan
                      )}`}
                    >
                      {capitalizeFirstLetter(subscription?.plan || "free")}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Status
                      </span>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(subscription.status)}
                        <span className="text-gray-900 dark:text-white font-medium">
                          {capitalizeFirstLetter(subscription.status)}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Amount
                      </span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        ₹{subscription.amount}{" "}
                        <span className="text-gray-400 font-normal">
                          / {subscription.billingCycle}
                        </span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Next Billing
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {formatDate(subscription.nextBilling)}
                      </span>
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500 dark:text-gray-400">
                          Usage
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {(
                            (subscription.tokensUsed /
                              subscription.tokensAllocated) *
                            100
                          ).toFixed(0)}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 dark:bg-zinc-800 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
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
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="bg-white dark:bg-zinc-900 px-4 py-3 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Showing{" "}
              <span className="font-medium">
                {(currentPage - 1) * subscriptionsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(
                  currentPage * subscriptionsPerPage,
                  filteredSubscriptions.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium">
                {filteredSubscriptions.length}
              </span>{" "}
              results
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-200 dark:border-zinc-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-200 dark:border-zinc-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <SubscriptionUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        subscription={selectedSubscription}
        onUpdate={handleUpdateSuccess}
      />
    </AdminPageLayout>
  );
};

export default SubscriptionManagement;
