import { motion, AnimatePresence } from "framer-motion";
import { NavLink } from "react-router-dom";
import {
  Home,
  Layers,
  ChevronLeft,
  ChevronRight,
  Activity,
  CreditCard,
  Key,
  Shuffle,
  Users,
  Coins,
  DollarSign,
  Server,
  Tag,
} from "lucide-react";
import Logo from "../../components/globalComponents/Logo";

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const sidebarVariants = {
    open: {
      width: "17rem",
      transition: {
        type: "spring",
        damping: 20,
        stiffness: 160,
      },
    },
    closed: {
      width: "5rem",
      transition: {
        type: "spring",
        damping: 20,
        stiffness: 160,
      },
    },
  };

  const navItems = [
    {
      to: "/admin/dashboard",
      icon: Home,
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
      to: "/admin/payments",
      icon: DollarSign,
      text: "Payments",
      gradient: "from-green-500 to-emerald-500",
    },
    {
      to: "/admin/coupons",
      icon: Tag,
      text: "Coupons",
      gradient: "from-pink-500 to-rose-500",
    },
    {
      to: "/admin/token-usage",
      icon: Coins,
      text: "Token Usage",
      gradient: "from-amber-500 to-orange-500",
    },
    {
      to: "/admin/api-keys",
      icon: Key,
      text: "API Keys",
      gradient: "from-orange-500 to-amber-500",
    },
    {
      to: "/admin/projects",
      icon: Layers,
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
      to: "/admin/service-health",
      icon: Server,
      text: "Service Health",
      gradient: "from-cyan-500 to-blue-500",
    },
  ];

  return (
    <motion.aside
      initial={false}
      animate={isOpen ? "open" : "closed"}
      variants={sidebarVariants}
      className="relative flex flex-col h-screen bg-white dark:bg-zinc-950 border-r border-gray-200 dark:border-zinc-800 z-50"
    >
      {/* Header */}
      <div className="relative z-10 px-4 py-6 flex items-center justify-between h-20">
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="open"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3"
            >
              <Logo width={8} height={8}/>
              <div className="flex flex-col">
                <span className="text-lg text-gray-900 dark:text-white tracking-tight lowercase">
                  aavira
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-300 dark:text-gray-300">
                  Admin Portal
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="closed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="mx-auto"
            >
              <Logo width={8} height={8} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1  custom-scrollbar">
        {navItems.map((item, index) => (
          <NavItem
            key={item.to}
            to={item.to}
            icon={item.icon}
            text={item.text}
            gradient={item.gradient}
            isOpen={isOpen}
            index={index}
          />
        ))}
      </nav>

      {/* Toggle Button */}
      <div className="p-4 border-t border-gray-200 dark:border-zinc-800">
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-zinc-800 transition-colors"
        >
          {isOpen ? (
            <ChevronLeft className="w-5 h-5" />
          ) : (
            <ChevronRight className="w-5 h-5" />
          )}
        </button>
      </div>
    </motion.aside>
  );
};

const NavItem = ({ to, icon: Icon, text, gradient, isOpen, index }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `relative flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
          isActive
            ? "bg-gray-100 dark:bg-zinc-800/80 text-gray-900 dark:text-white"
            : "text-gray-600 dark:text-white hover:bg-gray-50 dark:hover:bg-zinc-800/50 hover:text-gray-900 dark:hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div
            className={`relative flex items-center justify-center ${
              !isOpen && "mx-auto"
            }`}
          >
            <Icon
              className={`w-4 h-4 transition-colors duration-200 ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-gray-500 dark:text-white group-hover:text-gray-700 dark:group-hover:text-gray-200"
              }`}
            />
          </div>

          {isOpen && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-sm "
            >
              {text}
            </motion.span>
          )}

          {isActive && (
            <motion.div
              layoutId="activeIndicator"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 dark:bg-indigo-500 rounded-r-full"
            />
          )}

          {!isOpen && (
            <div className="absolute left-full ml-4 px-2 py-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-medium rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap">
              {text}
            </div>
          )}
        </>
      )}
    </NavLink>
  );
};

export default AdminSidebar;
