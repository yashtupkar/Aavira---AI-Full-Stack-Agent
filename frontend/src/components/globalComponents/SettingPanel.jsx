import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Settings,
  Paintbrush,
  Code2,
  X,
  ChevronDown,
  Check,
  Trash2,
  Zap,
  GitBranch,
  Sparkles,
} from "lucide-react";
import { useSettings } from "../../hooks/useSettings";

function SettingPanel({ isOpen, onClose }) {
  const { user } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const [activeTab, setActiveTab] = useState("General");
  const [isDeleting, setIsDeleting] = useState(false);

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

  const panelRef = useRef(null);

  // Close panel with escape key or click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscKey = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleEscKey);
    }

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscKey);
    };
  }, [isOpen, onClose]);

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
        <div className="space-y-4">
          <div className="group flex items-center justify-between p-4 bg-white dark:bg-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors duration-200 border border-zinc-200 dark:border-zinc-700">
            <div>
              <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-1">
                Delete all chats
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Permanently remove all your chat history and projects
              </p>
            </div>
            <button
              onClick={handleDeleteAllChats}
              disabled={isDeleting}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/20 transition-all duration-200 group-hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 size={16} />
              {isDeleting ? "Deleting..." : "Delete all"}
            </button>
          </div>

          <div className="group flex items-center justify-between p-4 bg-white dark:bg-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors duration-200 border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-3">
              <Sparkles className="text-indigo-500" size={20} />
              <div>
                <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-1">
                  Show token usage
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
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
        </div>
      ),
    },
    {
      icon: Paintbrush,
      label: "Appearance",
      content: (
        <div className="space-y-4">
          <div className="group flex items-center justify-between p-4 bg-white dark:bg-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors duration-200 border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-3">
              <Paintbrush className="text-blue-500" size={20} />
              <div>
                <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-1">
                  Font family
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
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
      ),
    },
    {
      icon: Code2,
      label: "Editor",
      content: (
        <div className="space-y-4">
          <div className="group flex items-center justify-between p-4 bg-white dark:bg-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors duration-200 border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-3">
              <Zap className="text-yellow-500" size={20} />
              <div>
                <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-1">
                  Code completion
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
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

          <div className="group flex items-center justify-between p-4 bg-white dark:bg-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700/80 transition-colors duration-200 border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-3">
              <GitBranch className="text-blue-500" size={20} />
              <div>
                <h3 className="text-zinc-900 dark:text-zinc-100 font-medium mb-1">
                  Format on save
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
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
      ),
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Modal container */}
      <div
        ref={panelRef}
        className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-2xl min-h-[50vh] max-h-[90vh] flex flex-col overflow-hidden border border-zinc-200 dark:border-zinc-800"
      >
        {/* Modal header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-zinc-900 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-zinc-500 dark:text-zinc-400" />
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body */}
        <div className="px-4 py-6 sm:px-6 relative overflow-y-auto flex-1">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Sidebar */}
            <div className="w-full md:w-56 shrink-0">
              <div className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0 md:overflow-visible scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setActiveTab(item.label)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 whitespace-nowrap md:whitespace-normal text-left ${
                      activeTab === item.label
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <item.icon
                      className={`w-5 h-5 flex-shrink-0 ${
                        activeTab === item.label
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 relative overflow-visible">
              <div className="relative">
                {menuItems.find((item) => item.label === activeTab)?.content}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
  const dropdownRef = useRef(null);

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
    <div className="relative z-[55]" ref={dropdownRef}>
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
        <div className="absolute z-[60] mt-1 w-full bg-white dark:bg-zinc-800 shadow-xl rounded-md py-1 border border-zinc-200 dark:border-zinc-700 max-h-60 overflow-y-auto">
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

export default SettingPanel;
