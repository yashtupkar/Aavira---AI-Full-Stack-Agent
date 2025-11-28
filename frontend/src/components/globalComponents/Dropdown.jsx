import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Settings,
  LogOut,
  User,
  CreditCard,
  ShieldCheck,
  LayoutDashboard,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { logout } from "../../../redux/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import SettingPanel from "./SettingPanel";
import { useNavigate, useLocation } from "react-router-dom";
import Loader from "./Loader";
import { useAppTheme } from "../../context/AppThemeContext";
import CustomAvatar from "./CustomAvatar";
import { userData } from "../../context/UserDetailContext";

export function DropdownMenu({ username, userDetails: propUserDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLogout, setIsLogout] = useState(false);
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isDarkMode } = useAppTheme();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Get userDetails from context if not provided as prop
  const { userDetails: contextUserDetails } = userData();
  const { user } = useSelector((state) => state.auth);
  const userDetails = propUserDetails || contextUserDetails;
  const isAdminUser =
    userDetails?.role === "admin" || user?.role === "admin";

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

  const menuItems = [
    {
      label: "Profile",
      subtitle: "Personal info",
      icon: User,
      action: () => {
        navigate("/profile");
        setIsOpen(false);
      },
    },
    {
      label: "Settings",
      subtitle: "Workspace preferences",
      icon: Settings,
      action: () => {
        handleOpenPopup();
        setIsOpen(false);
      },
    },
    {
      label: "Billing",
      subtitle: "Usage & invoices",
      icon: CreditCard,
      action: () => {
        navigate("/billing");
        setIsOpen(false);
      },
    },
  ];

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
          className="cursor-pointer outline-none rounded-full ring-offset-2 ring-offset-white dark:ring-offset-black transition-all duration-200 focus:ring-2 focus:ring-indigo-500/50"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <CustomAvatar user={username} size="xs"/>
        </button>

        <AnimatePresence>
          {isOpen && (
            <Motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="absolute right-0 mt-3 w-[90vw] sm:w-[20rem] rounded-3xl shadow-2xl shadow-black/20 z-50 origin-top-right 
                         border border-gray-200/50 dark:border-white/10 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl overflow-hidden"
              onMouseEnter={!isMobile ? handleMouseEnter : undefined}
              onMouseLeave={!isMobile ? handleMouseLeave : undefined}
            >
              <div className="p-2">
                {userDetails && (
                  <div className="rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-white/5 dark:to-white/0 p-4 mb-2 border border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="ring-2 ring-white dark:ring-white/10 rounded-full">
                        <CustomAvatar user={username} size="xs" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {capitalizeFirst(userDetails?.name || username)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate font-medium">
                          {userDetails?.email}
                        </p>
                      </div>
                    </div>
                    
                    {subscriptionDetails && (
                      <div className="bg-white/50 dark:bg-black/20 rounded-xl p-3 border border-gray-200/50 dark:border-white/5">
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                            <Sparkles size={12} className="text-indigo-500" />
                            Credits
                          </span>
                          <span className="font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                            {formatTokens(remainingTokens)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-200 dark:bg-zinc-700 overflow-hidden">
                          <Motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(remainingPercentage, 100)}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full ${
                              remainingPercentage < 20
                                ? "bg-red-500"
                                : remainingPercentage < 50
                                ? "bg-yellow-500"
                                : "bg-gradient-to-r from-indigo-500 to-purple-500"
                            }`}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-1 px-1">
                  {menuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={item.action}
                      className="group flex w-full items-center justify-between rounded-xl 
                                 px-3 py-2.5 text-left transition-all duration-200
                                 hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 group-hover:bg-white dark:group-hover:bg-white/10 transition-colors shadow-sm ring-1 ring-gray-900/5 dark:ring-white/10">
                            <item.icon className="h-4 w-4" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold">
                                {item.label}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                                {item.subtitle}
                            </span>
                        </div>
                      </div>
                      <ChevronRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-gray-400" />
                    </button>
                  ))}
                </div>

                <div className="my-2 border-t border-gray-100 dark:border-white/5 mx-2" />

                <div className="px-1 pb-1 space-y-1">
                    {isAdminUser && (
                      location.pathname.startsWith('/admin') ? (
                        <button
                            onClick={() => {
                            navigate("/");
                            setIsOpen(false);
                            }}
                            className="group flex w-full items-center justify-between rounded-xl 
                                    px-3 py-2.5 text-sm font-medium text-indigo-700 
                                    dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-indigo-100/50 dark:bg-indigo-500/20 group-hover:bg-indigo-200/50 dark:group-hover:bg-indigo-500/30 transition-colors">
                                    <LayoutDashboard className="h-4 w-4" />
                                </div>
                                <span>Homepage</span>
                            </div>
                        </button>
                      ) : (
                        <button
                            onClick={() => {
                            navigate("/admin/dashboard");
                            setIsOpen(false);
                            }}
                            className="group flex w-full items-center justify-between rounded-xl 
                                    px-3 py-2.5 text-sm font-medium text-emerald-700 
                                    dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-emerald-100/50 dark:bg-emerald-500/20 group-hover:bg-emerald-200/50 dark:group-hover:bg-emerald-500/30 transition-colors">
                                    <ShieldCheck className="h-4 w-4" />
                                </div>
                                <span>Admin dashboard</span>
                            </div>
                        </button>
                      )
                    )}

                    <button
                    onClick={handleLogout}
                    className="group flex w-full items-center justify-between rounded-xl 
                                px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 
                                hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                    >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-red-100/50 dark:bg-red-500/20 group-hover:bg-red-200/50 dark:group-hover:bg-red-500/30 transition-colors">
                            <LogOut className="h-4 w-4" />
                        </div>
                        <span>Sign out</span>
                    </div>
                    </button>
                </div>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
