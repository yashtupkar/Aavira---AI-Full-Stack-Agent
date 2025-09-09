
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
import Logo from "../globalComponents/Logo";
import { TbMenuDeep } from "react-icons/tb";
import { motion } from "framer-motion";

const Navbar = ({ scrollContainerRef }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userDetails } = userData();
  const { user } = useSelector((state) => state.auth);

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

  const handleLogout = () => {
    localStorage.clear();
    dispatch(logout());
    toast.success("Sign Out Successfully");
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  };

  const menuItems = [
    { name: "About us", link: "/about", icon: <Info size={18} /> },
    { name: "Pricing", link: "/pricing", icon: <CreditCard size={18} /> },
    {
      name: "Chat",
      link: "/chatbot",
      icon: <MessageSquareQuote size={18} />,
    },
    { name: "FAQ's", link: "/faq", icon: <Lightbulb size={18} /> },

    { name: "Contact", link: "/contact", icon: <Phone size={18} /> },
  ];

  return (
   <motion.div 
  className="fixed top-2 left-0 right-0 z-50"
  initial={{ y: -50, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{ duration: 1.0, ease: "easeOut" }}
>
  <nav
    className={`w-[90%] md:w-[70%] mx-auto rounded-full transition-all duration-300 
        py-2 px-4 sm:px-10 md:px-8 flex items-center justify-between 
          ${
            isScrolled
              ? "py-2 md:py-3 bg-white dark:bg-zinc-800/60 backdrop-blur-lg border border-white/20 dark:border-gray-700/50 shadow-lg"
              : "bg-transparent border-transparent"
          }
          text-black dark:text-white`}
  >
        {/* Logo + Desktop Nav */}
        <div className="flex items-center gap-4">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer  flex gap-2 items-center hover:opacity-80 transition-opacity"
          >
            <Logo />
            <h1 className="text-xl md:text-2xl ">Devplex</h1>
          </div>
        

          <ul className="hidden lg:flex items-center space-x-1 text-gray-600 dark:text-gray-400 cursor-pointer text-md">
            {menuItems.map((item, index) => (
              <li key={index} className="relative group">
                <Link
                  to={item.link}
                  className="flex  items-center gap-1 px-4 py-2 rounded-md transition-all duration-300 group-hover:text-gray-900 dark:group-hover:text-white"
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
        <div className="flex items-center gap-3">
          <span className="hidden md:block"> {!user && <ThemeToggle />}</span>
          {user ? (
            <>
              <span className="hidden md:block"><TokenCounter /></span>

              <div className="flex items-center gap-2">
                <DropdownMenu username={user?.name} avatar={userAvatar} />
              </div>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={() => navigate("/login")}
                className="text-gray-700 cursor-pointer dark:text-gray-300 flex items-center gap-2 px-4 py-2 rounded-md text-md  transition-all duration-200 relative group"
              >
                <span className="relative">
                  Login
                  <span className="absolute left-1/2 -bottom-1 w-0 h-0.5 bg-current transition-all duration-300 group-hover:left-0 group-hover:w-full"></span>
                </span>
              </button>
              <button
                onClick={() => navigate("/signup")}
                className="bg-gradient-to-r from-green-500 cursor-pointer to-blue-500 flex gap-2 items-center hover:bg-blue-500 px-4 py-3 rounded-full text-md font-medium transition-all duration-200 text-white hover:shadow-lg hover:shadow-blue-500/20"
              >
                Join Waitlist
              </button>
            </div>
          )}

          {/* Mobile Section */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex gap-1 items-center">
              {user && (
                <div
                  onClick={() => navigate("/profile")}
                  className="cursor-pointer hidden md:block"
                >
                  <Avatar
                    src={userAvatar}
                    name={!user?.name ? user?.email : user?.name}
                    alt="User Avatar"
                    size={32}
                    className="rounded-full "
                    textSizeRatio={2}
                  />
                </div>
              )}
              <button
                className="menu-button w-14 p-2 flex items-center justify-center rounded-full  hover:bg-zinc-500 bg-black text-white transition-colors"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle menu"
              >
                {isOpen ? <X size={24} /> : <TbMenuDeep size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {/* {isOpen && (
          <div
            ref={menuRef}
            className={`fixed md:hidden  ${
            isScrolled ? "right-0" : "right-4" }  top-13  w-[200px] shadow-lg shadow-black/50 rounded-xl z-20 
              ${
                isScrolled
                  ? "bg-white/90 dark:bg-black backdrop-blur-lg border-b border-white/20 dark:border-gray-700/50"
                  : "bg-white/95 dark:bg-gray-950/95 backdrop-blur-sm border-b border-gray-300/50 dark:border-gray-800/50"
              }`}
          >
            <ul className="flex flex-col text-gray-700 dark:text-gray-300">
              {menuItems.map((item, index) => (
                <li
                  key={index}
                  className="border-b border-gray-300 dark:border-gray-800"
                >
                  <Link
                    to={item.link}
                    className="flex items-center gap-3 px-6 py-4 hover:bg-gray-100 dark:hover:bg-zinc-900 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}

              {user ? (
                <>
                  <li className="border-b border-gray-300 dark:border-zinc-800">
                    <div
                      onClick={() => {
                        navigate("/settings");
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-3 px-6 py-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                    >
                      <Settings size={16} />
                      <span>Settings</span>
                    </div>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-6 py-4 flex items-center gap-3 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="border-b border-gray-300 cursor-pointer dark:border-gray-800">
                    <Link
                      to="/login"
                      className="flex items-center  gap-3 px-6 py-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <LogIn size={16} />
                      <span>Login</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="flex items-center gap-3 px-6 py-4 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <Sparkles size={16} />
                      <span>Try Now</span>
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        )} */}

        {isOpen && (
          <div
            ref={menuRef}
            className={`fixed md:hidden ${
              isScrolled ? "right-0" : "right-4"
            } top-14 w-[180px] shadow-lg p-2 shadow-black/30 rounded-xl z-20 
    bg-white dark:bg-zinc-900 `}
          >
            <ul className="flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-gray-800 dark:text-gray-200 text-sm">
              {menuItems.map((item, index) => (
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