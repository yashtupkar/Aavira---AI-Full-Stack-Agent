// import { motion } from "framer-motion";
// import { NavLink } from "react-router-dom";
// import {
//   FiHome,
//   FiLayers,
//   FiPieChart,
//   FiSettings,
//   FiChevronLeft,
// } from "react-icons/fi";

// const AdminSidebar = ({ isOpen, toggleSidebar }) => {
//   const variants = {
//     open: { width: "16rem", transition: { duration: 0.3 } },
//     closed: { width: "5rem", transition: { duration: 0.3 } },
//   };

//   return (
//     <motion.aside
//       className={`flex flex-col h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-sm`}
//       animate={isOpen ? "open" : "closed"}
//       variants={variants}
//       initial={isOpen ? "open" : "closed"}
//     >
//       <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
//         {isOpen ? (
//           <motion.h1
//             className="text-xl font-bold text-indigo-600 dark:text-indigo-400"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//           >
//             DevPlex AI
//           </motion.h1>
//         ) : (
//           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
//             <div className="w-8 h-8 bg-indigo-600 dark:bg-indigo-400 rounded-full"></div>
//           </motion.div>
//         )}
       
//       </div>

//       <nav className="flex-1 overflow-y-auto p-2">
//         <NavItem to="/" icon={<FiHome />} text="Dashboard" isOpen={isOpen} />
//         <NavItem
//           to="/projects"
//           icon={<FiLayers />}
//           text="Projects"
//           isOpen={isOpen}
//         />
//         <NavItem
//           to="/analytics"
//           icon={<FiPieChart />}
//           text="Analytics"
//           isOpen={isOpen}
//         />
//         <NavItem
//           to="/settings"
//           icon={<FiSettings />}
//           text="Settings"
//           isOpen={isOpen}
//         />
//       </nav>
//     </motion.aside>
//   );
// };

// const NavItem = ({ to, icon, text, isOpen }) => {
//   return (
//     <NavLink
//       to={to}
//       className={({ isActive }) =>
//         `flex items-center p-3 rounded-lg mb-1 transition-colors ${
//           isActive
//             ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300"
//             : "hover:bg-gray-100 dark:hover:bg-gray-700"
//         }`
//       }
//     >
//       <div className="text-lg">{icon}</div>
//       {isOpen && (
//         <motion.span
//           className="ml-3"
//           initial={{ opacity: 0, x: -10 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ delay: 0.1 }}
//         >
//           {text}
//         </motion.span>
//       )}
//     </NavLink>
//   );
// };

// export default AdminSidebar;

import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiLayers,
  FiPieChart,
  FiSettings,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const variants = {
    open: {
      width: "17rem",
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 200,
      },
    },
    closed: {
      width: "5.5rem",
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 200,
      },
    },
  };

  return (
    <motion.div
      initial={isOpen ? "open" : "closed"}
      animate={isOpen ? "open" : "closed"}
      variants={variants}
      className="flex flex-col h-screen bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-gray-800 shadow-sm"
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
              DP
            </div>
            <span className="text-lg font-semibold text-gray-800 dark:text-white whitespace-nowrap">
              DevPlex AI
            </span>
          </motion.div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold mx-auto">
            DP
          </div>
        )}

 
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <NavItem
          to="/admin/dashboard"
          icon={<FiHome className="w-5 h-5" />}
          text="Dashboard"
          isOpen={isOpen}
        />
        <NavItem
          to="/admin/projects"
          icon={<FiLayers className="w-5 h-5" />}
          text="Projects"
          isOpen={isOpen}
        />
        <NavItem
          to="/admin/analytics"
          icon={<FiPieChart className="w-5 h-5" />}
          text="Analytics"
          isOpen={isOpen}
        />
        <NavItem
          to="/admin/settings"
          icon={<FiSettings className="w-5 h-5" />}
          text="Settings"
          isOpen={isOpen}
        />
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        {/* User profile or other bottom content */}
      </div>
    </motion.div>
  );
};

const NavItem = ({ to, icon, text, isOpen }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center p-3 rounded-lg mb-1 transition-all duration-200 ${
          isActive
            ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 font-medium shadow-xs"
            : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
        }`
      }
    >
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center"
      >
        <div
          className={`w-9 h-9 flex items-center justify-center rounded-lg ${
            isOpen ? "mr-3" : "mx-auto"
          }`}
        >
          {icon}
        </div>
        {isOpen && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="whitespace-nowrap text-sm"
          >
            {text}
          </motion.span>
        )}
      </motion.div>
    </NavLink>
  );
};

export default AdminSidebar;