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
} from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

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
    <div className="fixed inset-0 h-screen bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden border border-gray-100 dark:border-zinc-800">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-zinc-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-zinc-900 dark:to-zinc-900">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
              <User className="text-blue-600 dark:text-blue-400" size={28} />
              Edit User Profile
            </h2>
            <p className="text-sm text-gray-600 dark:text-zinc-400 mt-1">
              Update user details and permissions
            </p>
          </div>
          <button
            onClick={() => onClose(false)}
            className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={24} className="text-gray-500 dark:text-zinc-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Account Information Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 pb-2">
                <Shield
                  size={18}
                  className="text-blue-600 dark:text-blue-400"
                />
                <h3 className="font-semibold text-gray-800 dark:text-zinc-200">
                  Account Information
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                    Full Name*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User
                        size={16}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
                      placeholder="Enter full name"
                    />
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <AtSign
                        size={16}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
                      placeholder="Enter username"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                    Email Address*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail
                        size={16}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
                      placeholder="user@example.com"
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                    User Role*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Shield
                        size={16}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      required
                      className="appearance-none w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
                    >
                      <option value="user">User</option>
                      <option value="admin">Administrator</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <ChevronDown
                        size={16}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Verification Toggle */}
              <div className="mt-4 p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-lg ${
                        formData.isAccountVerified
                          ? "bg-green-100 dark:bg-green-900/30"
                          : "bg-gray-200 dark:bg-zinc-700"
                      }`}
                    >
                      {formData.isAccountVerified ? (
                        <CheckCircle2
                          size={20}
                          className="text-green-600 dark:text-green-400"
                        />
                      ) : (
                        <XCircle
                          size={20}
                          className="text-gray-500 dark:text-zinc-400"
                        />
                      )}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 dark:text-zinc-100">
                        Account Verification
                      </span>
                      <p className="text-xs text-gray-500 dark:text-zinc-400">
                        {formData.isAccountVerified
                          ? "Account is verified"
                          : "Account is not verified"}
                      </p>
                    </div>
                  </div>
                  <div className="relative inline-block w-12 h-6">
                    <input
                      type="checkbox"
                      name="isAccountVerified"
                      checked={formData.isAccountVerified}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-12 h-6 bg-gray-300 dark:bg-zinc-600 rounded-full peer peer-checked:bg-green-500 dark:peer-checked:bg-green-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                  </div>
                </label>
              </div>
            </div>

            {/* Account Details Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 pb-2">
                <Calendar
                  size={18}
                  className="text-blue-600 dark:text-blue-400"
                />
                <h3 className="font-semibold text-gray-800 dark:text-zinc-200">
                  Account Details
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Google ID */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700">
                  <label className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Google ID
                  </label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-zinc-100 font-mono break-all">
                    {userData?.googleId || "Not connected"}
                  </p>
                </div>

                {/* Avatar */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700">
                  <label className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Avatar
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    {userData?.avatar ? (
                      <img
                        src={userData.avatar}
                        alt="Avatar"
                        className="w-10 h-10 rounded-full border-2 border-blue-500 dark:border-blue-400"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                        <User size={20} className="text-white" />
                      </div>
                    )}
                    <span className="text-sm text-gray-600 dark:text-zinc-400">
                      {userData?.avatar ? "Custom avatar" : "Default avatar"}
                    </span>
                  </div>
                </div>

                {/* Account Created */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700">
                  <label className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Account Created
                  </label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-zinc-100">
                    {formatDate(userData?.createdAt)}
                  </p>
                </div>

                {/* First Login Status */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700">
                  <label className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Login Status
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        userData?.firstLogin
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                          : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      }`}
                    >
                      {userData?.firstLogin
                        ? "First time user"
                        : "Returning user"}
                    </span>
                  </div>
                </div>

                {/* Projects Count */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <label className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    Projects
                  </label>
                  <p className="mt-1 text-2xl font-bold text-blue-700 dark:text-blue-300">
                    {userData?.projects?.length || 0}
                  </p>
                </div>

                {/* Chats Count */}
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                  <label className="text-xs font-medium text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    Chats
                  </label>
                  <p className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                    {userData?.chats?.length || 0}
                  </p>
                </div>
              </div>

              {/* Subscription Info */}
              {userData?.subscription && (
                <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <label className="text-xs font-medium text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2">
                    <Key size={14} />
                    Subscription
                  </label>
                  <div className="mt-2 space-y-1">
                    {typeof userData.subscription === "object" ? (
                      <>
                        <p className="text-sm text-gray-900 dark:text-zinc-100">
                          <span className="font-medium">Plan:</span>{" "}
                          {userData.subscription.plan || "N/A"}
                        </p>
                        <p className="text-sm text-gray-900 dark:text-zinc-100">
                          <span className="font-medium">Status:</span>{" "}
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                              userData.subscription.status === "active"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                            }`}
                          >
                            {userData.subscription.status || "N/A"}
                          </span>
                        </p>
                        <p className="text-sm text-gray-900 dark:text-zinc-100">
                          <span className="font-medium">Tokens:</span>{" "}
                          {userData.subscription.remainingTokens || 0} /{" "}
                          {userData.subscription.tokensAllocated || 0}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-900 dark:text-zinc-100">
                        Subscription ID: {userData.subscription}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Security Info */}
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <label className="text-xs font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Lock size={14} />
                  Authentication Method
                </label>
                <p className="mt-1 text-sm text-gray-900 dark:text-zinc-100">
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
          <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900">
            <div className="text-sm text-gray-500 dark:text-zinc-400">
              * Required fields
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => onClose(false)}
                className="px-5 py-2.5 text-gray-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-offset-2 transition-all flex items-center disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg shadow-blue-500/30"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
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
