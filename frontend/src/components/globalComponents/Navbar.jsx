import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Menu,
  LogOut,
  Linkedin,
  User,
  Settings,
  LogIn,
  UserPlus,
  Sparkle,
  Sparkles,
  MessageSquareQuote,
  Info,
  CreditCard,
  Phone,
  Lightbulb,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, setUser } from "../../../redux/authSlice";
import Avatar from "react-avatar";
import { toast } from "react-hot-toast";
import { fetchUserData } from "../../../redux/authActions";
import { Link } from "react-router-dom";
import { DropdownMenu } from "./Dropdown";
import { userData } from "../../context/UserDetailContext";
import { ThemeToggle } from "./ThemeTogler";
import TokenCounter from "./tokenCounterUpgrade";
import InboxDropdown from "./InboxDropdown";
import Logo from "../globalComponents/Logo";
import { TbMenuDeep } from "react-icons/tb";
import { motion } from "framer-motion";
import axios from "axios";

const Navbar = ({ scrollContainerRef, workspaceNavButtons }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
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

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsOpen(false);
      }
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        !event.target.closest(".menu-button")
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;

    if (!scrollContainer) return;

    const handleScroll = () => {
      // 3. Check the scrollTop of the container, not window.scrollY
      setIsScrolled(scrollContainer.scrollTop > 10);
    };

    // 4. Add the event listener to the specific container
    scrollContainer.addEventListener("scroll", handleScroll);

    // 5. Clean up by removing the listener from the same container
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, [scrollContainerRef]);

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

  const handleScrollToWaitlist = () => {
    const section = document.getElementById("waitlist");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const menuItems = [
    { name: "About", link: "/about", icon: <Info size={18} /> },
    { name: "Pricing", link: "/pricing", icon: <CreditCard size={18} /> },
    { name: "Contact", link: "/contact", icon: <Phone size={18} /> },
  ];

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-50"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <nav
        className={`transition-all duration-300 ease-out
    w-full px-2 sm:px-4 md:px-6 py-2
        flex items-center justify-between
          ${
            isScrolled
              ? `bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md ${
                  user
                    ? "border-b border-zinc-200 dark:border-zinc-800"
                    : "border border-white/20 dark:border-gray-800"
                }`
              : "bg-transparent border-transparent"
          }
          text-black dark:text-white`}
      >
        {/* Logo + Desktop Nav */}
        <div className="flex items-center gap-8">
            <div
              onClick={() => navigate("/")}
              className="cursor-pointer flex gap-2 items-center hover:opacity-80 transition-all duration-200"
            >
              <Logo width={8} height={8} className="rounded"/>
              <h1 className="text-lg md:text-xl ">Devplex</h1>
            </div>

            <ul className="hidden lg:flex items-center space-x-1 text-gray-600 dark:text-white cursor-pointer text-sm">
              {menuItems.map((item, index) => (
                <li key={index} className="relative group">
                  <Link
                    to={item.link}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md transition-all duration-300 group-hover:text-gray-900 dark:group-hover:text-white"
                  >
                    <span className="relative">
                      {item.name}
                      <span className="absolute left-1/2 -bottom-1 w-0 h-0.5 bg-current transition-all duration-300 group-hover:left-0 rounded-full group-hover:w-full"></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
        </div>

        {/* Right Section */}
        {user ? (
          <motion.div
            className="flex items-center gap-2 sm:gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center gap-2 sm:gap-3">
               <button
                onClick={() => navigate("/projects")}
                className="text-gray-700 cursor-pointer dark:text-gray-300 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm  transition-all duration-200 relative group"
              >
                <span className="relative">
                  Projects
                  <span className="absolute left-1/2 -bottom-1 w-0 h-0.5 bg-current transition-all duration-300 group-hover:left-0 group-hover:w-full"></span>
                </span>
              </button>
              <InboxDropdown />
               <TokenCounter />
              <DropdownMenu username={user?.name} />
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-3">
                <InboxDropdown />
              <button
                onClick={() => navigate("/login")}
                className="text-gray-700 cursor-pointer dark:text-gray-300 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm  transition-all duration-200 relative group"
              >
                <span className="relative">
                  Login
                  <span className="absolute left-1/2 -bottom-1 w-0 h-0.5 bg-current transition-all duration-300 group-hover:left-0 group-hover:w-full"></span>
                </span>
              </button>
              <button
                onClick={() => navigate("/signup")}
                className="bg-indigo-500 cursor-pointer  flex gap-2 items-center hover:bg-indigo-600 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 text-white hover:shadow-lg hover:shadow-blue-500/20"
              >
                Join Waitlist
              </button>
            </div>

            {/* Mobile Section */}
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex gap-1 items-center">
                <button
                  className="menu-button  w-14 p-2 flex items-center justify-center rounded-full  hover:bg-zinc-500 dark:bg-white bg-black dark:text-gray-600 text-white transition-colors"
                  onClick={() => setIsOpen(!isOpen)}
                  aria-label="Toggle menu"
                >
                  {isOpen ? <X size={24} /> : <TbMenuDeep size={24} />}
                </button>
              </div>
            </div>
          </div>
        )}

        {isOpen && (
          <div
            ref={menuRef}
            className={`fixed lg:hidden ${
              isScrolled ? "right-0" : "right-4"
            } top-14 w-[180px] shadow-lg p-2 shadow-black/30 rounded-xl z-20 
    bg-white dark:bg-zinc-900 `}
          >
            <ul className="flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-gray-800 dark:text-gray-200 text-sm">
              {!user &&
                menuItems.map((item, index) => (
                  <li key={index}>
                    <Link
                      to={item.link}
                      className="block px-4 py-3 font-semibold text-zinc-500 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}

              {user ? (
                <>
                  <li>
                    <div
                      onClick={() => {
                        navigate("/settings");
                        setIsOpen(false);
                      }}
                      className="block px-4 py-3 font-semibold text-zinc-500 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      Settings
                    </div>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="block px-4 py-3 font-semibold text-zinc-500 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      Sign Out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="block px-4 py-3 font-semibold text-zinc-500 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      Login
                    </Link>
                  </li>
                  <li className="m-2 mt-3">
                    <button
                      onClick={() => {
                        navigate("/signup");
                        setIsOpen(false);
                      }}
                      className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:shadow-lg hover:shadow-blue-500/30 px-3 py-2.5 rounded-full text-sm font-medium transition-all duration-200 text-white"
                    >
                      Try Now
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        )}
      </nav>
    </motion.div>
  );
};

export default Navbar;
