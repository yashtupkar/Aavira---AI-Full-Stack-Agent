import React, { useEffect, useState, useMemo } from "react";
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Mail,
  Crown,
  User,
  ChevronLeft,
  ChevronRight,
  Zap,
  Diamond,
  Loader2,
  X,
  Check,
  ShieldUser,
  Download,
  Upload,
  RefreshCw,
  Shield,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  BarChart2,
  CreditCard,
  Calendar,
  UserPlus,
  Users,
  Activity,
  Sliders,
  Bell,
  BellOff,
  List,
  Gem
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import Avatar from "boring-avatars";
import UserUpdateModal from "../../components/AdminComponents/modals/UserUpdateModal";
import UserDeleteModal from "../../components/AdminComponents/modals/UserDeleteModal";
import { CSVLink } from "react-csv";
import UserBulkActionsModal from "../../components/AdminComponents/modals/UserBulkActionModal";
import UserActivityLog from "../../components/AdminComponents/modals/UserActivityLog";
import PlanUsageChart from "../../components/AdminComponents/PlanUsageChart";
import UserGrowthChart from "../../components/AdminComponents/UserGrowthChart";

const UserManagement = () => {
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
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isBulkActionsModalOpen, setIsBulkActionsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    role: "user",
    plan: "free",
    status: "active",
  });
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'card'
  const [showActivityLog, setShowActivityLog] = useState(false);
  const [activityLog, setActivityLog] = useState([]);
  const [passwordVisibility, setPasswordVisibility] = useState({});

  // const usersPerPage = 12;
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Fetch all users with authentication
  const fetchAllUsers = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${apiURL}/api/fetch-all-users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAllUsers(response.data.data || []);

      // Calculate stats
      const userStats = {
        total: response.data.data.length,
        active: response.data.data.filter(
          (u) => u.subscription?.status?.toLowerCase() === "active"
        ).length,
        inactive: response.data.data.filter(
          (u) => u.subscription?.status?.toLowerCase() === "inactive"
        ).length,
        suspended: response.data.data.filter(
          (u) => u.subscription?.status?.toLowerCase() === "suspended"
        ).length,
        free: response.data.data.filter(
          (u) => u.subscription?.plan?.toLowerCase() === "free"
        ).length,
        paid: response.data.data.filter((u) => {
          const plan = u.subscription?.plan?.toLowerCase();
          return (
            plan === "starter" || plan === "enterprise" || plan === "business"
          );
        }).length,
        admins: response.data.data.filter((u) => u.role === "admin").length,
      };
      setStats(userStats);
     
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users. Please try again.");
      setAllUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchActivityLog = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${apiURL}/api/users/${userId}/activity`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setActivityLog(response.data.data || []);
    } catch (error) {
      console.error("Error fetching activity log:", error);
      toast.error("Failed to fetch activity log");
    }
  };

  useEffect(() => {
    fetchAllUsers();
  }, []);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Handle sorting
  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Sort users based on sortConfig
  const sortedUsers = useMemo(() => {
    return [...allUsers].sort((a, b) => {
      // Handle nested properties
      let aValue, bValue;

      if (sortConfig.key.includes(".")) {
        const keys = sortConfig.key.split(".");
        aValue = keys.reduce((obj, key) => obj?.[key], a);
        bValue = keys.reduce((obj, key) => obj?.[key], b);
      } else {
        aValue = a[sortConfig.key];
        bValue = b[sortConfig.key];
      }

      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  }, [allUsers, sortConfig]);

  // Filter users based on search and filters
  const filteredUsers = useMemo(() => {
    return sortedUsers.filter((user) => {
      if (!user) return false;

      const matchesSearch =
        (user.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (user.email?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        (user._id?.toLowerCase() || "").includes(searchTerm.toLowerCase());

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

  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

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
    if (selectedUsers.length === currentUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(currentUsers.map((user) => user._id));
    }
  };

  // UI helpers
  const getPlanIcon = (plan) => {
    if (!plan)
      return <User className="text-gray-500 dark:text-gray-400" size={16} />;

    switch (plan.toLowerCase()) {
      case "enterprise":
        return (
          <Crown className="text-yellow-500 dark:text-yellow-400" size={16} />
        );
      case "starter":
        return (
          <Zap className="text-blue-500 dark:text-blue-400" size={16} />

        );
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

  // Modal handlers
  const openEditModal = (user) => {
    setCurrentUser(user);
    setEditFormData({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "user",
      plan: user.subscription?.plan || "free",
      status: user.subscription?.status || "active",
    });
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (user) => {
    setCurrentUser(user);
    setIsDeleteModalOpen(true);
  };

  const openAddModal = () => {
    setIsAddModalOpen(true);
  };

  const openStatsModal = () => {
    setIsStatsModalOpen(true);
  };

  const openBulkActionsModal = () => {
    if (selectedUsers.length === 0) {
      toast.error("Please select users first");
      return;
    }
    setIsBulkActionsModalOpen(true);
  };

  const openImportModal = () => {
    setIsImportModalOpen(true);
  };

  const closeModal = () => {
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setIsAddModalOpen(false);
    setIsStatsModalOpen(false);
    setIsBulkActionsModalOpen(false);
    setIsImportModalOpen(false);
    setCurrentUser(null);
  };

  // Toggle password visibility


  // Form handlers
  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const deleteUser = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${apiURL}/api/delete-user/${currentUser._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("User deleted successfully");
      fetchAllUsers();
      closeModal();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };

  const addUser = async (userData) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${apiURL}/api/users`, userData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("User added successfully");
      fetchAllUsers();
      closeModal();
    } catch (error) {
      console.error("Error adding user:", error);
      toast.error(error.response?.data?.message || "Failed to add user");
    }
  };

  const promoteToAdmin = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${apiURL}/api/users/${userId}/promote`,
        { role: "admin" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success("User demoted to regular user");
      fetchAllUsers();
    } catch (error) {
      console.error("Error demoting user:", error);
      toast.error("Failed to demote user");
    }
  };

  const bulkDeleteUsers = async () => {
    if (selectedUsers.length === 0) {
      toast.error("No users selected");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${apiURL}/api/users/bulk-delete`,
        { userIds: selectedUsers },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success("Password reset email sent");
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("Failed to reset password");
    }
  };

  const exportUsers = () => {
    const headers = [
      { label: "ID", key: "_id" },
      { label: "Name", key: "name" },
      { label: "Email", key: "email" },
      { label: "Role", key: "role" },
      { label: "Plan", key: "subscription.plan" },
      { label: "Status", key: "subscription.status" },
      { label: "Created At", key: "createdAt" },
      { label: "Last Login", key: "lastLogin" },
    ];

    return (
      <CSVLink
        data={filteredUsers}
        headers={headers}
        filename={`users-export-${new Date().toISOString()}.csv`}
        className="flex items-center text-sm px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
      >
        <Download size={16} className="inline mr-2" />
        Export
      </CSVLink>
    );
  };

  // Card view component
  const UserCard = ({ user }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <Avatar name={user.name} size={48} />
          )}
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">
              {user.name}
              {user.role === "admin" && (
                <span className="ml-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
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
            className="p-1.5 text-gray-400 hover:text-purple-500 dark:hover:text-purple-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => openDeleteModal(user)}
            className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div>
          <span className="text-xs text-gray-500 dark:text-gray-400">Plan</span>
          <div className="flex items-center mt-1">
            {getPlanIcon(user.subscription?.plan || "free")}
            <span
              className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(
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
          <div className="flex items-center mt-1">
            <div
              className={`w-2 h-2 rounded-full ${getStatusColor(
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
          <p className="mt-1 text-sm text-gray-900 dark:text-white">
            {formatDate(user.createdAt)}
          </p>
        </div>

        <div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Last Active
          </span>
          <p className="mt-1 text-sm text-gray-900 dark:text-white">
            {user.lastLogin ? formatDate(user.lastLogin) : "Never"}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-between">
        <button
          onClick={() => {
            if (user.role === "admin") {
              demoteToUser(user._id);
            } else {
              promoteToAdmin(user._id);
            }
          }}
          className={`px-3 py-1 text-xs rounded-lg ${
            user.role === "admin"
              ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200"
              : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200"
          }`}
        >
          {user.role === "admin" ? "Demote to User" : "Promote to Admin"}
        </button>

        {user.subscription?.status === "suspended" ? (
          <button
            onClick={() => unsuspendUser(user._id)}
            className="px-3 py-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg"
          >
            Unsuspend
          </button>
        ) : (
          <button
            onClick={() => suspendUser(user._id)}
            className="px-3 py-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-lg"
          >
            Suspend
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 w-full p-4 md:p-6">
      {/* Modals */}
      <UserUpdateModal
        isOpen={isEditModalOpen}
        onClose={closeModal}
        userData={currentUser}
        onUpdate={fetchAllUsers}
      />

      <UserDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeModal}
        user={currentUser}
        onDelete={deleteUser}
      />

      {/* <UserStatsModal
        isOpen={isStatsModalOpen}
        onClose={closeModal}
        stats={stats}
        users={allUsers}
      /> */}

      <UserBulkActionsModal
        isOpen={isBulkActionsModalOpen}
        onClose={closeModal}
        selectedCount={selectedUsers.length}
        onDelete={bulkDeleteUsers}
        onUpdateStatus={bulkUpdateStatus}
        onUpdatePlan={bulkUpdatePlan}
      />

      {/* <UserImportModal
        isOpen={isImportModalOpen}
        onClose={closeModal}
        onImport={fetchAllUsers}
      /> */}

      {/* Main Content */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            User Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">
            Manage and monitor all DevPlex AI users ({stats.total} total)
          </p>
        </div>
        <div className="flex gap-3">
          {selectedUsers.length > 0 && (
            <button
              onClick={openBulkActionsModal}
              className="flex items-center justify-center px-4 sm:px-6 py-2 bg-indigo-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 shadow-md hover:shadow-indigo-500/20"
            >
              <Sliders size={16} className="inline mr-2" />
              Bulk Actions
            </button>
          )}
          <button
            onClick={openAddModal}
            className="flex items-center justify-center px-4 sm:px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 shadow-md hover:shadow-purple-500/20"
          >
            <UserPlus size={16} className="inline mr-2" />
            Add User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={openStatsModal}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Users
              </p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.total}
              </h3>
            </div>
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400">
              <Users size={20} />
            </div>
          </div>
        </div>

        <div
          className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={openStatsModal}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Active Users
              </p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.active}
              </h3>
            </div>
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30 text-green-500 dark:text-green-400">
              <Activity size={20} />
            </div>
          </div>
        </div>

        <div
          className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={openStatsModal}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Paid Users
              </p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.paid}
              </h3>
            </div>
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-500 dark:text-purple-400">
              <CreditCard size={20} />
            </div>
          </div>
        </div>

        <div
          className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={openStatsModal}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Administrators
              </p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.admins}
              </h3>
            </div>
            <div className="p-3 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-500 dark:text-yellow-400">
              <Shield size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Plan Distribution
            </h3>
            <button
              onClick={openStatsModal}
              className="text-sm text-purple-600 dark:text-purple-400 hover:underline"
            >
              View Details
            </button>
          </div>
          <PlanUsageChart users={allUsers} />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm dark:shadow-none">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              User Growth
            </h3>
            <button
              onClick={openStatsModal}
              className="text-sm text-purple-600 dark:text-purple-400 hover:underline"
            >
              View Details
            </button>
          </div>
          <UserGrowthChart users={allUsers} />
        </div>
      </div>
      {/* User Table Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <div className="relative flex-grow max-w-sm">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search users by name, email or ID..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 text-sm dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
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
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
              <select
                value={filterRole}
                onChange={(e) => {
                  setFilterRole(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              >
                <option value="All">All Roles</option>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              <select
                value={usersPerPage}
                onChange={(e) => {
                  setUsersPerPage(e.target.value);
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
                of {filteredUsers.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setViewMode(viewMode === "table" ? "card" : "table")
              }
              className="flex items-center text-sm px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {viewMode === "table" ? (
                <div className="flex items-center gap-1">
                  <CreditCard size={16} className="inline mr-2" />
                  Card
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <List size={16} className="inline mr-2" />
                  Table
                </div>
              )}
            </button>

            {exportUsers()}

            <button
              onClick={fetchAllUsers}
              className="p-2 text-gray-400 hover:text-purple-500 dark:hover:text-purple-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin text-purple-500" size={32} />
          </div>
        ) : viewMode === "table" ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                    >
                      <input
                        type="checkbox"
                        checked={
                          selectedUsers.length === currentUsers.length &&
                          currentUsers.length > 0
                        }
                        onChange={toggleSelectAll}
                        className="h-4 w-4 text-purple-500 focus:ring-purple-400 border-gray-300 dark:border-gray-600 rounded"
                      />
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                      onClick={() => requestSort("name")}
                    >
                      <div className="flex items-center">
                        User
                        {sortConfig.key === "name" && (
                          <span className="ml-1">
                            {sortConfig.direction === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                      onClick={() => requestSort("role")}
                    >
                      <div className="flex items-center">
                        Role
                        {sortConfig.key === "role" && (
                          <span className="ml-1">
                            {sortConfig.direction === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                      onClick={() => requestSort("subscription.plan")}
                    >
                      <div className="flex items-center">
                        Plan
                        {sortConfig.key === "subscription.plan" && (
                          <span className="ml-1">
                            {sortConfig.direction === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                      onClick={() => requestSort("subscription.status")}
                    >
                      <div className="flex items-center">
                        Status
                        {sortConfig.key === "subscription.status" && (
                          <span className="ml-1">
                            {sortConfig.direction === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                      onClick={() => requestSort("createdAt")}
                    >
                      <div className="flex items-center">
                        Joined
                        {sortConfig.key === "createdAt" && (
                          <span className="ml-1">
                            {sortConfig.direction === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {currentUsers.length > 0 ? (
                    currentUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(user._id)}
                            onChange={() => toggleUserSelection(user._id)}
                            className="h-4 w-4 text-purple-500 focus:ring-purple-400 border-gray-300 dark:border-gray-600 rounded"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              {user.avatar ? (
                                <img
                                  className="h-10 w-10 rounded-full"
                                  src={user.avatar}
                                  alt={user.name}
                                />
                              ) : (
                                <Avatar name={user.name} size={40} />
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {user.name}
                                {user.role === "admin" && (
                                  <span className="ml-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                                    Admin
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-2 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-lg ${
                              user.role === "admin"
                                ? "bg-green-500 text-white"
                                : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                            }`}
                          >
                            {user.role === "admin" ? (
                              <ShieldUser size={16} />
                            ) : (
                              <User size={16} />
                            )}
                            {capitalizeFirstLetter(user.role)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getPlanIcon(user.subscription?.plan || "free")}
                            <span
                              className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getPlanColor(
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
                          <div className="flex items-center">
                            <div
                              className={`w-2 h-2 rounded-full ${getStatusColor(
                                user.subscription?.status || "active"
                              )}`}
                            ></div>
                            <span className="ml-2 text-sm text-gray-900 dark:text-white">
                              {capitalizeFirstLetter(
                                user.subscription?.status || "active"
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => openEditModal(user)}
                              className="text-purple-600 dark:text-purple-400 hover:text-purple-900 dark:hover:text-purple-300"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => openDeleteModal(user)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                            <div className="relative group">
                              <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                <MoreVertical size={16} />
                              </button>
                              <div className="absolute right-0 z-10 w-48 py-1 mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                {user.role === "admin" ? (
                                  <button
                                    onClick={() => demoteToUser(user._id)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                  >
                                    Demote to User
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => promoteToAdmin(user._id)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                  >
                                    Promote to Admin
                                  </button>
                                )}
                                {user.subscription?.status === "suspended" ? (
                                  <button
                                    onClick={() => unsuspendUser(user._id)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                  >
                                    Unsuspend Account
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => suspendUser(user._id)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                  >
                                    Suspend Account
                                  </button>
                                )}
                                <button
                                  onClick={() => resetPassword(user._id)}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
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
                        colSpan="8"
                        className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        {filteredUsers.length === 0 && allUsers.length > 0
                          ? "No users match your filters."
                          : "No users found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {/* {filteredUsers.length > usersPerPage && (
              <div className="flex items-center justify-between mt-4 px-4">
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Showing{" "}
                  <span className="font-medium">{indexOfFirstUser + 1}</span> to{" "}
                  <span className="font-medium">
                    {Math.min(indexOfLastUser, filteredUsers.length)}
                  </span>{" "}
                  of <span className="font-medium">{filteredUsers.length}</span>{" "}
                  users
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={prevPage}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded-md border ${
                      currentPage === 1
                        ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600 cursor-not-allowed"
                        : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => paginate(page)}
                        className={`px-3 py-1 rounded-md border ${
                          currentPage === page
                            ? "bg-purple-500 text-white border-purple-500"
                            : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                  <button
                    onClick={nextPage}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded-md border ${
                      currentPage === totalPages
                        ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600 cursor-not-allowed"
                        : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )} */}
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentUsers.length > 0 ? (
              currentUsers.map((user) => (
                <>
                  <UserCard key={user._id} user={user} />
                </>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-gray-500 dark:text-gray-400">
                {filteredUsers.length === 0 && allUsers.length > 0
                  ? "No users match your filters."
                  : "No users found."}
              </div>
            )}
          </div>
        )}
        {filteredUsers.length > usersPerPage && (
          <div className="flex items-center justify-between mt-4 px-4">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing{" "}
              <span className="font-medium">{indexOfFirstUser + 1}</span> to{" "}
              <span className="font-medium">
                {Math.min(indexOfLastUser, filteredUsers.length)}
              </span>{" "}
              of <span className="font-medium">{filteredUsers.length}</span>{" "}
              users
            </div>
            <div className="flex space-x-2">
              <button
                onClick={prevPage}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md border ${
                  currentPage === 1
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600 cursor-not-allowed"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => paginate(page)}
                    className={`px-3 py-1 rounded-md border ${
                      currentPage === page
                        ? "bg-purple-500 text-white border-purple-500"
                        : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
              <button
                onClick={nextPage}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-md border ${
                  currentPage === totalPages
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600 cursor-not-allowed"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Activity Log Sidebar */}
      {showActivityLog && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowActivityLog(false)}
            ></div>
            <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex">
              <div className="w-screen max-w-md">
                <div className="h-full flex flex-col bg-white dark:bg-gray-800 shadow-xl">
                  <div className="flex-1 overflow-y-auto">
                    <div className="px-4 py-6 bg-gray-50 dark:bg-gray-700 sm:px-6">
                      <div className="flex items-start justify-between">
                        <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                          User Activity Log
                        </h2>
                        <button
                          type="button"
                          className="ml-3 h-7 flex items-center"
                          onClick={() => setShowActivityLog(false)}
                        >
                          <X className="h-6 w-6 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300" />
                        </button>
                      </div>
                    </div>
                    <UserActivityLog logs={activityLog} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;