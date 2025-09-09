// import React, { useState, useRef, useEffect } from "react";
// import { Settings, LogOut, User, ChevronDown, CreditCard, HelpCircle, Moon, Sun } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { logout } from "../../../redux/authSlice";
// import { useDispatch } from "react-redux";
// import { toast } from "react-hot-toast";
// import SettingPanel from "./SettingPanel";
// import { useNavigate } from "react-router-dom";
// import Loader from "./Loader";
// import Avatar from "react-avatar";
// import { ThemeToggle } from "./ThemeTogler";
// import { useAppTheme } from "../../context/AppThemeContext";

// export function DropdownMenu({ username, avatar, userDetails }) {
//   const [isOpen, setIsOpen] = useState(false);
//   const [isLogout, setIsLogout] = useState(false);
//   const [isSettingOpen, setIsSettingOpen] = useState(false);
// const { isDarkMode, toggleDarkMode } = useAppTheme();
//   const dropdownRef = useRef(null);
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const handleOpenPopup = () => setIsSettingOpen(true);
//   const handleClosePopup = () => setIsSettingOpen(false);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("userId");
//     localStorage.removeItem("user");
//     dispatch(logout());
//     toast.success("Signed out successfully");
//     setIsLogout(true);
//     setTimeout(() => navigate("/"), 2000);
//   };



//   const capitalizeFirst = (str) => {
//     return str?.charAt(0)?.toUpperCase() + str?.slice(1)?.toLowerCase();
//   };

//   if (isLogout) {
//     return <Loader text="Logging Out" subtext="Redirecting you to homepage..." />;
//   }

//   return (
//     <>
//       <SettingPanel isOpen={isSettingOpen} onClose={handleClosePopup} />
//       <div className="relative" ref={dropdownRef}>
//         <button
//           onClick={() => setIsOpen(!isOpen)}
//           className=" cursor-pointer
//                        "
    
//         >
//           <Avatar
//             src={avatar}
//             name={username}
//             alt="User Avatar"
//             size={40}
//             className=" rounded-xl"
//           />
         
     
//         </button>

//         <AnimatePresence>
//           {isOpen && (
//             <motion.div
//               initial={{ opacity: 0, y: 10, scale: 0.95 }}
//               animate={{ opacity: 1, y: 0, scale: 1 }}
//               exit={{ opacity: 0, y: 10, scale: 0.95 }}
//               transition={{ type: "spring", stiffness: 500, damping: 30 }}
//               className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-950
//                          rounded-lg shadow-xl z-50 border border-gray-200 dark:border-gray-700
//                          overflow-hidden origin-top-right"
//             >
//               <div className="p-1 space-y-1">
//                 {/* User Info Section */}

//                 {userDetails &&    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
//                   <div className="flex items-center gap-3">
//                     <Avatar
//                       src={avatar}
//                       name={username}
//                       alt="User Avatar"
//                       size={40}
//                       className="h-10 w-10 rounded-full"
//                     />
//                     <div>
//                       <p className="text-sm font-medium text-gray-900 dark:text-white">
//                         {capitalizeFirst(username)}
//                       </p>
//                       <p className="text-xs text-gray-500 dark:text-gray-400">
//                         {userDetails?.email}
//                       </p>
//                     </div>
//                   </div>
//                 </div>}
             

//                 {/* Main Menu Items */}
//                 <motion.button
//                   whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={() => {
//                     navigate("/profile");
//                     setIsOpen(false);
//                   }}
//                   className="flex items-center w-full px-4 py-2.5 text-sm
//                              text-gray-700 dark:text-gray-300 rounded-md transition-colors"
//                 >
//                   <User className="h-4 w-4 mr-3" />
//                   <span>Profile</span>
//                 </motion.button>

//                 <motion.button
//                   whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={() => {
//                     handleOpenPopup();
//                     setIsOpen(false);
//                   }}
//                   className="flex items-center w-full px-4 py-2.5 text-sm
//                              text-gray-700 dark:text-gray-300 rounded-md transition-colors"
//                 >
//                   <Settings className="h-4 w-4 mr-3" />
//                   <span>Settings</span>
//                 </motion.button>

//                 <motion.button
//                   whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={() => {
//                     navigate("/billing");
//                     setIsOpen(false);
//                   }}
//                   className="flex items-center w-full px-4 py-2.5 text-sm
//                              text-gray-700 dark:text-gray-300 rounded-md transition-colors"
//                 >
//                   <CreditCard className="h-4 w-4 mr-3" />
//                   <span>Billing</span>
//                 </motion.button>

//                 {/* Dark Mode Toggle */}
// <motion.div
//   whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
//   whileTap={{ scale: 0.98 }}
//   className="flex items-center justify-between w-full px-4 py-2.5 text-sm
//              text-gray-700 dark:text-gray-300 rounded-md cursor-pointer"
// >
//   <div
//     className="flex items-center flex-1"
//     onClick={toggleDarkMode}
//   >
//     {isDarkMode ? (
//       <Sun className="h-4 w-4 mr-3 " />
//     ) : (
//       <Moon className="h-4 w-4 mr-3" />
//     )}
//     <span>{isDarkMode ? "Light Mode" : "Dark Mode"}</span>
//   </div>
//   <div className="hidden" onClick={(e) => e.stopPropagation()}>
//     <ThemeToggle />
//   </div>
// </motion.div>

//                 <div className="border-t border-gray-200 dark:border-gray-700 mx-3 my-1"></div>

