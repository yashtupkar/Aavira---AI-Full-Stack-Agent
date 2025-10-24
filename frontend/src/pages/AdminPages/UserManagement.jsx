import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Crown,
  User,
  ChevronLeft,
  ChevronRight,
  Zap,
  Loader2,
  ShieldUser,
  Download,
  RefreshCw,
  Shield,
  List,
  Gem,
  Users,
  Activity,
  CreditCard,
  UserPlus,
  Sliders,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { CSVLink } from "react-csv";

import UserUpdateModal from "../../components/AdminComponents/modals/UserUpdateModal";
import UserDeleteModal from "../../components/AdminComponents/modals/UserDeleteModal";
import UserBulkActionsModal from "../../components/AdminComponents/modals/UserBulkActionModal";
import PlanUsageChart from "../../components/AdminComponents/PlanUsageChart";
import UserGrowthChart from "../../components/AdminComponents/UserGrowthChart";
import CustomAvatar from "../../components/globalComponents/CustomAvatar";
import UserAddModal from "../../components/AdminComponents/modals/UserAddModal";

// Constants
const USERS_PER_PAGE_OPTIONS = [6, 12, 24, 48, 60];
const PLAN_OPTIONS = ["All Plans", "Free", "Starter", "Business", "Enterprise"];
const STATUS_OPTIONS = ["All Status", "Active", "Inactive", "Suspended"];
const ROLE_OPTIONS = ["All Roles", "User", "Admin"];

