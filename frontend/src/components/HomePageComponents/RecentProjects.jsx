import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  MoreHorizontal,
  MessageSquare,
  Folder,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useSelector } from "react-redux";
import { userData } from "../../context/UserDetailContext";

const RecentProjects = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("projects"); // 'projects' | 'chats'
  const [chatSessions, setChatSessions] = useState([]);
  const [isChatsLoading, setIsChatsLoading] = useState(true);
  const [fetchedProjects, setFetchedProjects] = useState([]);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const { user, token } = useSelector((state) => state.auth);
  const { userDetails } = userData();



  const apiURL = import.meta.env.VITE_BASE_URL;

  // Fetch projects
  useEffect(() => {
    if (!user?._id) {
      setFetchedProjects([]);
      return;
    }

    const fetchProjects = async () => {
      try {
        setIsProjectsLoading(true);
        const response = await axios.get(`${apiURL}/auth/user/${user._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFetchedProjects(response.data.projects || []);
      } catch (error) {
        console.error("Failed to fetch projects:", error);
        setFetchedProjects([]);
      } finally {
        setIsProjectsLoading(false);
      }
    };

    fetchProjects();
  }, [user?._id, token, apiURL]);

  // Fetch chat sessions when user is available
  useEffect(() => {
    if (!user?._id) {
      setChatSessions([]);
      return;
    }

    const fetchChatSessions = async () => {
      try {
        setIsChatsLoading(true);
        const response = await axios.get(
          `${apiURL}/api/chat-sessions/user/${user._id}`,
        );
        setChatSessions(response.data.sessions || []);
      } catch (error) {
        console.error("Failed to fetch chat sessions:", error);
        setChatSessions([]);
      } finally {
        setIsChatsLoading(false);
      }
    };

    fetchChatSessions();
  }, [user?._id, apiURL]);

  const projects = useMemo(() => {
    if (!fetchedProjects) return [];

    // Sort by most recent
    const sorted = [...fetchedProjects].sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    if (!searchQuery.trim()) return sorted.slice(0, 10);

    return sorted
      .filter((project) =>
        (
          project.projectTitle ||
          project.title ||
          project.name ||
          "Untitled Project"
        )
          .toLowerCase()
          .includes(searchQuery.toLowerCase()),
      )
      .slice(0, 10);
  }, [fetchedProjects, searchQuery]);

  const chats = useMemo(() => {
    if (!chatSessions) return [];

    const sorted = [...chatSessions].sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    if (!searchQuery.trim()) return sorted.slice(0, 10);

    return sorted
      .filter((chat) =>
        (chat.title || "Untitled Chat")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()),
      )
      .slice(0, 10);
  }, [chatSessions, searchQuery]);

  const handleItemClick = (id) => {
    if (activeTab === "projects") {
      navigate(`/workspace/${id}`);
    } else {
      navigate(`/chatbot/${id}`);
    }
  };

  const currentItems = activeTab === "projects" ? projects : chats;
  // Loading when we have user but haven't fetched their details yet, or when loading chats
  const isLoading = activeTab === "projects" 
    ? isProjectsLoading
    : isChatsLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.8, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-full sm:max-w-xl md:max-w-3xl mx-auto mt-2"
    >
      <div className="bg-[#1d1e1d] backdrop-blur-sm border border-zinc-700 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[300px]">
        {/* Header Section: Tabs + Search */}
        <div className="p-3 border-b border-zinc-700/50 space-y-3">
          {/* Tabs */}
          <div className="flex items-center gap-4 px-1">
            <button
              onClick={() => setActiveTab("projects")}
              className={`text-sm font-medium transition-colors relative pb-1 ${
                activeTab === "projects"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Projects
              {activeTab === "projects" && (
                <motion.div
                  layoutId="activeRecentTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab("chats")}
              className={`text-sm font-medium transition-colors relative pb-1 ${
                activeTab === "chats"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Recent Chats
              {activeTab === "chats" && (
                <motion.div
                  layoutId="activeRecentTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full"
                />
              )}
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex items-center gap-3 bg-zinc-800/50 rounded-lg px-3 py-2 border border-zinc-700/50 focus-within:border-zinc-600 transition-colors">
            <Search size={16} className="text-zinc-500" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm text-zinc-200 placeholder-zinc-500 w-full"
            />
          </div>
        </div>

        {/* List Section */}
        <div className="flex-1 overflow-y-auto scrollbar-custom p-2">
          {isLoading ? (
            <div className="flex flex-col gap-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-full px-4 py-3 rounded flex items-center gap-3 animate-pulse"
                >
                  <div className="w-4 h-4 bg-zinc-700/50 rounded shrink-0" />
                  <div className="h-4 bg-zinc-700/50 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : currentItems.length > 0 ? (
            <motion.div className="flex flex-col gap-1">
              {currentItems.map((item) => (
                <button
                  key={item._id}
                  onClick={() => handleItemClick(item.sessionId || item._id)}
                  className="w-full text-left px-4 py-3 rounded hover:bg-zinc-700/50 transition-colors group relative flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 w-full">
                    {/* Hover Arrow */}
                    <span className="absolute left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-zinc-400">
                      <ArrowRight size={16} />
                    </span>

                    {/* Content (shifted on hover) */}
                    <div className="flex items-center gap-3 transition-transform duration-200 group-hover:translate-x-6 w-full">
                      <span className="text-zinc-500 group-hover:text-zinc-400 transition-colors">
                        {activeTab === "projects" ? (
                          <Folder size={16} />
                        ) : (
                          <MessageSquare size={16} />
                        )}
                      </span>
                      <span className="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors block truncate flex-1">
                        {activeTab === "projects"
                          ? item.projectTitle ||
                            item.title ||
                            item.name ||
                            "Untitled Project"
                          : item.title || "Untitled Chat"}
                      </span>
                    </div>
                  </div>

                  {/* Options Menu (Three Dots) */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div
                      className="p-1 hover:bg-zinc-700 rounded-md text-zinc-400 hover:text-white transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal size={16} />
                    </div>
                  </div>
                </button>
              ))}
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
              {searchQuery ? `No ${activeTab} found` : `No recent ${activeTab}`}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default RecentProjects;
