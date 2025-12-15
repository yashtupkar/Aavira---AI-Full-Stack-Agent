import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Menu,
  LogOut,
  Info,
  CreditCard,
  Phone,
  LayoutDashboard,
  Settings,
  User,
  ChevronRight,
  Sparkles,
  Zap,
  Folders,
} from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, setUser } from "../../../redux/authSlice";
import { toast } from "react-hot-toast";
import { fetchUserData } from "../../../redux/authActions";
import { DropdownMenu } from "./Dropdown";
import { userData } from "../../context/UserDetailContext";
import TokenCounter from "./tokenCounterUpgrade";
import InboxDropdown from "./InboxDropdown";
import Logo from "../globalComponents/Logo";
import { TbMenuDeep } from "react-icons/tb";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import CustomAvatar from "./CustomAvatar";

const Navbar = ({ scrollContainerRef }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { userDetails } = userData();
  const { user } = useSelector((state) => state.auth);

  const apiURL = import.meta.env.VITE_BASE_URL;

  const [userAvatar, setUserAvatar] = useState(user?.avatar || "");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (token && userId && !user) {
      fetchUserData(token, userId, dispatch, setUser);
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (user?.avatar) {
      setUserAvatar(user.avatar);
    }
  }, [user]);

  // Handle Scroll
  useEffect(() => {
    const scrollContainer = scrollContainerRef?.current;
    if (!scrollContainer) return;

    const handleScroll = () => {
      setIsScrolled(scrollContainer.scrollTop > 10);
    };

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, [scrollContainerRef]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    localStorage.clear();
    try {
      dispatch(logout());
      const response = await axios.post(`${apiURL}/auth/logout`, { user });
      if (response.data.success) {
        toast.success("Sign Out Successfully");
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      }
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Error during logout. Please try again.");
    }
  };

  const menuItems = [
    { name: "About", link: "/about", icon: Info },
    { name: "Pricing", link: "/pricing", icon: CreditCard },
    { name: "Contact", link: "/contact", icon: Phone },
  ];

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 right-0 z-50"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <nav
          className={`transition-all duration-300 ease-out
          w-full px-4 md:px-6 py-3
          flex items-center justify-between
        
          ${
            isScrolled
              ? `bg-white/80 dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800`
              : "bg-transparent border-b border-transparent"
          }
          text-black dark:text-white`}
        >
          {/* Left: Logo + Desktop Nav */}
          <div className="flex items-center gap-8">
            <div
              onClick={() => navigate("/")}
              className="cursor-pointer flex gap-2 items-center hover:opacity-80 transition-all duration-200"
            >
              <Logo width={8} height={8} className="rounded" />
              <h1 className="text-lg md:text-2xl  tracking-tight">Devplex</h1>
            </div>

            {/* Desktop Menu Items */}
            <ul className="hidden lg:flex items-center space-x-1 text-sm font-medium">
              {menuItems.map((item, index) => (
                <li key={index}>
                  <Link
                    to={item.link}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                      location.pathname === item.link
                        ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                {/* Always Visible: Inbox */}
                <InboxDropdown />

                {/* Desktop: Projects Button */}
                <button
                  onClick={() => navigate("/projects")}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-700 dark:hover:bg-indigo-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <Folders size={18}/>
                 My Projects
                </button>

                {/* Desktop: Token Counter */}
                <div className="hidden md:block">
                  <TokenCounter />
                </div>

                {/* Desktop: User Dropdown */}
                <div className="hidden md:block">
                  <DropdownMenu username={user?.name} />
                </div>
              </>
            ) : (
              <>
                {/* Desktop: Auth Buttons */}
                <div className="hidden md:flex items-center gap-3">
                  <InboxDropdown />
                  <button
                    onClick={() => navigate("/login")}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => navigate("/signup")}
                    className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 shadow-lg shadow-indigo-600/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  >
                    Join Waitlist
                  </button>
                </div>

                {/* Mobile: Inbox (Logged Out) */}
                <div className="md:hidden flex items-center gap-2">
                  <InboxDropdown />
                </div>
              </>
            )}

            {/* Mobile Menu Trigger (Hamburger) - Always visible on mobile */}
            <button
              className="md:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-gray-300 transition-colors"
              onClick={() => setIsOpen(true)}
              aria-label="Open menu"
            >
              <TbMenuDeep size={24} />
            </button>
          </div>
        </nav>
      </motion.div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 dark:bg-black/60 backdrop-blur-sm z-[60] md:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-[280px] sm:w-[320px] bg-white dark:bg-zinc-900 shadow-2xl z-[70] md:hidden border-l border-gray-200 dark:border-zinc-800 overflow-y-auto"
            >
              <div className="flex flex-col h-full">
                {/* Drawer Header */}
                <div className="p-4 flex items-center justify-between border-b border-gray-100 dark:border-zinc-800">
                  <span className="font-bold text-lg">Menu</span>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Drawer Content */}
                <div className="flex-1 p-4 space-y-6">
                  {user ? (
                    // Logged In Content
                    <>
                      {/* User Profile Card */}
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-800">
                        <CustomAvatar user={user?.name} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">
                            {user?.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {user?.email}
                          </p>
                        </div>
                      </div>

                      {/* Token Counter (Mobile View) */}
                      <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-500/20">
                        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                          <Sparkles size={16} />
                          <span className="text-sm font-medium">Tokens</span>
                        </div>
                        <TokenCounter />
                      </div>

                      {/* Main Navigation */}
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 mb-2">
                          Navigation
                        </p>
                        <Link
                          to="/projects"
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                            location.pathname === "/projects"
                              ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
                              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <LayoutDashboard size={18} />
                          <span className="font-medium text-sm">Projects</span>
                        </Link>
                        {menuItems.map((item, index) => (
                          <Link
                            key={index}
                            to={item.link}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                              location.pathname === item.link
                                ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
                                : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <item.icon size={18} />
                            <span className="font-medium text-sm">
                              {item.name}
                            </span>
                          </Link>
                        ))}
                      </div>

                      <div className="border-t border-gray-100 dark:border-zinc-800 my-2" />

                      {/* Account Actions */}
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 mb-2">
                          Account
                        </p>
                        <button
                          onClick={() => navigate("/settings")}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-200 transition-colors text-left"
                        >
                          <Settings size={18} />
                          <span className="font-medium text-sm">Settings</span>
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors text-left"
                        >
                          <LogOut size={18} />
                          <span className="font-medium text-sm">Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    // Logged Out Content
                    <>
                      <div className="space-y-1">
                        {menuItems.map((item, index) => (
                          <Link
                            key={index}
                            to={item.link}
                            className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                              location.pathname === item.link
                                ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
                                : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <item.icon size={18} />
                            <span className="font-medium">{item.name}</span>
                          </Link>
                        ))}
                      </div>

                      <div className="border-t border-gray-100 dark:border-zinc-800 my-4" />

                      <div className="space-y-3">
                        <button
                          onClick={() => navigate("/login")}
                          className="w-full py-3 px-4 rounded-xl border border-gray-200 dark:border-zinc-700 font-semibold text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        >
                          Login
                        </button>
                        <button
                          onClick={() => navigate("/signup")}
                          className="w-full py-3 px-4 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-400 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                        >
                          Join Waitlist
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
