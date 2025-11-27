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
  CheckCircle,
  XCircle,
  AlertTriangle,
  Grid
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { CSVLink } from "react-csv";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";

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
        <User className="text-gray-500 dark:text-gray-400" size={16} />
      )
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      active: "bg-green-500",
      inactive: "bg-yellow-500",
      suspended: "bg-red-500",
    };
    return colors[status?.toLowerCase()] || "bg-gray-500";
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
      "bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200"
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

  // User Card Component
  const UserCard = ({ user }) => (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-5 hover:shadow-lg transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <CustomAvatar user={user?.name || user?.email} size="xs" />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              {user.name}
              {user.role === "admin" && (
                <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                  Admin
                </span>
              )}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {user.email}
            </p>
          </div>
        </div>
        <div className="flex space-x-1">
          <button
            onClick={() => openEditModal(user)}
            className="p-2 text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => openDeleteModal(user)}
            className="p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <span className="text-xs text-gray-500 dark:text-gray-400">Plan</span>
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
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Status
          </span>
          <div className="flex items-center mt-2">
            <div
              className={`w-2.5 h-2.5 rounded-full ${getStatusColor(
                user.subscription?.status || "active"
              )}`}
            ></div>
            <span className="ml-2 text-sm text-gray-900 dark:text-white">
              {capitalizeFirstLetter(user.subscription?.status || "active")}
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Joined
          </span>
          <p className="mt-2 text-sm text-gray-900 dark:text-white">
            {formatDate(user.createdAt)}
          </p>
        </div>

        <div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Last Active
          </span>
          <p className="mt-2 text-sm text-gray-900 dark:text-white">
            {user.lastLogin ? formatDate(user.lastLogin) : "Never"}
          </p>
        </div>
      </div>

      <div className="flex gap-2 pt-4 border-t border-gray-100 dark:border-zinc-800">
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
    <AdminPageLayout
      title="User Management"
      subtitle={`Manage and monitor all DevPlex AI users (${stats.total} total)`}
      actions={
        <div className="flex gap-3">
            {selectedUsers.length > 0 && (
              <button
                onClick={openBulkActionsModal}
                className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium"
              >
                <Sliders size={18} className="mr-2" />
                Bulk Actions ({selectedUsers.length})
              </button>
            )}
            <button
              onClick={() => openAddUserModal()}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium"
            >
              <UserPlus size={18} className="mr-2" />
              Add User
            </button>
        </div>
      }
    >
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.total}
            icon={<Users size={24} />}
            iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
          />
          <StatCard
            title="Active Users"
            value={stats.active}
            icon={<Activity size={24} />}
            iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
          />
          <StatCard
            title="Paid Users"
            value={stats.paid}
            icon={<CreditCard size={24} />}
            iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
          />
          <StatCard
            title="Administrators"
            value={stats.admins}
            icon={<Shield size={24} />}
            iconClassName="text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10 dark:text-yellow-400"
          />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-6">
              Plan Distribution
            </h3>
            <div className="h-64">
               <PlanUsageChart users={allUsers} />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-6">
              User Growth
            </h3>
            <div className="h-64">
               <UserGrowthChart users={allUsers} />
            </div>
          </div>
      </div>

      {/* Filters and Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm mt-6 overflow-hidden">
         <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex flex-col lg:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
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
                className="w-full pl-10 text-sm pr-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-2">
               <select
                value={filterPlan}
                onChange={(e) => {
                  setFilterPlan(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-4 py-2 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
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
                className="px-4 py-2 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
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
                className="px-4 py-2 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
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
                className="px-4 py-2 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                {USERS_PER_PAGE_OPTIONS.map((num) => (
                  <option key={num} value={num}>
                    {num} per page
                  </option>
                ))}
              </select>

              <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
                  <button
                     onClick={() => setViewMode("table")}
                     className={`p-1.5 rounded-md transition-all ${
                        viewMode === "table"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     <List size={16} />
                  </button>
                  <button
                     onClick={() => setViewMode("grid")}
                     className={`p-1.5 rounded-md transition-all ${
                        viewMode === "grid"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     <Grid size={16} />
                  </button>
               </div>
            </div>
         </div>
         
         {/* Table Content */}
         {viewMode === "table" ? (
             <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-zinc-800/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        <input
                          type="checkbox"
                          checked={selectedUsers.length === currentUsers.length && currentUsers.length > 0}
                          onChange={toggleSelectAll}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                        onClick={() => requestSort("name")}
                      >
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Plan
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                        onClick={() => requestSort("createdAt")}
                      >
                        Joined
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                    {currentUsers.map((user) => (
                      <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(user._id)}
                            onChange={() => toggleUserSelection(user._id)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <CustomAvatar user={user?.name || user?.email} size="xs" />
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {user.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.role === "admin"
                                ? "bg-purple-100 text-purple-800 dark:bg-purple-500/10 dark:text-purple-400"
                                : "bg-gray-100 text-gray-800 dark:bg-zinc-800 dark:text-gray-400"
                            }`}
                          >
                            {capitalizeFirstLetter(user.role)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getPlanIcon(user.subscription?.plan || "free")}
                            <span
                              className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPlanColor(
                                user.subscription?.plan || "free"
                              )}`}
                            >
                              {capitalizeFirstLetter(
                                user.subscription?.plan || "free"
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.subscription?.status === "active"
                                ? "bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400"
                                : user.subscription?.status === "inactive"
                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-400"
                                : "bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-400"
                            }`}
                          >
                            {capitalizeFirstLetter(
                              user.subscription?.status || "active"
                            )}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => openEditModal(user)}
                              className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 p-1 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => openDeleteModal(user)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 hover:bg-red-50 dark:hover:bg-red-500/10 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
         ) : (
             <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentUsers.map((user) => (
                   <UserCard key={user._id} user={user} />
                ))}
             </div>
         )}

         {/* Pagination */}
         <div className="bg-white dark:bg-zinc-900 px-6 py-4 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="text-sm text-gray-500 dark:text-gray-400">
               Showing <span className="font-medium">{indexOfFirstUser + 1}</span> to{" "}
               <span className="font-medium">
                  {Math.min(indexOfLastUser, filteredUsers.length)}
               </span>{" "}
               of <span className="font-medium">{filteredUsers.length}</span> results
            </div>
            <div className="flex gap-2">
               <button
                  onClick={prevPage}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg border ${
                     currentPage === 1
                        ? "border-gray-200 text-gray-300 dark:border-zinc-800 dark:text-zinc-700 cursor-not-allowed"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800"
                  }`}
               >
                  <ChevronLeft size={20} />
               </button>
               <button
                  onClick={nextPage}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg border ${
                     currentPage === totalPages
                        ? "border-gray-200 text-gray-300 dark:border-zinc-800 dark:text-zinc-700 cursor-not-allowed"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800"
                  }`}
               >
                  <ChevronRight size={20} />
               </button>
            </div>
         </div>
      </div>
    </AdminPageLayout>
  );
};

export default UserManagement;