//                 {/* Help & Sign Out */}
//                 <motion.button
//                   whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={() => {
//                     navigate("/help");
//                     setIsOpen(false);
//                   }}
//                   className="flex items-center w-full px-4 py-2.5 text-sm
//                              text-gray-700 dark:text-gray-300 rounded-md transition-colors"
//                 >
//                   <HelpCircle className="h-4 w-4 mr-3" />
//                   <span>Help & Support</span>
//                 </motion.button>

//                 <motion.button
//                   whileHover={{ backgroundColor: "rgba(239, 68, 68, 0.1)" }}
//                   whileTap={{ scale: 0.95 }}
//                   onClick={handleLogout}
//                   className="flex items-center w-full px-4 py-2.5 text-sm
//                              text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300
//                              rounded-md transition-colors"
//                 >
//                   <LogOut className="h-4 w-4 mr-3" />
//                   <span>Sign out</span>
//                 </motion.button>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </>
//   );
// }

import React, { useState, useRef, useEffect } from "react";
import {
  Settings,
  LogOut,
  User,
  ChevronDown,
  CreditCard,
  HelpCircle,
  Moon,
  Sun,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { logout } from "../../../redux/authSlice";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import SettingPanel from "./SettingPanel";
import { useNavigate } from "react-router-dom";
import Loader from "./Loader";
import Avatar from "react-avatar";
import { ThemeToggle } from "./ThemeTogler";
import { useAppTheme } from "../../context/AppThemeContext";

export function DropdownMenu({ username, avatar, userDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLogout, setIsLogout] = useState(false);
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isDarkMode, toggleDarkMode } = useAppTheme();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Detect if device is mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);

    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  const handleOpenPopup = () => setIsSettingOpen(true);
  const handleClosePopup = () => setIsSettingOpen(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("user");
    dispatch(logout());
    toast.success("Signed out successfully");
    setIsLogout(true);
    setTimeout(() => navigate("/"), 2000);
  };

  // Hover handlers
  const handleMouseEnter = () => {
    if (!isMobile) {
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setIsOpen(false);
    }
  };

  // Click handler for mobile
  const handleClick = () => {
    if (isMobile) {
      setIsOpen(!isOpen);
    }
  };

  const capitalizeFirst = (str) => {
    return str?.charAt(0)?.toUpperCase() + str?.slice(1)?.toLowerCase();
  };

  if (isLogout) {
    return (
      <Loader text="Logging Out" subtext="Redirecting you to homepage..." />
    );
  }

  return (
    <>
      <SettingPanel isOpen={isSettingOpen} onClose={handleClosePopup} />
      <div
        className="relative"
        ref={dropdownRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          onClick={handleClick}
          className="cursor-pointer"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <Avatar
            src={avatar}
            name={username}
            alt="User Avatar"
            size={40}
            className="rounded-xl"
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-950 
                         rounded-lg shadow-xl z-50 border border-gray-200 dark:border-gray-700 
                         overflow-hidden origin-top-right"
              onMouseEnter={!isMobile ? handleMouseEnter : undefined}
              onMouseLeave={!isMobile ? handleMouseLeave : undefined}
            >
              <div className="p-1 space-y-1">
                {/* User Info Section */}
                {userDetails && (
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={avatar}
                        name={username}
                        alt="User Avatar"
                        size={40}
                        className="h-10 w-10 rounded-full"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {capitalizeFirst(username)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {userDetails?.email}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Main Menu Items */}
                <motion.button
                  whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    navigate("/profile");
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2.5 text-sm 
                             text-gray-700 dark:text-gray-300 rounded-md transition-colors"
                >
                  <User className="h-4 w-4 mr-3" />
                  <span>Profile</span>
                </motion.button>

                <motion.button
                  whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleOpenPopup();
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2.5 text-sm 
                             text-gray-700 dark:text-gray-300 rounded-md transition-colors"
                >
                  <Settings className="h-4 w-4 mr-3" />
                  <span>Settings</span>
                </motion.button>

                <motion.button
                  whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    navigate("/billing");
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2.5 text-sm 
                             text-gray-700 dark:text-gray-300 rounded-md transition-colors"
                >
                  <CreditCard className="h-4 w-4 mr-3" />
                  <span>Billing</span>
                </motion.button>

                {/* Dark Mode Toggle */}
                <motion.div
                  whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-between w-full px-4 py-2.5 text-sm 
                             text-gray-700 dark:text-gray-300 rounded-md cursor-pointer"
                >
                  <div
                    className="flex items-center flex-1"
                    onClick={toggleDarkMode}
                  >
                    {isDarkMode ? (
                      <Sun className="h-4 w-4 mr-3" />
                    ) : (
                      <Moon className="h-4 w-4 mr-3" />
                    )}
                    <span>{isDarkMode ? "Light Mode" : "Dark Mode"}</span>
                  </div>
                  <div className="hidden" onClick={(e) => e.stopPropagation()}>
                    <ThemeToggle />
                  </div>
                </motion.div>

                <div className="border-t border-gray-200 dark:border-gray-700 mx-3 my-1"></div>

                {/* Help & Sign Out */}
                <motion.button
                  whileHover={{ backgroundColor: "rgba(100, 116, 139, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    navigate("/help");
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2.5 text-sm 
                             text-gray-700 dark:text-gray-300 rounded-md transition-colors"
                >
                  <HelpCircle className="h-4 w-4 mr-3" />
                  <span>Help & Support</span>
                </motion.button>

                <motion.button
                  whileHover={{ backgroundColor: "rgba(239, 68, 68, 0.1)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2.5 text-sm 
                             text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 
                             rounded-md transition-colors"
                >
                  <LogOut className="h-4 w-4 mr-3" />
                  <span>Sign out</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}