const UserManagement = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;

  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPlan, setFilterPlan] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterRole, setFilterRole] = useState("All");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [allUsers, setAllUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usersPerPage, setUsersPerPage] = useState(12);
  const [viewMode, setViewMode] = useState("table");
  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc",
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
    free: 0,
    paid: 0,
    admins: 0,
  });

  // Modal states
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBulkActionsModalOpen, setIsBulkActionsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Fetch all users
  const fetchAllUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${apiURL}/api/fetch-all-users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const users = response.data.data || [];
      setAllUsers(users);

      // Calculate stats
      const userStats = {
        total: users.length,
        active: users.filter(
          (u) => u.subscription?.status?.toLowerCase() === "active"
        ).length,
        inactive: users.filter(
          (u) => u.subscription?.status?.toLowerCase() === "inactive"
        ).length,
        suspended: users.filter(
          (u) => u.subscription?.status?.toLowerCase() === "suspended"
        ).length,
        free: users.filter(
          (u) => u.subscription?.plan?.toLowerCase() === "free"
        ).length,
        paid: users.filter((u) => {
          const plan = u.subscription?.plan?.toLowerCase();
          return ["starter", "enterprise", "business"].includes(plan);
        }).length,
        admins: users.filter((u) => u.role === "admin").length,
      };
      setStats(userStats);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users. Please try again.");
      setAllUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [apiURL]);

  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  // Utility functions
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const capitalizeFirstLetter = (string) => {
    if (!string) return "";
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  // Sorting
  const requestSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedUsers = useMemo(() => {
    return [...allUsers].sort((a, b) => {
      const getNestedValue = (obj, path) => {
        return path.split(".").reduce((value, key) => value?.[key], obj);
      };

      const aValue = getNestedValue(a, sortConfig.key);
      const bValue = getNestedValue(b, sortConfig.key);

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [allUsers, sortConfig]);

  // Filtering
  const filteredUsers = useMemo(() => {
    return sortedUsers.filter((user) => {
      if (!user) return false;

      const matchesSearch =
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user._id?.toLowerCase().includes(searchTerm.toLowerCase());

      const userPlan = user.subscription?.plan || "free";
      const userStatus = user.subscription?.status?.toLowerCase() || "active";
      const userRole = user.role || "user";

      const matchesPlan =
        filterPlan === "All" || userPlan === filterPlan.toLowerCase();
      const matchesStatus =
        filterStatus === "All" || userStatus === filterStatus.toLowerCase();
      const matchesRole =
        filterRole === "All" || userRole === filterRole.toLowerCase();

      return matchesSearch && matchesPlan && matchesStatus && matchesRole;
    });
  }, [sortedUsers, searchTerm, filterPlan, filterStatus, filterRole]);

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  // User selection
  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedUsers(
      selectedUsers.length === currentUsers.length
        ? []
        : currentUsers.map((user) => user._id)
    );
  };

  // UI helper functions
  const getPlanIcon = (plan) => {
    const icons = {
      enterprise: (
        <Crown className="text-yellow-500 dark:text-yellow-400" size={16} />
      ),
      starter: <Zap className="text-blue-500 dark:text-blue-400" size={16} />,
      business: (
        <Gem className="text-purple-500 dark:text-purple-400" size={16} />
      ),
    };
    return (
      icons[plan?.toLowerCase()] || (
        <User className="text-zinc-500 dark:text-zinc-400" size={16} />
      )
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      active: "bg-green-500",
      inactive: "bg-yellow-500",
      suspended: "bg-red-500",
    };
    return colors[status?.toLowerCase()] || "bg-zinc-500";
  };

  const getPlanColor = (plan) => {
    const colors = {
      enterprise:
        "bg-yellow-100 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-200",
      business:
        "bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200",
      starter: "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200",
    };
    return (
      colors[plan?.toLowerCase()] ||
      "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
    );
  };

  // Modal handlers
  const openEditModal = (user) => {
    setCurrentUser(user);
    setIsEditModalOpen(true);
  };
   const openAddUserModal = () => {
  
     setIsAddUserModalOpen(true);
   };

  const openDeleteModal = (user) => {
    setCurrentUser(user);
    setIsDeleteModalOpen(true);
  };

  const openBulkActionsModal = () => {
    if (selectedUsers.length === 0) {
      toast.error("Please select users first");
      return;
    }
    setIsBulkActionsModalOpen(true);
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setIsBulkActionsModalOpen(false);
    setIsAddUserModalOpen(false);
    setCurrentUser(null);
  };

  // CRUD operations
  const deleteUser = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiURL}/api/delete-user/${currentUser._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("User deleted successfully");
      fetchAllUsers();
      closeModal();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };

  const promoteToAdmin = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/${userId}/promote`,
        { role: "admin" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("User promoted to admin");
      fetchAllUsers();
    } catch (error) {
      console.error("Error promoting user:", error);
      toast.error("Failed to promote user");
    }
  };

  const demoteToUser = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/${userId}/demote`,
        { role: "user" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("User demoted to regular user");
      fetchAllUsers();
    } catch (error) {
      console.error("Error demoting user:", error);
      toast.error("Failed to demote user");
    }
  };

  const bulkDeleteUsers = async () => {
    if (selectedUsers.length === 0) return;

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${apiURL}/api/users/bulk-delete`,
        { userIds: selectedUsers },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`${selectedUsers.length} users deleted successfully`);
      setSelectedUsers([]);
      fetchAllUsers();
      closeModal();
    } catch (error) {
      console.error("Error deleting users:", error);
      toast.error("Failed to delete users");
    }
  };

  const bulkUpdateStatus = async (status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/bulk-update-status`,
        { userIds: selectedUsers, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`${selectedUsers.length} users updated to ${status}`);
      setSelectedUsers([]);
      fetchAllUsers();
      closeModal();
    } catch (error) {
      console.error("Error updating users:", error);
      toast.error("Failed to update users");
    }
  };

  const bulkUpdatePlan = async (plan) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/bulk-update-plan`,
        { userIds: selectedUsers, plan },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`${selectedUsers.length} users updated to ${plan} plan`);
      setSelectedUsers([]);
      fetchAllUsers();
      closeModal();
    } catch (error) {
      console.error("Error updating users:", error);
      toast.error("Failed to update users");
    }
  };

  const suspendUser = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/${userId}/suspend`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("User suspended");
      fetchAllUsers();
    } catch (error) {
      console.error("Error suspending user:", error);
      toast.error("Failed to suspend user");
    }
  };

  const unsuspendUser = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/${userId}/unsuspend`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("User unsuspended");
      fetchAllUsers();
    } catch (error) {
      console.error("Error unsuspending user:", error);
      toast.error("Failed to unsuspend user");
    }
  };

  const resetPassword = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${apiURL}/api/users/${userId}/reset-password`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Password reset email sent");
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("Failed to reset password");
    }
  };

  // Export component
  const ExportButton = () => (
    <CSVLink
      data={filteredUsers}
      headers={[
        { label: "ID", key: "_id" },
        { label: "Name", key: "name" },
        { label: "Email", key: "email" },
        { label: "Role", key: "role" },
        { label: "Plan", key: "subscription.plan" },
        { label: "Status", key: "subscription.status" },
        { label: "Created At", key: "createdAt" },
        { label: "Last Login", key: "lastLogin" },
      ]}
      filename={`users-export-${new Date().toISOString()}.csv`}
      className="flex items-center text-sm px-3 py-2 bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-600 transition-colors"
    >
      <Download size={16} className="mr-2" />
      Export
    </CSVLink>
  );

  // Stats Card Component
  const StatsCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{title}</p>
          <h3 className="text-3xl font-bold text-zinc-900 dark:text-white mt-2">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  // User Card Component
  const UserCard = ({ user }) => (
    <div className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 p-5 hover:shadow-lg transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <CustomAvatar user={user?.name || user?.email} />
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
              {user.name}
              {user.role === "admin" && (
                <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                  Admin
                </span>
              )}
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {user.email}
            </p>
          </div>
        </div>
        <div className="flex space-x-1">
          <button
            onClick={() => openEditModal(user)}
            className="p-2 text-zinc-400 hover:text-purple-500 dark:hover:text-purple-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => openDeleteModal(user)}
            className="p-2 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Plan</span>
          <div className="flex items-center mt-2">
            {getPlanIcon(user.subscription?.plan || "free")}
            <span
              className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${getPlanColor(
                user.subscription?.plan || "free"
              )}`}
            >
              {capitalizeFirstLetter(user.subscription?.plan || "free")}
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Status
          </span>
          <div className="flex items-center mt-2">
            <div
              className={`w-2.5 h-2.5 rounded-full ${getStatusColor(
                user.subscription?.status || "active"
              )}`}
            ></div>
            <span className="ml-2 text-sm text-zinc-900 dark:text-white">
              {capitalizeFirstLetter(user.subscription?.status || "active")}
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Joined
          </span>
          <p className="mt-2 text-sm text-zinc-900 dark:text-white">
            {formatDate(user.createdAt)}
          </p>
        </div>

        <div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Last Active
          </span>
          <p className="mt-2 text-sm text-zinc-900 dark:text-white">
            {user.lastLogin ? formatDate(user.lastLogin) : "Never"}
          </p>
        </div>
      </div>

      <div className="flex gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-700">
        <button
          onClick={() =>
            user.role === "admin"
              ? demoteToUser(user._id)
              : promoteToAdmin(user._id)
          }
          className={`flex-1 px-3 py-2 text-xs rounded-lg font-medium transition-colors ${
            user.role === "admin"
              ? "bg-yellow-100 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-900"
              : "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900"
          }`}
        >
          {user.role === "admin" ? "Demote" : "Promote"}
        </button>

        <button
          onClick={() =>
            user.subscription?.status === "suspended"
              ? unsuspendUser(user._id)
              : suspendUser(user._id)
          }
          className={`flex-1 px-3 py-2 text-xs rounded-lg font-medium transition-colors ${
            user.subscription?.status === "suspended"
              ? "bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-900"
              : "bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-900"
          }`}
        >
          {user.subscription?.status === "suspended" ? "Unsuspend" : "Suspend"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Modals */}
        <UserUpdateModal
          isOpen={isEditModalOpen}
          onClose={closeModal}
          userData={currentUser}
          onUpdate={fetchAllUsers}
        />

        <UserAddModal isOpen={isAddUserModalOpen} onClose={closeModal} />

        <UserDeleteModal
          isOpen={isDeleteModalOpen}
          onClose={closeModal}
          user={currentUser}
          onDelete={deleteUser}
        />

        <UserBulkActionsModal
          isOpen={isBulkActionsModalOpen}
          onClose={closeModal}
          selectedCount={selectedUsers.length}
          onDelete={bulkDeleteUsers}
          onUpdateStatus={bulkUpdateStatus}
          onUpdatePlan={bulkUpdatePlan}
        />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
              User Management
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 mt-2">
              Manage and monitor all DevPlex AI users ({stats.total} total)
            </p>
          </div>
          <div className="flex gap-3">
            {selectedUsers.length > 0 && (
              <button
                onClick={openBulkActionsModal}
                className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <Sliders size={18} className="mr-2" />
                Bulk Actions ({selectedUsers.length})
              </button>
            )}
            <button
              onClick={() => openAddUserModal()}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
            >
              <UserPlus size={18} className="mr-2" />
              Add User
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Users"
            value={stats.total}
            icon={Users}
            color="bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400"
          />
          <StatsCard
            title="Active Users"
            value={stats.active}
            icon={Activity}
            color="bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400"
          />
          <StatsCard
            title="Paid Users"
            value={stats.paid}
            icon={CreditCard}
            color="bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400"
          />
          <StatsCard
            title="Administrators"
            value={stats.admins}
            icon={Shield}
            color="bg-yellow-100 dark:bg-yellow-950 text-yellow-600 dark:text-yellow-400"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">
              Plan Distribution
            </h3>
            <PlanUsageChart users={allUsers} />
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">
              User Growth
            </h3>
            <UserGrowthChart users={allUsers} />
          </div>
        </div>

        {/* Filters and Table */}
        <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700 shadow-sm">
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 text-sm pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={filterPlan}
                onChange={(e) => {
                  setFilterPlan(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {PLAN_OPTIONS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <select
                value={filterRole}
                onChange={(e) => {
                  setFilterRole(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>

              <select
                value={usersPerPage}
                onChange={(e) => setUsersPerPage(Number(e.target.value))}
                className="px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {USERS_PER_PAGE_OPTIONS.map((num) => (
                  <option key={num} value={num}>
                    {num} per page
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() =>
                  setViewMode(viewMode === "table" ? "card" : "table")
                }
                className="flex text-sm items-center px-3 py-2 bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-600 transition-colors"
                title={
                  viewMode === "table"
                    ? "Switch to card view"
                    : "Switch to table view"
                }
              >
                {viewMode === "table" ? (
                  <>
                    <CreditCard size={16} className="mr-2" />
                    Cards
                  </>
                ) : (
                  <>
                    <List size={16} className="mr-2" />
                    Table
                  </>
                )}
              </button>

              <ExportButton />

              <button
                onClick={fetchAllUsers}
                className="p-2 text-zinc-400 hover:text-purple-500 dark:hover:text-purple-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="animate-spin text-purple-500" size={40} />
            </div>
          ) : (
            <>
              {/* Table View */}
              {viewMode === "table" ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
                    <thead className="bg-zinc-50 dark:bg-zinc-900">
                      <tr>
                        <th className="px-6 py-3 text-left">
                          <input
                            type="checkbox"
                            checked={
                              selectedUsers.length === currentUsers.length &&
                              currentUsers.length > 0
                            }
                            onChange={toggleSelectAll}
                            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-zinc-300 dark:border-zinc-600 rounded"
                          />
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider cursor-pointer hover:text-purple-600 dark:hover:text-purple-400"
                          onClick={() => requestSort("name")}
                        >
                          <div className="flex items-center gap-1">
                            User
                            {sortConfig.key === "name" && (
                              <span>
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider cursor-pointer hover:text-purple-600 dark:hover:text-purple-400"
                          onClick={() => requestSort("role")}
                        >
                          <div className="flex items-center gap-1">
                            Role
                            {sortConfig.key === "role" && (
                              <span>
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider cursor-pointer hover:text-purple-600 dark:hover:text-purple-400"
                          onClick={() => requestSort("subscription.plan")}
                        >
                          <div className="flex items-center gap-1">
                            Plan
                            {sortConfig.key === "subscription.plan" && (
                              <span>
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider cursor-pointer hover:text-purple-600 dark:hover:text-purple-400"
                          onClick={() => requestSort("subscription.status")}
                        >
                          <div className="flex items-center gap-1">
                            Status
                            {sortConfig.key === "subscription.status" && (
                              <span>
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th
                          className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider cursor-pointer hover:text-purple-600 dark:hover:text-purple-400"
                          onClick={() => requestSort("createdAt")}
                        >
                          <div className="flex items-center gap-1">
                            Joined
                            {sortConfig.key === "createdAt" && (
                              <span>
                                {sortConfig.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-700">
                      {currentUsers.length > 0 ? (
                        currentUsers.map((user) => (
                          <tr
                            key={user._id}
                            className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <input
                                type="checkbox"
                                checked={selectedUsers.includes(user._id)}
                                onChange={() => toggleUserSelection(user._id)}
                                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-zinc-300 dark:border-zinc-600 rounded"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="flex-shrink-0">
                                  <CustomAvatar
                                    user={user?.name || user?.email}
                                  />
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-zinc-900 dark:text-white flex items-center gap-2">
                                    {user.name}
                                    {user.role === "admin" && (
                                      <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 text-xs rounded-full font-medium">
                                        Admin
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-sm text-zinc-500 dark:text-zinc-400">
                                    {user.email}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg ${
                                  user.role === "admin"
                                    ? "bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-200"
                                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                                }`}
                              >
                                {user.role === "admin" ? (
                                  <ShieldUser size={14} />
                                ) : (
                                  <User size={14} />
                                )}
                                {capitalizeFirstLetter(user.role)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {getPlanIcon(user.subscription?.plan || "free")}
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium ${getPlanColor(
                                    user.subscription?.plan || "free"
                                  )}`}
                                >
                                  {capitalizeFirstLetter(
                                    user.subscription?.plan || "free"
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-2.5 h-2.5 rounded-full ${getStatusColor(
                                    user.subscription?.status || "active"
                                  )}`}
                                ></div>
                                <span className="text-sm text-zinc-900 dark:text-white font-medium">
                                  {capitalizeFirstLetter(
                                    user.subscription?.status || "active"
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                              {formatDate(user.createdAt)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => openEditModal(user)}
                                  className="p-2 text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                                  title="Edit user"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => openDeleteModal(user)}
                                  className="p-2 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                                  title="Delete user"
                                >
                                  <Trash2 size={16} />
                                </button>
                                <div className="relative group">
                                  <button className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors">
                                    <MoreVertical size={16} />
                                  </button>
                                  <div className="absolute right-0 z-10 w-48 py-1 mt-1 bg-white dark:bg-zinc-800 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                    <button
                                      onClick={() =>
                                        user.role === "admin"
                                          ? demoteToUser(user._id)
                                          : promoteToAdmin(user._id)
                                      }
                                      className="block w-full text-left px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                                    >
                                      {user.role === "admin"
                                        ? "Demote to User"
                                        : "Promote to Admin"}
                                    </button>
                                    <button
                                      onClick={() =>
                                        user.subscription?.status ===
                                        "suspended"
                                          ? unsuspendUser(user._id)
                                          : suspendUser(user._id)
                                      }
                                      className="block w-full text-left px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                                    >
                                      {user.subscription?.status === "suspended"
                                        ? "Unsuspend Account"
                                        : "Suspend Account"}
                                    </button>
                                    <button
                                      onClick={() => resetPassword(user._id)}
                                      className="block w-full text-left px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                                    >
                                      Reset Password
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="7"
                            className="px-6 py-12 text-center text-sm text-zinc-500 dark:text-zinc-400"
                          >
                            <div className="flex flex-col items-center justify-center">
                              <Users
                                size={48}
                                className="text-zinc-300 dark:text-zinc-600 mb-3"
                              />
                              <p className="font-medium">
                                {filteredUsers.length === 0 &&
                                allUsers.length > 0
                                  ? "No users match your filters"
                                  : "No users found"}
                              </p>
                              <p className="text-xs mt-1">
                                {filteredUsers.length === 0 &&
                                allUsers.length > 0
                                  ? "Try adjusting your search or filters"
                                  : "Get started by adding your first user"}
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Card View */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentUsers.length > 0 ? (
                    currentUsers.map((user) => (
                      <UserCard key={user._id} user={user} />
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12">
                      <div className="flex flex-col items-center justify-center">
                        <Users
                          size={48}
                          className="text-zinc-300 dark:text-zinc-600 mb-3"
                        />
                        <p className="font-medium text-zinc-500 dark:text-zinc-400">
                          {filteredUsers.length === 0 && allUsers.length > 0
                            ? "No users match your filters"
                            : "No users found"}
                        </p>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                          {filteredUsers.length === 0 && allUsers.length > 0
                            ? "Try adjusting your search or filters"
                            : "Get started by adding your first user"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Pagination */}
              {filteredUsers.length > usersPerPage && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-700 gap-4">
                  <div className="text-sm text-zinc-600 dark:text-zinc-400">
                    Showing{" "}
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {indexOfFirstUser + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {Math.min(indexOfLastUser, filteredUsers.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {filteredUsers.length}
                    </span>{" "}
                    users
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className={`p-2 rounded-lg border transition-colors ${
                        currentPage === 1
                          ? "bg-zinc-50 dark:bg-zinc-900 text-zinc-300 dark:text-zinc-600 border-zinc-200 dark:border-zinc-700 cursor-not-allowed"
                          : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700"
                      }`}
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <div className="flex gap-1">
                      {Array.from(
                        { length: Math.min(totalPages, 5) },
                        (_, i) => {
                          let pageNumber;
                          if (totalPages <= 5) {
                            pageNumber = i + 1;
                          } else if (currentPage <= 3) {
                            pageNumber = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNumber = totalPages - 4 + i;
                          } else {
                            pageNumber = currentPage - 2 + i;
                          }

                          return (
                            <button
                              key={pageNumber}
                              onClick={() => paginate(pageNumber)}
                              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                                currentPage === pageNumber
                                  ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                                  : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700"
                              }`}
                            >
                              {pageNumber}
                            </button>
                          );
                        }
                      )}
                    </div>

                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className={`p-2 rounded-lg border transition-colors ${
                        currentPage === totalPages
                          ? "bg-zinc-50 dark:bg-zinc-900 text-zinc-300 dark:text-zinc-600 border-zinc-200 dark:border-zinc-700 cursor-not-allowed"
                          : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700"
                      }`}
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

export default UserManagement;
