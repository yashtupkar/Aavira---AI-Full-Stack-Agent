import { motion, AnimatePresence } from "framer-motion";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiLayers,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { Activity, CreditCard, Key, Shuffle, Users, Coins } from "lucide-react";
import Logo from "../../components/globalComponents/Logo";

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const sidebarVariants = {
    open: {
      width: "17rem",
      transition: {
        type: "spring",
        damping: 18,
        stiffness: 160,
      },
    },
    closed: {
      width: "5rem",
      transition: {
        type: "spring",
        damping: 18,
        stiffness: 160,
      },
    },
  };

  const navItems = [
    {
      to: "/admin/dashboard",
      icon: FiHome,
      text: "Dashboard",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      to: "/admin/users",
      icon: Users,
      text: "Users",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      to: "/admin/subscriptions",
      icon: CreditCard,
      text: "Subscriptions",
      gradient: "from-emerald-500 to-teal-500",
    },
    {
      to: "/admin/api-keys",
      icon: Key,
      text: "API Keys",
      gradient: "from-orange-500 to-amber-500",
    },
    {
      to: "/admin/projects",
      icon: FiLayers,
      text: "Projects",
      gradient: "from-indigo-500 to-purple-500",
    },
    {
      to: "/admin/activities/logs",
      icon: Activity,
      text: "Activity Logs",
      gradient: "from-rose-500 to-red-500",
    },
    {
      to: "/admin/openrouter-dashboard",
      icon: Shuffle,
      text: "Openrouter",
      gradient: "from-violet-500 to-fuchsia-500",
    },
    {
      to: "/admin/token-usage",
      icon: Coins,
      text: "Token Usage",
      gradient: "from-amber-500 to-orange-500",
    },
  ];

  return (
    <motion.aside
      initial={false}
      animate={isOpen ? "open" : "closed"}
      variants={sidebarVariants}
      className="relative flex flex-col h-screen bg-gradient-to-b from-white to-gray-50/50 dark:from-zinc-950 dark:to-zinc-900 border-r border-gray-200/80 dark:border-zinc-800/80 backdrop-blur-xl"
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 px-4 py-6 border-b border-gray-200/50 dark:border-zinc-800/50">
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="open"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3"
            >
              <div className="relative">
              
                  <Logo  />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Devplex
                </span>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Admin Portal
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="closed"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex justify-center"
            >
              <div className="relative">
                  <Logo />
                
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1  px-3 py-6 space-y-2  ">
        {navItems.map((item, index) => (
          <motion.div
            key={item.to}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <NavItem
              to={item.to}
              icon={item.icon}
              text={item.text}
              gradient={item.gradient}
              isOpen={isOpen}
            />
          </motion.div>
        ))}
      </nav>

      {/* Toggle Button */}
      <div className="relative z-10 p-3 border-t border-gray-200/50 dark:border-zinc-800/50 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
        <motion.button
          onClick={toggleSidebar}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="relative group flex items-center justify-center w-full py-3 rounded-xl overflow-hidden bg-gradient-to-r from-gray-100 to-gray-50 dark:from-zinc-800 dark:to-zinc-800/50 hover:from-indigo-50 hover:to-purple-50 dark:hover:from-indigo-950/50 dark:hover:to-purple-950/50 text-gray-700 dark:text-gray-300 transition-all duration-300 border border-gray-200/50 dark:border-zinc-700/50"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-purple-500/0 to-indigo-500/0 group-hover:from-indigo-500/10 group-hover:via-purple-500/10 group-hover:to-indigo-500/10 transition-all duration-500" />

          {isOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative flex items-center gap-2"
            >
              <FiChevronLeft className="w-4 h-4" />
              <span className="text-sm font-semibold">Collapse</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative"
            >
              <FiChevronRight className="w-4 h-4" />
            </motion.div>
          )}
        </motion.button>
      </div>
    </motion.aside>
  );
};

const NavItem = ({ to, icon: Icon, text, gradient, isOpen }) => {
  return (
    <NavLink to={to} className="group block">
      {({ isActive }) => (
        <motion.div
          whileHover={{ x: isOpen ? 4 : 0, scale: isOpen ? 1 : 1.05 }}
          whileTap={{ scale: 0.97 }}
          className={`relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
            isActive
              ? "bg-white dark:bg-zinc-800/80 shadow-lg shadow-gray-200/50 dark:shadow-zinc-900/50"
              : "hover:bg-white/60 dark:hover:bg-zinc-800/40"
          }`}
        >
          {/* Active indicator bar */}
          {isActive && (
            <motion.div
              layoutId="activeTab"
              className={`absolute left-0 w-1 h-8 bg-gradient-to-b ${gradient} rounded-r-full`}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}

          {/* Icon container */}
          <div
            className={`relative flex items-center justify-center ${
              !isOpen && "mx-auto"
            }`}
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${gradient} rounded-lg blur-md transition-opacity duration-300 ${
                isActive ? "opacity-30" : "opacity-0 group-hover:opacity-20"
              }`}
            />
            <div
              className={`relative flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 ${
                isActive
                  ? `bg-gradient-to-br ${gradient}`
                  : "bg-gray-100 dark:bg-zinc-800/50 group-hover:bg-gray-200 dark:group-hover:bg-zinc-700/50"
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-colors duration-300 ${
                  isActive
                    ? "text-white"
                    : "text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                }`}
              />
            </div>
          </div>

          {/* Text label */}
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1"
            >
              <span
                className={`text-sm font-semibold transition-colors duration-300 ${
                  isActive
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                }`}
              >
                {text}
              </span>
            </motion.div>
          )}

          {/* Hover effect */}
          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/0 to-transparent group-hover:via-white/10 dark:group-hover:via-white/5 pointer-events-none transition-all duration-500" />

          {/* Tooltip for collapsed state */}
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              whileHover={{ opacity: 1, x: 0 }}
              className="absolute left-full ml-4 px-3 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 border border-gray-700 dark:border-gray-200"
            >
              {text}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-white" />
            </motion.div>
          )}
        </motion.div>
      )}
    </NavLink>
  );
};

export default AdminSidebar;
