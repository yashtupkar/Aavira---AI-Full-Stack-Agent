import React, { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
  const { user } = useSelector((state) => state.auth);
  const { userDetails } = userData();
  const scrollRowRef = useRef(null);

  const scrollRow = (direction) => {
    if (!scrollRowRef.current) return;
    const offset = direction === "left" ? -320 : 320;
    scrollRowRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };



  const apiURL = import.meta.env.VITE_BASE_URL;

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
    if (!user?.projects) return [];

    // Sort by most recent
    const sorted = [...user.projects].sort((a, b) => {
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
  }, [user?.projects, searchQuery]);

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
    ? (!user)
    : isChatsLoading;

  return (
    <motion.div className="w-full max-w-6xl mx-auto z-20 text-left">
      <div className="bg-[#1d1d1c]/90 backdrop-blur-xl border border-white/10 rounded-[26px] p-4 sm:p-6 shadow-2xl space-y-4">
        {/* Top Filter & Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Pill */}
            <div className="flex items-center gap-2 bg-[#272726] rounded-full px-3 py-1.5 border border-white/10 focus-within:border-white/25 transition-colors w-44 sm:w-52">
              <Search size={13} className="text-zinc-400 shrink-0" />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-zinc-100 placeholder-zinc-500 w-full"
              />
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "projects"
                  ? "bg-[#272726] border border-white/20 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
            >
              My projects
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("chats")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "chats"
                  ? "bg-[#272726] border border-white/20 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
            >
              Recent chats
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollRow("left")}
                aria-label="Scroll projects left"
                className="h-7 w-7 rounded-full bg-[#272726] border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => scrollRow("right")}
                aria-label="Scroll projects right"
                className="h-7 w-7 rounded-full bg-[#272726] border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate("/projects")}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Browse all
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Single-Row Horizontal Scroll */}
        {isLoading ? (
          <div className="flex items-stretch gap-4 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="shrink-0 w-[260px] sm:w-[290px] rounded-2xl bg-[#272726]/70 border border-white/10 p-2.5 space-y-2.5 animate-pulse"
              >
                <div className="aspect-[16/10] rounded-xl bg-[#1a1a19]" />
                <div className="px-1 space-y-1.5">
                  <div className="h-3.5 bg-zinc-700/60 rounded w-2/3" />
                  <div className="h-3 bg-zinc-800/80 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : currentItems.length > 0 ? (
          <div
            ref={scrollRowRef}
            className="flex items-stretch gap-4 overflow-x-auto pb-1 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {currentItems.map((item) => {
              const title =
                activeTab === "projects"
                  ? item.projectTitle ||
                    item.title ||
                    item.name ||
                    "Untitled Project"
                  : item.title || "Untitled Chat";
              const liveUrl =
                activeTab === "projects"
                  ? item.netlifyUrl ||
                    item.publishedUrl ||
                    item.deploymentUrl ||
                    item.deployedUrl ||
                    item.siteUrl ||
                    ""
                  : "";
              const cleanHost = liveUrl
                ? liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
                : "";

              return (
                <div
                  key={item._id}
                  onClick={() => handleItemClick(item.sessionId || item._id)}
                  className="group cursor-pointer shrink-0 w-[260px] sm:w-[290px] snap-start rounded-2xl bg-[#272726]/80 hover:bg-[#2d2d2c] border border-white/10 hover:border-white/20 p-2.5 transition-all duration-200 space-y-2.5"
                >
                  {/* 16:10 Thumbnail Frame */}
                  <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#141413]">
                    {liveUrl ? (
                      <>
                        <iframe
                          src={liveUrl}
                          title={title}
                          loading="lazy"
                          sandbox="allow-scripts allow-same-origin allow-forms"
                          style={{
                            width: "400%",
                            height: "400%",
                            transform: "scale(0.25)",
                            transformOrigin: "top left",
                          }}
                          className="pointer-events-none border-0 bg-white"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-medium text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Live
                        </span>
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Open deployed site"
                          className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-center text-zinc-200 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <ExternalLink size={12} />
                        </a>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col justify-between p-3.5 bg-gradient-to-br from-[#232322] via-[#191918] to-[#121211]">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-zinc-600" />
                            <span className="w-2 h-2 rounded-full bg-zinc-700" />
                            <span className="w-2 h-2 rounded-full bg-zinc-700" />
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-zinc-400 flex items-center gap-1">
                            {activeTab === "projects" ? (
                              <>
                                <Folder size={10} />
                                Draft
                              </>
                            ) : (
                              <>
                                <MessageSquare size={10} />
                                Chat
                              </>
                            )}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 items-end">
                          <div className="col-span-1 h-10 rounded-lg bg-white/[0.04] border border-white/[0.06]" />
                          <div className="col-span-2 space-y-1.5">
                            <div className="h-2.5 w-4/5 rounded-full bg-white/10" />
                            <div className="h-2 w-3/5 rounded-full bg-white/[0.06]" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="px-1 pb-0.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-xs font-medium text-zinc-100 group-hover:text-white truncate">
                        {title}
                      </h3>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {cleanHost ||
                          (activeTab === "projects"
                            ? "Workspace draft"
                            : "Chat session")}
                      </p>
                    </div>
                    <ArrowRight
                      size={13}
                      className="text-zinc-500 group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all shrink-0"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 rounded-2xl bg-[#272726]/60 border border-white/10 flex items-center justify-center text-zinc-400 text-xs">
            {searchQuery ? `No ${activeTab} found` : `No recent ${activeTab}`}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default RecentProjects;
