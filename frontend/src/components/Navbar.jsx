// import React, { useState, useEffect, useRef } from "react";
// import { X, Menu, LogOut, Linkedin } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import { logout, setUser } from "../../redux/authSlice";
// import Avatar from "react-avatar";
// import { toast } from "react-hot-toast";
// import { fetchUserData } from "../../redux/authActions";
// import { Link } from "react-router-dom";
// import { DropdownMenu } from "./Dropdown";


// const Navbar = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const menuRef = useRef(null);
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const { user, token } = useSelector((state) => state.auth);
//   const [userAvatar, setUserAvatar] = useState(user?.avatar || "");

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const userId = localStorage.getItem("userId");

//     if (token && userId && !user) {
//       fetchUserData(token, userId, dispatch, setUser);
//     }
//   }, [dispatch, user]); // Runs only when `user` changes

//   useEffect(() => {
//     if (user?.avatar) {
//       setUserAvatar(user.avatar);
//     }
//   }, [user]);

//   // Close menu when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (menuRef.current && !menuRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   // Add scroll effect
//   useEffect(() => {
//     const handleScroll = () => {
//       if (window.scrollY > 10) {
//         setIsScrolled(true);
//       } else {
//         setIsScrolled(false);
//       }
//     };

//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("userId");
//     localStorage.removeItem("user");

//     dispatch(logout());

//     toast.success("Sign Out Successfully");

//     setTimeout(() => {
//       window.location.href = "/";
//     }, 1000);
//   };

//   const menuItems = [
//     { name: "Home", link: "/" },
//     { name: "About", link: "/about" },
//     { name: "Pricing", link: "/pricing" },
//   ];

//   return (
//     <>
//       <nav
//         className={`w-full  text-white py-4 pl-10 pr-4 sm:px-6 md:px-10 flex items-center justify-between  sticky top-0 z-50 transition-all duration-300 ${
//           isScrolled
//             ? "py-3 bg-[#18181B] border-b border-white/10 backdrop-blur-sm"
//             : "bg-black"
//         }`}
//       >
//         {/* Logo + Name */}
//         <div
//           onClick={() => {
//             navigate("/");
//           }}
//           className="flex cursor-pointer items-center gap-1"
//         >
//           <img
//             src="/assets/logo.png"
//             alt="Devplex AI Logo"
//             className="h-8 w-auto"
//           />
//           <span className="text-xl font-semibold text-white">Devplex</span>
//         </div>

//         {/* Desktop Navigation */}
//         <ul className="hidden md:flex items-center space-x-6 text-white  text-sm">
//           {menuItems.map((item, index) => (
//             <li
//               key={index}
//               className="hover:text-gray-300 transition cursor-pointer"
//             >
//               <Link to={item.link}>{item.name}</Link>
//             </li>
//           ))}
//         </ul>

//         {/* Right Section */}
//         <div className="flex items-center gap-2">
//           {user ? (
//             <>
//               <div className="hidden md:flex items-center gap-4">
//                 <a
//                   href="https://www.linkedin.com/company/devplexai/"
//                   className="hover:text-gray-400 transition-colors"
//                   aria-label="LinkedIn"
//                 >
//                   <Linkedin size={20} />
//                 </a>
//                 <div className="flex items-center gap-1 p-1 rounded-full w-full border border-gray-700">
//                   <Avatar
//                     src={`${userAvatar}`}
//                     name={!user?.name ? user?.email : user?.name}
//                     alt="User Avatar"
//                     size={35}
//                     className="h-10 w-10 rounded-full"
//                   />
//                   <DropdownMenu username={user?.name} />
//                 </div>
//               </div>
//             </>
//           ) : (
//             <>
//               <div className="hidden md:flex items-center gap-4">
//                 <a
//                   href="https://www.linkedin.com/company/devplexai/"
//                   className="hover:text-gray-400 transition-colors"
//                   aria-label="LinkedIn"
//                 >
//                   <Linkedin size={20} />
//                 </a>
//                 <button
//                   onClick={() => navigate("/login")}
//                   className="text-gray-400 bg-gray-800 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-900 cursor-pointer transition"
//                 >
//                   Sign in
//                 </button>
//                 <button
//                   onClick={() => navigate("/signup")}
//                   className="bg-blue-500 px-3 py-2 cursor-pointer rounded-md text-sm font-medium hover:bg-blue-600 transition"
//                 >
//                   Get Started
//                 </button>
//               </div>
//             </>
//           )}

