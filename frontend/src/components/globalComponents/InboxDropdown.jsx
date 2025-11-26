import React, { useState, useRef, useEffect } from "react";
import { Inbox, Gift, MessageSquare, ArrowRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const InboxDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("whats_new"); // "inbox" or "whats_new"
  const dropdownRef = useRef(null);

  const [whatsNewData, setWhatsNewData] = useState([
    {
      id: 1,
      title: "Chat Mode powered by Claude Opus 4.5",
      description: "Get early access to Claude Opus 4.5 in Chat Mode. Test the newest, most powerful reasoning model in your builds through December 5th.",
      image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1000&auto=format&fit=crop", // Placeholder
      date: "about 22 hours ago",
      isNew: true,
    },
    {
      id: 2,
      title: "Customize your app with Themes",
      description: "Introducing brand-new Themes and upgraded Visual edits—now unified in the new Design view.",
      image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1000&auto=format&fit=crop", // Placeholder
      date: "8 days ago",
      isNew: true
    },
    {
      id: 3,
      title: "Connect MCP servers",
      description: "Connect Lovable to your team's tools and enable context-driven creation — moving from idea to implementation faster.",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1000&auto=format&fit=crop", // Placeholder
      date: "2 weeks ago",
      isNew: true
    }
  ]);

  // Mock data for "Inbox"
  const [inboxData, setInboxData] = useState([
    {
      id: 1,
      title: "Welcome to Devplex!",
      description: "Thanks for joining. Start building your first project today.",
      date: "Just now",
      read: false
    },
    {
      id: 2,
      title: "Project 'Alpha' deployed",
      description: "Your project has been successfully deployed to production.",
      date: "2 days ago",
      read: true
    }
  ]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const hasUnread = inboxData.some(item => !item.read) || whatsNewData.some(item => item.isNew);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors relative text-gray-600 dark:text-gray-300"
      >
        <Gift size={20} />
        {/* Notification dot */}
        {hasUnread && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-black"></span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-[380px] sm:w-[420px] bg-white dark:bg-[#18181b] rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden z-50"
          >
            {/* Header / Tabs */}
            <div className="p-2 grid grid-cols-2 gap-1 bg-gray-50 dark:bg-zinc-900/50 border-b border-gray-100 dark:border-zinc-800">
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

            {/* Content */}
            <div className="max-h-[500px] overflow-y-auto scrollbar-custom">
              {activeTab === "whats_new" ? (
                <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                  {whatsNewData.map((item) => (
                    <div key={item.id} className="p-4 hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors group cursor-pointer">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          {item.isNew && (
                            <span className="w-2 h-2 rounded-full bg-red-500"></span>
                          )}
                          <h3 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-indigo-500 transition-colors">
                            {item.title}
                          </h3>
                        </div>
                        <ArrowRight size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
                        {item.description}
                      </p>

                      {item.image && (
                        <div className="rounded-xl overflow-hidden mb-3 border border-gray-200 dark:border-zinc-700">
                          <img src={item.image} alt={item.title} className="w-full h-32 object-cover" />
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
                      <div key={item.id} className={`p-4 hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer ${!item.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                        <div className="flex justify-between items-start mb-1">
                          <h3 className={`text-sm font-medium ${!item.read ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                            {item.title}
                          </h3>
                          {!item.read && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {item.description}
                        </p>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {item.date}
                        </span>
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
            <div className="p-3 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-100 dark:border-zinc-800 text-center">
                <button className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    View all {activeTab === 'whats_new' ? 'updates' : 'notifications'}
                </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InboxDropdown;
