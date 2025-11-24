import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Settings,
  LogOut,
  User,
  ChevronDown,
  CreditCard,
  HelpCircle,
  Moon,
  Sun,
  Coins,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { logout } from "../../../redux/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import SettingPanel from "./SettingPanel";
import { useNavigate } from "react-router-dom";
import Loader from "./Loader";
import { ThemeToggle } from "./ThemeTogler";
import { useAppTheme } from "../../context/AppThemeContext";
import CustomAvatar from "./CustomAvatar";
import { userData } from "../../context/UserDetailContext";

export function DropdownMenu({ username, userDetails: propUserDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLogout, setIsLogout] = useState(false);
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isDarkMode, toggleDarkMode } = useAppTheme();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Get userDetails from context if not provided as prop
  const { userDetails: contextUserDetails } = userData();
  const { user } = useSelector((state) => state.auth);
  const userDetails = propUserDetails || contextUserDetails;

  // Get subscription details dynamically
  const subscriptionDetails = useMemo(() => {
    return userDetails?.subscription || user?.subscription || null;
  }, [userDetails?.subscription, user?.subscription]);

  // Calculate credits/tokens
  const tokensUsed = subscriptionDetails?.tokensUsed || 0;
  const tokensAllocated = subscriptionDetails?.tokensAllocated || 500000;
  const remainingTokens =
    subscriptionDetails?.remainingTokens ?? tokensAllocated - tokensUsed;
  // Progress bar shows remaining credits (starts at 100% and decreases as credits are used)
  const remainingPercentage =
    tokensAllocated > 0 ? (remainingTokens / tokensAllocated) * 100 : 100;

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

  // Format large numbers with K/M suffix
  const formatTokens = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num?.toString() || "0";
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
          {/* <Avatar
            src={avatar}
            name={username}
            alt="User Avatar"
            size={40}
            className="rounded-xl"
          /> */}

          <CustomAvatar user={username} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute right-0 mt-2 w-70 bg-white dark:bg-zinc-900/80 backdrop-blur-sm 
                         rounded-lg shadow-xl z-50 border border-gray-200 dark:border-zinc-700 
                         overflow-hidden origin-top-right max-h-[85vh] overflow-y-auto"
              onMouseEnter={!isMobile ? handleMouseEnter : undefined}
              onMouseLeave={!isMobile ? handleMouseLeave : undefined}
            >
              <div className="p-1 space-y-1">
                {/* User Info Section */}
                {userDetails && (
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <CustomAvatar user={username} />
                      <div className="flex-1 min-w-0">
                        
                        <p className="text-sm text-gray-500 dark:text-gray-200 truncate">
                          {userDetails?.email}
                        </p>
                        {/* Plan Badge */}
                        {subscriptionDetails && (
                          <p className="text-xs mt-1">
                            <span
                              className={`inline-flex items-center text-xs px-2 py-0.5 rounded font-medium ${
                                subscriptionDetails.plan === "free"
                                  ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
                                  : subscriptionDetails.plan === "starter"
                                  ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                                  : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                              }`}
                            >
                              {subscriptionDetails.plan === "free"
                                ? "Free"
                                : subscriptionDetails.plan === "starter"
                                ? "Starter"
                                : subscriptionDetails.plan === "business"
                                ? "Business"
                                : capitalizeFirst(
                                    subscriptionDetails.plan || "Free"
                                  )}{" "}
                              Plan
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Credits/Tokens Section */}
                {subscriptionDetails && (
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Coins className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Credits
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-gray-900 dark:text-white">
                          {formatTokens(remainingTokens)} /{" "}
                          {formatTokens(tokensAllocated)}
                        </span>
                      </div>
                      {/* Progress Bar - Shows remaining credits (starts at 100%) */}
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: "100%" }}
                          animate={{
                            width: `${Math.min(remainingPercentage, 100)}%`,
                          }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          className={`h-full rounded-full ${
                            remainingPercentage < 20
                              ? "bg-red-500 dark:bg-red-400"
                              : remainingPercentage < 50
                              ? "bg-yellow-500 dark:bg-yellow-400"
                              : "bg-green-500 dark:bg-green-400"
                          }`}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 dark:text-gray-400">
                          Used: {formatTokens(tokensUsed)}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">
                          {remainingPercentage.toFixed(1)}% remaining
                        </span>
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
                {/* <motion.div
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
                </motion.div> */}

                <div className="border-t border-gray-200 dark:border-gray-700 mx-3 my-1"></div>

                {/* Sign Out */}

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
