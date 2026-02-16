import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Inbox,
  Gift,
  MessageSquare,
  ArrowRight,
  Sparkles,
  X,
  Check,
  UserPlus,
  CreditCard
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const InboxDropdown = () => {
  const { user } = useSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("whats_new"); // "inbox" or "whats_new"
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const apiURL = import.meta.env.VITE_BASE_URL;

  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const [whatsNewData, setWhatsNewData] = useState([
    {
      id: 3,
      title: "GPT-5.2 Pro & Chat Added",
      description:
        "We are introducing GPT‑5.2, the most capable model series yet for professional knowledge work. Find them in the model selector.",
      image: "/assets/whatsNewGPT-5.2.jpg",
      date: "Dec 11 2025",
      isNew: true,
    },
    {
      id: 1,
      title: "Claude Opus 4.5 Added to Devplex",
      description:
        "You can now use Claude Opus 4.5 in Devplex. It's the smartest model for everyday use. Try it out in the model selector!",
      image: "/assets/whatsNewClaudeOpus4.5Added.png",
      date: "Nov 24 2025",
      isNew: true,
    },
    {
      id: 2,
      title: "Gemini 3 is now Here",
      description:
        "Smarter code generation, faster chat responses, and improved model performance—all upgraded in the latest release.",
      image: "/assets/whatsNewGemini3Added.png",
      date: "Nov 18 2025",
      isNew: true,
    },
  ]);

  // Real data for "Inbox"
  const [inboxData, setInboxData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch Inbox Data
  const fetchNotifications = async () => {
    if (!user) return;
    
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await axios.get(`${apiURL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data) {
        const mappedData = response.data.map(notif => {
          let Icon = MessageSquare;
          if (notif.type === 'welcome') Icon = Sparkles;
          if (notif.type === 'payment') Icon = CreditCard;
          if (notif.type === 'invite') Icon = UserPlus;

          return {
            id: notif._id,
            title: notif.title,
            description: notif.description,
            date: new Date(notif.createdAt).toLocaleDateString(),
            read: notif.read,
            type: notif.type,
            icon: Icon,
            action: notif.data && notif.data.actionLabel ? {
                label: notif.data.actionLabel,
                onClick: () => {
                    if (notif.data.actionUrl) {
                        if (notif.data.actionUrl.startsWith('http')) {
                            window.location.href = notif.data.actionUrl;
                        } else {
                            navigate(notif.data.actionUrl);
                        }
                    }
                }
            } : null
          };
        });
        setInboxData(mappedData);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'inbox') {
        fetchNotifications();
    }
  }, [isOpen, activeTab, user]);

  // Initial fetch
  useEffect(() => {
      fetchNotifications();
  }, [user]);

  const markAsRead = async (id) => {
    // Optimistic update
    const updatedInbox = inboxData.map(item => 
        item.id === id ? { ...item, read: true } : item
    );
    setInboxData(updatedInbox);
    
    try {
        const token = localStorage.getItem("token");
        await axios.put(`${apiURL}/api/notifications/${id}/read`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
    } catch (error) {
        console.error("Error marking notification as read:", error);
    }
  };

  const buttonRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, right: 0 });

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside both the dropdown (ref) and the button
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleResize = () => setIsOpen(false);

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const toggleDropdown = () => {
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8, // Add some spacing
        right: window.innerWidth - rect.right,
      });
    }
    setIsOpen(!isOpen);
  };

  const hasUnread =
    inboxData.some((item) => !item.read) ||
    whatsNewData.some((item) => item.isNew);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={toggleDropdown}
        className="p-2 rounded-full hover:bg-white/15 bg-white/10 transition-colors relative text-gray-600 dark:text-gray-300"
      >
        <Gift size={20} />
        {/* Notification dot */}
        {hasUnread && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-black"></span>
        )}
      </button>

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              style={{
                top: window.innerWidth >= 640 ? position.top : 0,
                right: window.innerWidth >= 640 ? position.right : 0,
              }}
              className="fixed z-[9999] 
                inset-0 sm:inset-auto sm:w-[420px] 
                bg-white dark:bg-[#18181b] 
                sm:rounded-2xl shadow-2xl 
                border-none sm:border border-gray-200 dark:border-zinc-800 
                overflow-hidden flex flex-col"
            >
              {/* Header / Tabs */}
              <div className="flex-none p-3 sm:p-2 bg-gray-50 dark:bg-zinc-900/50 border-b border-gray-100 dark:border-zinc-800">
                {/* Mobile Header with Close Button */}
                <div className="flex items-center justify-between sm:hidden mb-3">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Notifications
                  </h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 bg-white dark:bg-zinc-800 rounded-full text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white shadow-sm border border-gray-100 dark:border-zinc-700 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => setActiveTab("inbox")}
                    className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                      activeTab === "inbox"
                        ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-white shadow-sm"
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                    }`}
                  >
                    Inbox
                  </button>
                  <button
                    onClick={() => setActiveTab("whats_new")}
                    className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                      activeTab === "whats_new"
                        ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-white shadow-sm"
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                    }`}
                  >
                    What's new
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto scrollbar-custom sm:max-h-[500px]">
                {activeTab === "whats_new" ? (
                  <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                    {whatsNewData.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors group cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            {item.isNew && (
                              <span className="w-2 h-2 rounded-full bg-red-500"></span>
                            )}
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-indigo-500 transition-colors">
                              {item.title}
                            </h3>
                          </div>
                          <ArrowRight
                            size={14}
                            className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          />
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
                          {item.description}
                        </p>

                        {item.image && (
                          <div className="rounded-xl overflow-hidden mb-3 border border-gray-200 dark:border-zinc-700">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-32 object-cover"
                            />
                            {item.action && (
                              <div className="bg-gray-900/90 dark:bg-zinc-900/90 p-3 flex items-center justify-center gap-3 backdrop-blur-sm absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                {/* Overlay content if needed */}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Action Button Overlay Style from image */}
                        {item.action && (
                          <div className="relative rounded-xl overflow-hidden mb-3 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-4">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <span className="bg-white dark:bg-zinc-900 text-xs font-medium px-3 py-1 rounded-full shadow-sm border border-gray-200 dark:border-zinc-700">
                                Powered by Claude Opus 4.5
                              </span>
                              <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-lg shadow-blue-500/20">
                                <item.action.icon size={16} />
                                {item.action.label}
                              </button>
                            </div>
                          </div>
                        )}

                        <span className="text-xs text-gray-400 dark:text-gray-500 block mt-2">
                          {item.date}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                    {inboxData.length > 0 ? (
                      inboxData.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => markAsRead(item.id)}
                          className={`p-4 hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group ${
                            !item.read
                              ? "bg-blue-50/50 dark:bg-blue-900/10"
                              : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                             {/* Icon */}
                             {item.icon && (
                                <div className={`p-2 rounded-lg shrink-0 ${!item.read ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400'}`}>
                                    <item.icon size={18} />
                                </div>
                             )}

                             <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h3
                                    className={`text-sm font-medium ${
                                        !item.read
                                        ? "text-gray-900 dark:text-white"
                                        : "text-gray-700 dark:text-gray-300"
                                    }`}
                                    >
                                    {item.title}
                                    </h3>
                                    {!item.read && (
                                    <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5"></span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 leading-relaxed">
                                    {item.description}
                                </p>
                                
                                {item.action && (
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            item.action.onClick();
                                            markAsRead(item.id);
                                        }}
                                        className="mt-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                                    >
                                        {item.action.label}
                                        <ArrowRight size={12} />
                                    </button>
                                )}

                                <span className="text-xs text-gray-400 dark:text-gray-500 mt-2 block">
                                    {item.date}
                                </span>
                             </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        <Inbox size={32} className="mx-auto mb-2 opacity-50" />
                        <p>All caught up!</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex-none p-3 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-100 dark:border-zinc-800 text-center">
                <button className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                  View all{" "}
                  {activeTab === "whats_new" ? "updates" : "notifications"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default InboxDropdown;