//           {/* Mobile Menu Toggle */}
//           <div className="flex items-center gap-2 md:hidden">
//             <a
//               href="https://www.linkedin.com/company/devplexai/"
//               className="hover:text-gray-400 transition-colors"
//               aria-label="LinkedIn"
//             >
//               <Linkedin size={20} />
//             </a>
//             {user && (
//               <Avatar
//                 src={`${userAvatar}`}
//                 name={!user?.name ? user?.email : user?.name}
//                 alt="User Avatar"
//                 size={35}
//                 className="rounded-full"
//               />
//             )}
//           </div>

//           <button
//             className="md:hidden focus:outline-none"
//             onClick={() => setIsOpen(!isOpen)}
//             aria-label="Toggle menu"
//           >
//             {isOpen ? <X size={24} /> : <Menu size={24} />}
//           </button>
//         </div>

//         {/* Mobile Navigation */}
//         <div
//           ref={menuRef}
//           className={`fixed md:hidden top-16 left-0 w-full bg-black border-b border-white/10 transition-all duration-300 ease-in-out ${
//             isOpen ? "opacity-100 visible" : "opacity-0 invisible"
//           }`}
//         >
//           <ul className="flex flex-col space-y-0 text-gray-300">
//             {menuItems.map((item, index) => (
//               <li
//                 key={index}
//                 className="hover:text-white transition cursor-pointer border-b border-white/10"
//               >
//                 <a
//                   href={item.link}
//                   className="block px-6 py-4"
//                   onClick={() => setIsOpen(false)}
//                 >
//                   {item.name}
//                 </a>
//               </li>
//             ))}
//             {user ? (
//               <>
//                 <li className="hover:text-white transition cursor-pointer border-b border-white/10">
//                   <div
//                     onClick={() => {
//                       navigate("/profile");
//                       setIsOpen(false);
//                     }}
//                     className="flex items-center gap-3 px-6 py-4"
//                   >
//                     <Avatar
//                       src={`${userAvatar}`}
//                       alt="User Avatar"
//                       name={!user?.name ? user?.email : user?.name}
//                       size={40}
//                       className="h-10 w-10 rounded-full"
//                     />
//                     <span>{user.name}</span>
//                   </div>
//                 </li>
//                 <li className="hover:text-white transition cursor-pointer">
//                   <button
//                     onClick={handleLogout}
//                     className="w-full text-left px-6 py-4 flex items-center gap-2"
//                   >
//                     <LogOut size={18} /> Sign Out
//                   </button>
//                 </li>
//               </>
//             ) : (
//               <>
//                 <li className="hover:text-white transition cursor-pointer border-b border-white/10">
//                   <a
//                     href="/login"
//                     className="block px-6 py-4"
//                     onClick={() => setIsOpen(false)}
//                   >
//                     Sign in
//                   </a>
//                 </li>
//                 <li className="hover:text-white transition cursor-pointer">
//                   <a
//                     href="/signup"
//                     className="block px-6 py-4 text-blue-400"
//                     onClick={() => setIsOpen(false)}
//                   >
//                     Get Started
//                   </a>
//                 </li>
//               </>
//             )}
//           </ul>
//         </div>
//       </nav>
//     </>
//   );
// };

// export default Navbar;
import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Menu,
  LogOut,
  Linkedin,
  User,
  Settings,
  Home,
  Info,
  CreditCard,
  LogIn,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, setUser } from "../../redux/authSlice";
