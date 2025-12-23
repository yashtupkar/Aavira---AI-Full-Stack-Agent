import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Settings,
  LogOut,
  User,
  CreditCard,
  ShieldCheck,
  LayoutDashboard,
  BarChart,
} from "lucide-react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { logout } from "../../../redux/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import Loader from "./Loader";
import { useAppTheme } from "../../context/AppThemeContext";
import CustomAvatar from "./CustomAvatar";
import { userData } from "../../context/UserDetailContext";

export function DropdownMenu({
  user,
  username,
  userDetails: propUserDetails,
  size = "xs",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLogout, setIsLogout] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isDarkMode } = useAppTheme();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Get userDetails from context if not provided as prop
  const { userDetails: contextUserDetails } = userData();
  const { user: reduxUser } = useSelector((state) => state.auth);

  // Prioritize passed user prop, then propUserDetails, then context, then redux
  const userDetails =
    user || propUserDetails || contextUserDetails || reduxUser;

  const displayUsername =
    username || userDetails?.name || userDetails?.username || "User";
  const isAdminUser = userDetails?.role === "admin";

  // Get subscription details dynamically
  const subscriptionDetails = useMemo(() => {
    return userDetails?.subscription || null;
  }, [userDetails?.subscription]);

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

  const menuItems = [
    {
      label: "View Profile",
      icon: User,
      action: () => {
        navigate("/profile?tab=profile");
        setIsOpen(false);
      },
    },
    {
      label: "Settings",
      icon: Settings,
      action: () => {
        navigate("/settings");
        setIsOpen(false);
      },
    },
    {
      label: "Subscription",
      icon: CreditCard,
      action: () => {
        navigate("/profile?tab=billing");
        setIsOpen(false);
      },
    },
    {
      label: "Usage",
      icon: BarChart,
      action: () => {
        navigate("/profile?tab=usage");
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
      <div
        className="relative"
        ref={dropdownRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          onClick={handleClick}
          className="cursor-pointer outline-none rounded-full  transition-all duration-200  "
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <CustomAvatar
            user={userDetails}
            isOnline={true}
            showStatus={true}
            size={size}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <Motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="absolute right-0 mt-2 w-64 rounded-2xl shadow-xl shadow-black/20 z-50 origin-top-right 
                         border border-gray-200 dark:border-white/10 bg-white dark:bg-zinc-900 overflow-hidden"
              onMouseEnter={!isMobile ? handleMouseEnter : undefined}
              onMouseLeave={!isMobile ? handleMouseLeave : undefined}
            >
              {userDetails && (
                <div className="px-4 py-4 border-b border-gray-100 dark:border-white/5">
                  <div className="flex items-center gap-3">
                    <CustomAvatar
                      user={userDetails}
                      isOnline={true}
                      showStatus={true}
                      size="xs"
                    />{" "}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {capitalizeFirst(displayUsername)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {userDetails?.email}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-2 space-y-0.5">
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="group flex w-full items-center justify-between rounded-lg 
                               px-3 py-2 text-sm text-gray-600 dark:text-gray-300 
                               hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon
                        size={16}
                        strokeWidth={2}
                        className="text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors"
                      />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="h-px bg-gray-100 dark:bg-white/5 mx-2 my-1" />

              <div className="p-2 pt-1 space-y-0.5">
                {isAdminUser &&
                  (location.pathname.startsWith("/admin") ? (
                    <button
                      onClick={() => {
                        navigate("/");
                        setIsOpen(false);
                      }}
                      className="group flex w-full items-center justify-between rounded-lg 
                                  px-3 py-2 text-sm text-indigo-600 dark:text-indigo-400 
                                  hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <LayoutDashboard size={16} strokeWidth={2} />
                        <span className="font-medium">Homepage</span>
                      </div>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        navigate("/admin/dashboard");
                        setIsOpen(false);
                      }}
                      className="group flex w-full items-center justify-between rounded-lg 
                                  px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400 
                                  hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <ShieldCheck size={16} strokeWidth={2} />
                        <span className="font-medium">Admin dashboard</span>
                      </div>
                    </button>
                  ))}

                <button
                  onClick={handleLogout}
                  className="group flex w-full items-center justify-between rounded-lg 
                              px-3 py-2 text-sm text-red-600 dark:text-red-400 
                              hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <LogOut size={16} strokeWidth={2} />
                    <span className="font-medium">Sign out</span>
                  </div>
                </button>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
