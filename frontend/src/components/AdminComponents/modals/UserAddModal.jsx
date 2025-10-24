import {
  X,
  Check,
  ChevronDown,
  User,
  Mail,
  Shield,
  AtSign,
  Key,
  CheckCircle2,
  XCircle,
  Lock,
  Plus,
} from "lucide-react";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const UserAddModal = ({ isOpen, onClose, onUserAdded }) => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    role: "user",
    isAccountVerified: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const createUser = async (userData) => {
    setIsLoading(true);
    try {
      const createData = {
        name: userData.name,
        username: userData.username,
        email: userData.email,
        password: userData.password,
        role: userData.role,
        isAccountVerified: userData.isAccountVerified,
      };

      await axios.post(`${apiURL}/api/create-user`, createData);
      toast.success("User created successfully!");

      setTimeout(() => {
        resetForm();
        onClose(true);
        if (onUserAdded) onUserAdded();
      }, 1000);
    } catch (error) {
      console.error("Create user error:", error);
      toast.error(error.response?.data?.message || "Failed to create user");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Basic validation
    if (!formData.name || !formData.email) {
      toast.error("Name and email are required fields");
      return;
    }

    if (!formData.password) {
      toast.error("Password is required for new users");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    createUser(formData);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      username: "",
      email: "",
      password: "",
      role: "user",
      isAccountVerified: false,
    });
    setShowPassword(false);
  };

  const handleClose = () => {
    resetForm();
    onClose(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 h-screen bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-gray-100 dark:border-zinc-800">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-zinc-800 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-zinc-900 dark:to-zinc-900">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
              <Plus className="text-green-600 dark:text-green-400" size={28} />
              Add New User
            </h2>
            <p className="text-sm text-gray-600 dark:text-zinc-400 mt-1">
              Create a new user account with permissions
            </p>
          </div>
          <button
            onClick={handleClose}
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
                  className="text-green-600 dark:text-green-400"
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
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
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
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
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
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
                      placeholder="user@example.com"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
                    Password*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock
                        size={16}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={6}
                      className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300"
                    >
                      {showPassword ? <Lock size={16} /> : <Key size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                    Password must be at least 6 characters long
                  </p>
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
                      className="appearance-none w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all text-gray-900 dark:text-zinc-100"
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
                          ? "Account will be created as verified"
                          : "User will need to verify their account"}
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

              {/* Default Settings Info */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <label className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  Default Settings
                </label>
                <div className="mt-2 space-y-1 text-sm text-gray-700 dark:text-zinc-300">
                  <p>• User will start with 0 projects and chats</p>
                  <p>• Default avatar will be assigned</p>
                  <p>• Account creation date will be set to current time</p>
                  <p>• First login status will be set to true</p>
                </div>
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
                onClick={handleClose}
                className="px-5 py-2.5 text-gray-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:ring-offset-2 transition-all flex items-center disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg shadow-green-500/30"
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
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={16} className="mr-2" />
                    Create User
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

export default UserAddModal;