import Avatar from "react-avatar";
import { toast } from "react-hot-toast";
import { fetchUserData } from "../../redux/authActions";
import { Link } from "react-router-dom";
import { DropdownMenu } from "./Dropdown";
import UpgradePremiumbtn from "./UpgradePremiumbtn";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const menuRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, token } = useSelector((state) => state.auth);
  const [userAvatar, setUserAvatar] = useState(user?.avatar || "");
  console.log({ user });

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

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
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
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Add scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("user");

    dispatch(logout());
    toast.success("Sign Out Successfully");

    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  };

  const menuItems = [
    { name: "Home", link: "/", icon: <Home size={16} /> },
    { name: "About", link: "/about", icon: <Info size={16} /> },
    { name: "Pricing", link: "/pricing", icon: <CreditCard size={16} /> },
  ];

  return (
    <nav
      className={`w-full fixed top-0  text-white  ${
        user ? "pl-10 py-4" : "p-4"
      } pr-4 sm:px-6 md:px-4 flex items-center justify-between  z-50 transition-all duration-300 ${
        isScrolled ? "py-3 bg-black/40 backdrop-blur-lg " : "bg-black"
      }`}
    >
      {/* Logo + Name */}
      <div className="flex items-center gap-4">
        <div
          onClick={() => navigate("/")}
          className="flex items-center cursor-pointer group"
        >
          <img
            src="/assets/logo.png"
            alt="Devplex AI Logo"
            className="h-10 w-auto group-hover:scale-110 transition-transform duration-300"
          />

          <div className="flex flex-col">
            <span className="text-lg text-white">Devplex</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center space-x-1 text-gray-300 text-sm">
          {menuItems.map((item, index) => (
            <li key={index} className="relative group">
              <Link
                to={item.link}
                className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-gray-800 transition-all duration-200"
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
              <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300 opacity-0 group-hover:opacity-100" />
            </li>
          ))}
        </ul>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        <UpgradePremiumbtn />
        {user ? (
          <div className="hidden md:flex items-center gap-2">
            <a
              href="https://www.linkedin.com/company/devplexai/"
              className="p-2 hover:bg-gray-800 rounded-md transition-colors"
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin size={18} className="text-white" />
            </a>

            <div className="flex items-center bg-gray-900 gap-1 p-1 rounded-full w-full border border-gray-700">
              <Avatar
                src={`${userAvatar}`}
                name={!user?.name ? user?.email : user?.name}
                alt="User Avatar"
                size={35}
                className="h-10 w-10 rounded-full"
              />
              <DropdownMenu username={user?.name} />
            </div>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-3">
            <a
              href="https://www.linkedin.com/company/devplexai/"
              className="p-2 hover:bg-gray-800 rounded-md transition-colors"
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin size={18} className="text-white" />
            </a>
            <button
              onClick={() => navigate("/login")}
              className="text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-800 hover:text-white px-2 py-1.5 rounded-md text-sm font-medium hover:bg-gray-700 transition-all duration-200"
            >
              <LogIn size={16} />
              Sign in
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 shadow-md shadow-blue-500/20 hover:shadow-blue-500/40"
            >
              Get Started
            </button>
          </div>
        )}

        {/* Mobile Section */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href="https://www.linkedin.com/company/devplexai/"
            className="p-2 hover:bg-gray-800 rounded-md transition-colors"
            aria-label="LinkedIn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin size={18} className="text-white" />
          </a>
          <div className="flex gap-1 items-center">
            {user && (
              <div
                onClick={() => navigate("/profile")}
                className="cursor-pointer"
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
              className="menu-button p-2 hover:bg-gray-800 rounded-md transition-colors focus:outline-none"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          ref={menuRef}
          className="fixed md:hidden top-16 left-0 w-full bg-gray-950 border-b border-gray-800 shadow-lg shadow-black/50 z-40"
          style={{
            animation: "slideDown 0.3s ease forwards",
          }}
        >
          <ul className="flex flex-col text-gray-300">
            {menuItems.map((item, index) => (
              <li key={index} className="border-b border-gray-800">
                <Link
                  to={item.link}
                  className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              </li>
            ))}

            {user ? (
              <>
                <li className="border-b border-gray-800">
                  <div
                    onClick={() => {
                      navigate("/profile");
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition-colors cursor-pointer"
                  >
                    <User size={16} />
                    <span>Profile</span>
                  </div>
                </li>
                <li className="border-b border-gray-800">
                  <div
                    onClick={() => {
                      navigate("/settings");
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition-colors cursor-pointer"
                  >
                    <Settings size={16} />
                    <span>Settings</span>
                  </div>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-6 py-4 flex items-center gap-3 text-red-400 hover:bg-gray-800 transition-colors"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="border-b border-gray-800">
                  <Link
                    to="/login"
                    className="block px-6 py-4 hover:bg-gray-800 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    to="/signup"
                    className="block px-6 py-4 text-blue-400 hover:bg-gray-800 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Get Started
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      )}

      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;