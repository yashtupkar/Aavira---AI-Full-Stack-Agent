import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  User,
  Mail,
  Calendar,
  Shield,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Download,
  ExternalLink,
  Zap,
  Crown,
  Gem,
  Activity,
  DollarSign
} from 'lucide-react';
import AdminPageLayout from '../../components/AdminComponents/AdminPageLayout';
import CustomAvatar from '../../components/globalComponents/CustomAvatar';
import StatCard from '../../components/AdminComponents/StatCard';
import { toast } from 'react-hot-toast';

const AdminUserDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const config = {
          headers: { Authorization: `Bearer ${token}` },
        };

        // Fetch user basic details
        const userResponse = await axios.get(`${apiURL}/api/user/${userId}`, config);
        setUser(userResponse.data.data);

        // Fetch payment history
        const historyResponse = await axios.get(`${apiURL}/api/subscription/user/${userId}/payment-history`, config);
        setPaymentHistory(historyResponse.data.data);

      } catch (err) {
        console.error("Error fetching user details:", err);
        setError("Failed to load user details");
        toast.error("Failed to load user details");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserDetails();
    }
  }, [userId, apiURL]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getPlanIcon = (plan) => {
    switch (plan?.toLowerCase()) {
      case "enterprise":
        return <Crown className="text-yellow-500" size={20} />;
      case "business":
        return <Gem className="text-purple-500" size={20} />;
      case "starter":
        return <Zap className="text-blue-500" size={20} />;
      default:
        return <User className="text-gray-500" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active": return "text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400";
      case "cancelled": return "text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400";
      case "past_due": return "text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10 dark:text-yellow-400";
      default: return "text-gray-600 bg-gray-50 dark:bg-gray-500/10 dark:text-gray-400";
    }
  };

  if (loading) {
    return (
      <AdminPageLayout title="User Details" subtitle="Loading user information...">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </AdminPageLayout>
    );
  }

  if (error || !user) {
    return (
      <AdminPageLayout title="User Details" subtitle="Error loading user">
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <AlertCircle size={48} className="text-red-500 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">User Not Found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error || "The requested user could not be found."}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </AdminPageLayout>
    );
  }

  const totalSpent = paymentHistory.reduce((sum, payment) => sum + (payment.amount || 0), 0) / 100;
  const subscription = user.subscription || {};

  return (
    <AdminPageLayout
      title="User Details"
      subtitle={`Viewing details for ${user.name}`}
      actions={
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      }
    >
      {/* User Profile Header */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <CustomAvatar
            user={user.name}
            size="xl"
            className="w-24 h-24 text-3xl"
          />
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {user.name}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  user.role === "admin"
                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300"
                    : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                }`}
              >
                {user.role?.toUpperCase()}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  user.isAccountVerified
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                    : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                }`}
              >
                {user.isAccountVerified ? "VERIFIED" : "UNVERIFIED"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Mail size={16} />
                {user.email}
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                Last Active:{" "}
                {user.lastLogin
                  ? new Date(user.lastLogin).toLocaleDateString()
                  : "Never"}
              </div>
              <div className="flex items-center gap-2">
                <Shield size={16} />
                ID: {user._id}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="flex items-center flex-wrap gap-4 mb-6">
        <StatCard
          title="Total Spent"
          value={`₹${totalSpent.toFixed(2)}`}
          icon={<DollarSign size={24} />}
          iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
        />
        <StatCard
          title="Current Plan"
          value={
            subscription.plan
              ? subscription.plan.charAt(0).toUpperCase() +
                subscription.plan.slice(1)
              : "Free"
          }
          icon={getPlanIcon(subscription.plan)}
          iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
        />
        <StatCard
          title="Tokens Used"
          value={`${(
            (subscription.tokensUsed / (subscription.tokensAllocated || 1)) *
            100
          ).toFixed(1)}%`}
          subtitle={`${subscription.tokensUsed?.toLocaleString()} / ${subscription.tokensAllocated?.toLocaleString()}`}
          icon={<Activity size={24} />}
          iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
        />
        <StatCard
          title="Subscription Status"
          value={subscription.status?.toUpperCase() || "INACTIVE"}
          icon={<CheckCircle size={24} />}
          iconClassName={getStatusColor(subscription.status)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscription Details */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm h-fit">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <CreditCard size={20} className="text-indigo-600" />
            Subscription Details
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between py-3 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-gray-500 dark:text-gray-400">
                Current Plan
              </span>
              <span className="font-medium text-gray-900 dark:text-white capitalize">
                {subscription.plan || "Free"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-gray-500 dark:text-gray-400">Status</span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                  subscription.status === "active"
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {subscription.status || "Inactive"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-gray-500 dark:text-gray-400">
                Billing Cycle
              </span>
              <span className="font-medium text-gray-900 dark:text-white capitalize">
                {subscription.billingCycle || "Monthly"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-gray-500 dark:text-gray-400">
                Subscribed At
              </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {subscription.subscribedAt
                  ? new Date(subscription.subscribedAt).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-gray-500 dark:text-gray-400">
                Next Billing
              </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {subscription.expiresAt
                  ? new Date(subscription.expiresAt).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-500 dark:text-gray-400">Amount</span>
              <span className="font-medium text-gray-900 dark:text-white">
                ₹{(subscription.amount || 0) / 100}
              </span>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock size={20} className="text-indigo-600" />
            Payment History
          </h2>

          {paymentHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-zinc-800 dark:text-gray-400">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Plan</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map((payment) => (
                    <tr
                      key={payment.id}
                      className="bg-white border-b dark:bg-zinc-900 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        {formatDate(payment.date)}
                      </td>
                      <td className="px-6 py-4 capitalize">{payment.plan}</td>
                      <td className="px-6 py-4">
                        ₹{(payment.amount / 100).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1">
                          <Download size={14} />
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No payment history found for this user.
            </div>
          )}
        </div>
      </div>
    </AdminPageLayout>
  );
};

export default AdminUserDetails;
