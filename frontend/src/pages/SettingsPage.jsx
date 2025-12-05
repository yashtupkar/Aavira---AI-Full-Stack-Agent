import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Settings,
  Paintbrush,
  Code2,
  Trash2,
  Zap,
  GitBranch,
  Sparkles,
  Link as LinkIcon,
  Github,
  Mail,
  Check,
  ChevronDown,
  LogOut,
  User,
  Shield,
  CreditCard
} from "lucide-react";
import { useSettings } from "../hooks/useSettings";
import { useGoogleLogin } from "@react-oauth/google";
import { setUser } from "../../redux/authSlice";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import Navbar from "../components/globalComponents/Navbar";

const SettingsPage = () => {
  const { user } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("General");
  const [isDeleting, setIsDeleting] = useState(false);
  const [githubStatus, setGithubStatus] = useState({ isConnected: false, username: null });

  // Use the settings hook
  const {
    showTokenUsage,
    setShowTokenUsage,
    codeCompletion,
    setCodeCompletion,
    formatOnSave,
    setFormatOnSave,
    fontFamily: selectedFont,
    setFontFamily: setSelectedFont,
  } = useSettings();

  useEffect(() => {
    // Check GitHub connection status
    const checkGithubStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await axios.get(`${apiURL}/auth/github/status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setGithubStatus(response.data);
      } catch (error) {
        console.error("Failed to check GitHub status:", error);
      }
    };

    if (user) {
      checkGithubStatus();
    }
  }, [user, apiURL]);

  // Delete all chats handler
  const handleDeleteAllChats = async () => {
    if (!user?._id) {
      toast.error("Please log in to delete chats");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete all your chats? This action cannot be undone."
    );

    if (!confirmed) return;

    setIsDeleting(true);
    try {
      // Fetch all chat sessions for the user
      const sessionsResponse = await axios.get(
        `${apiURL}/api/chat-sessions/user/${user._id}`
      );
      const sessions = sessionsResponse.data.sessions || [];

      if (sessions.length === 0) {
        toast.success("No chats to delete");
        setIsDeleting(false);
        return;
      }

      // Get all sessionIds
      const sessionIds = sessions.map(
        (session) => session.sessionId || session._id
      );

      // Delete all using bulk delete endpoint
      await axios.delete(`${apiURL}/api/bulk-delete-projects`, {
        data: { sessionIds },
      });

      toast.success(`Successfully deleted ${sessions.length} chat(s)`);

      // Trigger a page refresh or reload to update the UI
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error deleting chats:", error);
      toast.error(
        error.response?.data?.error ||
          "Failed to delete chats. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const { data: userInfo } = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse?.access_token}`,
            },
          }
        );

        const { data: response } = await axios.post(
          `${apiURL}/auth/google-login`,
          userInfo,
          { withCredentials: true }
        );

        if (response.token) {
          dispatch(setUser({ user: response.user, token: response.token }));
          toast.success("Google Connected Successfully!");
        }
      } catch (error) {
        console.error("Google connection failed:", error);
        toast.error("Failed to connect Google account.");
      }
    },
    onError: (errorResponse) => {
      console.error("Google Login Error:", errorResponse);
      toast.error("Google login failed. Please try again.");
    },
  });

  const handleGithubConnect = () => {
    window.location.href = `${apiURL}/auth/github`;
  };

  const fonts = [
    { name: "Inter", value: "Inter" },
    { name: "Roboto", value: "Roboto" },
    { name: "System Default", value: "system-ui" },
    { name: "Fira Code", value: "Fira Code" },
    { name: "JetBrains Mono", value: "JetBrains Mono" },
  ];

  const menuItems = [
    {
      icon: Settings,
      label: "General",
      content: (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
                General Settings
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Manage your general preferences
              </p>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <Sparkles className="text-indigo-500" size={20} />
                  </div>
                  <div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
                      Show token usage
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Display token count for each message
                    </p>
                  </div>
                </div>
                <Switch
                  enabled={showTokenUsage}
                  setEnabled={setShowTokenUsage}
                  color="bg-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-1">
                    Delete all chats
                  </h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Permanently remove all your chat history and projects
                  </p>
                </div>
                <button
                  onClick={handleDeleteAllChats}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 dark:bg-red-900/10 dark:text-red-400 text-sm font-medium rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 size={16} />
                  {isDeleting ? "Deleting..." : "Delete all"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Paintbrush,
      label: "Appearance",
      content: (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
                Appearance
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Customize how the application looks
              </p>
            </div>
            
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <Paintbrush className="text-blue-500" size={20} />
                  </div>
                  <div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
                      Font family
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Choose your preferred font for the editor
                    </p>
                  </div>
                </div>
                <Dropdown
                  options={fonts}
                  selected={selectedFont}
                  setSelected={setSelectedFont}
                />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Code2,
      label: "Editor",
      content: (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
                Editor Settings
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Configure your coding environment
              </p>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <Zap className="text-yellow-500" size={20} />
                  </div>
                  <div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
                      Code completion
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Enable AI-powered code suggestions
                    </p>
                  </div>
                </div>
                <Switch
                  enabled={codeCompletion}
                  setEnabled={setCodeCompletion}
                  color="bg-green-500"
                />
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <GitBranch className="text-blue-500" size={20} />
                  </div>
                  <div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
                      Format on save
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Automatically format code when saving files
                    </p>
                  </div>
                </div>
                <Switch
                  enabled={formatOnSave}
                  setEnabled={setFormatOnSave}
                  color="bg-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: LinkIcon,
      label: "Connections",
      content: (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
                Connected Accounts
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Manage your connected social accounts
              </p>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Google Connection */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-50 dark:bg-zinc-800 rounded-lg">
                    <FcGoogle size={24} />
                  </div>
                  <div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
                      Google
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {user?.googleId ? "Connected" : "Not connected"}
                    </p>
                  </div>
                </div>
                {user?.googleId ? (
                  <span className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium px-3 py-1.5 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <Check size={16} />
                    Connected
                  </span>
                ) : (
                  <button
                    onClick={googleLogin}
                    className="px-4 py-2 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                  >
                    Connect
                  </button>
                )}
              </div>

              {/* GitHub Connection */}
              <div className="flex items-center justify-between pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-50 dark:bg-zinc-800 rounded-lg">
                    <FaGithub size={24} className="text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-medium">
                      GitHub
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {githubStatus.isConnected ? (
                        <span>Connected as <span className="font-semibold">{githubStatus.githubUsername}</span></span>
                      ) : (
                        "Not connected"
                      )}
                    </p>
                  </div>
                </div>
                {githubStatus.isConnected ? (
                  <span className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium px-3 py-1.5 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <Check size={16} />
                    Connected
                  </span>
                ) : (
                  <button
                    onClick={handleGithubConnect}
                    className="px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    Connect
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-black">
      <Navbar/>
      <div className="flex-1 flex flex-col my-14 min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Settings</h1>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                Manage your account settings and preferences
              </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Navigation */}
              <nav className="w-full lg:w-64 flex-shrink-0 space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setActiveTab(item.label)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activeTab === item.label
                        ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-800"
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-white/50 dark:hover:bg-zinc-900/50 hover:text-zinc-900 dark:hover:text-zinc-200"
                    }`}
                  >
                    <item.icon
                      className={`w-5 h-5 ${
                        activeTab === item.label
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-zinc-400 dark:text-zinc-500"
                      }`}
                    />
                    {item.label}
                  </button>
                ))}
              </nav>

              {/* Content Area */}
              <div className="flex-1 min-w-0">
                <div className="space-y-6">
                  {menuItems.find((item) => item.label === activeTab)?.content}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Custom Switch Component
const Switch = ({ enabled, setEnabled, color }) => {
  return (
    <button
      type="button"
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
        enabled ? color : "bg-zinc-200 dark:bg-zinc-700"
      }`}
      onClick={() => setEnabled(!enabled)}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
};

// Custom Dropdown Component
const Dropdown = ({ options, selected, setSelected }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="inline-flex justify-between items-center w-40 px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selected}</span>
        <ChevronDown
          className={`w-4 h-4 ml-2 transition-transform duration-200 ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-10 mt-1 w-full bg-white dark:bg-zinc-800 shadow-xl rounded-md py-1 border border-zinc-200 dark:border-zinc-700 max-h-60 overflow-y-auto">
          {options.map((option) => (
            <button
              key={option.value}
              className={`flex justify-between items-center w-full px-3 py-2 text-sm text-left ${
                selected === option.value
                  ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700"
              }`}
              onClick={() => {
                setSelected(option.value);
                setIsOpen(false);
              }}
            >
              <span>{option.name}</span>
              {selected === option.value && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
