import {
  X,
  Check,
  ChevronDown,
  User,
  Mail,
  Shield,
  AtSign,
  Calendar,
  Key,
  CheckCircle2,
  XCircle,
  Lock,
  Loader2,
  Edit
} from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

const UserUpdateModal = ({ isOpen, onClose, userData }) => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    role: "user",
    isAccountVerified: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Update form when userData loads
  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name || "",
        username: userData.username || "",
        email: userData.email || "",
        role: userData.role || "user",
        isAccountVerified: userData.isAccountVerified || false,
      });
    }
  }, [userData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const updateUser = async (formData) => {
    setIsLoading(true);
    try {
      const updateData = {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        role: formData.role,
        isAccountVerified: formData.isAccountVerified,
      };

      await axios.put(`${apiURL}/api/update-user/${userData._id}`, updateData);
      toast.success("User updated successfully!");

      setTimeout(() => {
        onClose(true);
      }, 1000);
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.response?.data?.message || "Failed to update user");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUser(formData);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 h-screen bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden border border-gray-200 dark:border-zinc-800 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Edit className="text-indigo-600 dark:text-indigo-400" size={24} />
              Edit User Profile
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Update user details and permissions
            </p>
          </div>
          <button
            onClick={() => onClose(false)}
            className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors text-gray-500 dark:text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Account Information Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                <Shield
                  size={18}
                  className="text-indigo-600 dark:text-indigo-400"
                />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Account Information
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Full Name*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User
                        size={16}
                        className="text-gray-400"
                      />
                    </div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 dark:text-white text-sm"
                      placeholder="Enter full name"
                    />
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <AtSign
                        size={16}
                        className="text-gray-400"
                      />
                    </div>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 dark:text-white text-sm"
                      placeholder="Enter username"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Email Address*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail
                        size={16}
                        className="text-gray-400"
                      />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 dark:text-white text-sm"
                      placeholder="user@example.com"
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    User Role*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Shield
                        size={16}
                        className="text-gray-400"
                      />
                    </div>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      required
                      className="appearance-none w-full pl-10 pr-10 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 dark:text-white text-sm"
                    >
                      <option value="user">User</option>
                      <option value="admin">Administrator</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <ChevronDown
                        size={16}
                        className="text-gray-400"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Verification Toggle */}
              <div className="mt-4 p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl border border-gray-200 dark:border-zinc-800">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-lg ${
                        formData.isAccountVerified
                          ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                          : "bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {formData.isAccountVerified ? (
                        <CheckCircle2 size={20} />
                      ) : (
                        <XCircle size={20} />
                      )}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 dark:text-white text-sm block">
                        Account Verification
                      </span>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formData.isAccountVerified
                          ? "Account is verified"
                          : "Account is not verified"}
                      </p>
                    </div>
                  </div>
                  <div className="relative inline-block w-10 h-6">
                    <input
                      type="checkbox"
                      name="isAccountVerified"
                      checked={formData.isAccountVerified}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-gray-200 dark:bg-zinc-700 rounded-full peer peer-checked:bg-indigo-600 dark:peer-checked:bg-indigo-500 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4 shadow-sm"></div>
                  </div>
                </label>
              </div>
            </div>

            {/* Account Details Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                <Calendar
                  size={18}
                  className="text-indigo-600 dark:text-indigo-400"
                />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Account Details
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Google ID */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl border border-gray-200 dark:border-zinc-800">
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">
                    Google ID
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white font-mono break-all">
                    {userData?.googleId || "Not connected"}
                  </p>
                </div>

                {/* Avatar */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl border border-gray-200 dark:border-zinc-800">
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-2">
                    Avatar
                  </label>
                  <div className="flex items-center gap-3">
                    {userData?.avatar ? (
                      <img
                        src={userData.avatar}
                        alt="Avatar"
                        className="w-8 h-8 rounded-full border border-gray-200 dark:border-zinc-700"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                        <User size={16} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                    )}
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {userData?.avatar ? "Custom avatar" : "Default avatar"}
                    </span>
                  </div>
                </div>

                {/* Account Created */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl border border-gray-200 dark:border-zinc-800">
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">
                    Account Created
                  </label>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {formatDate(userData?.createdAt)}
                  </p>
                </div>

                {/* First Login Status */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl border border-gray-200 dark:border-zinc-800">
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">
                    Login Status
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        userData?.firstLogin
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                      }`}
                    >
                      {userData?.firstLogin
                        ? "First time user"
                        : "Returning user"}
                    </span>
                  </div>
                </div>

                {/* Projects Count */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/20">
                  <label className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-1">
                    Projects
                  </label>
                  <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                    {userData?.projects?.length || 0}
                  </p>
                </div>

                {/* Chats Count */}
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/20">
                  <label className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-1">
                    Chats
                  </label>
                  <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                    {userData?.chats?.length || 0}
                  </p>
                </div>
              </div>

              {/* Subscription Info */}
              {userData?.subscription && (
                <div className="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-xl border border-purple-100 dark:border-purple-900/20">
                  <label className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                    <Key size={14} />
                    Subscription
                  </label>
                  <div className="space-y-1">
                    {typeof userData.subscription === "object" ? (
                      <>
                        <p className="text-sm text-gray-900 dark:text-white">
                          <span className="font-medium">Plan:</span>{" "}
                          <span className="capitalize">{userData.subscription.plan || "N/A"}</span>
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white flex items-center gap-2">
                          <span className="font-medium">Status:</span>{" "}
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${
                              userData.subscription.status === "active"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                            }`}
                          >
                            {userData.subscription.status || "N/A"}
                          </span>
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white">
                          <span className="font-medium">Tokens:</span>{" "}
                          {userData.subscription.remainingTokens || 0} /{" "}
                          {userData.subscription.tokensAllocated || 0}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-900 dark:text-white">
                        Subscription ID: {userData.subscription}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Security Info */}
              <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/20">
                <label className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-1">
                  <Lock size={14} />
                  Authentication Method
                </label>
                <p className="text-sm text-gray-900 dark:text-white">
                  {userData?.googleId
                    ? "Google OAuth"
                    : userData?.password
                    ? "Email & Password"
                    : "Not set"}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              * Required fields
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => onClose(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={16} className="mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserUpdateModal;
