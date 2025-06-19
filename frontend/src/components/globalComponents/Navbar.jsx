// import React, { useState, useEffect, useRef } from "react";
// import {
//   X,
//   Menu,
//   LogOut,
//   Linkedin,
//   User,
//   Settings,
//   Home,
//   Info,
//   CreditCard,
//   LogIn,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";
// import { logout, setUser } from "../../../redux/authSlice";
// import Avatar from "react-avatar";
// import { toast } from "react-hot-toast";
// import { fetchUserData } from "../../../redux/authActions";
// import { Link } from "react-router-dom";
// import { DropdownMenu } from "./Dropdown";
// import UpgradePremiumbtn from "../buttons/UpgradePremiumbtn";
// import { GiTwoCoins } from "react-icons/gi";
// import {userData} from "../../context/UserDetailContext"
// import { ThemeToggle } from "./ThemeTogler";


// const Navbar = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const menuRef = useRef(null);
//   const profileRef = useRef(null);
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const { userDetails } = userData();
  

//   const { user, token } = useSelector((state) => state.auth);
//   const [userAvatar, setUserAvatar] = useState(user?.avatar || "");

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const userId = localStorage.getItem("userId");

//     if (token && userId && !user) {
//       fetchUserData(token, userId, dispatch, setUser);
//     }
//   }, [dispatch, user]);

//   useEffect(() => {
//     if (user?.avatar) {
//       setUserAvatar(user.avatar);
//     }
//   }, [user]);

//   // Close menus when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (profileRef.current && !profileRef.current.contains(event.target)) {
//         setIsProfileOpen(false);
//       }
//       if (
//         menuRef.current &&
//         !menuRef.current.contains(event.target) &&
//         !event.target.closest(".menu-button")
//       ) {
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
//     { name: "Terms", link: "/terms-conditions" },
//     { name: "Chat bot", link: "/chatbot" },
//   ];

//   return (
//     <nav
//       className={`w-full  text-white border-b border-gray-800 ${
//         user ? "pl-10 py-2" : "p-2"
//       }  sm:px-6 md:px-4 flex items-center justify-between  z-40 transition-all duration-300 ${
//         isScrolled ? "py-3 bg-black/40 backdrop-blur-lg " : "bg-black"
//       }`}
//     >
//       {/* Logo + Name */}
//       <div className="flex items-center gap-4">
//         <div
//           onClick={() => {
//             navigate("/");
//           }}
//         >
//           {" "}
//           <img
//             src="/assets/logo.png"
//             alt="Devplex AI Logo"
//             className="h-9 md:h-10 w-auto "
//           />
//         </div>

//         {/* Desktop Navigation */}
//         <ul className="hidden md:flex items-center  space-x-1 text-gray-400 cursor-pointer text-sm">
//           {menuItems.map((item, index) => (
//             <li key={index} className="relative group">
//               <Link
//                 to={item.link}
//                 className="flex items-center gap-2 px-4 py-2 rounded-md  hover:text-white transition-all duration-200"
//               >
//                 <span>{item.name}</span>
//               </Link>
//             </li>
//           ))}
//         </ul>
//       </div>
//       <div className="flex bg-gray-800 px-3 py-2 text-sm rounded-full gap-1 items-center">
//         <GiTwoCoins className="text-2xl text-yellow-400" />
//         <span>
//           {userDetails?.subscription.tokensAllocated -
//             userDetails?.subscription.tokensUsed}
//         </span>
//       </div>
//       {/* Right Section */}
//       <div className="flex items-center gap-3">
//       <ThemeToggle/>
//         <UpgradePremiumbtn />
//         {user ? (
//           <div className="hidden md:flex items-center gap-2">
//             <a
//               href="https://www.linkedin.com/company/devplexai/"
//               className="p-2 hover:bg-gray-800 rounded-md transition-colors"
//               aria-label="LinkedIn"
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               <Linkedin size={18} className="text-white" />
//             </a>

//             <DropdownMenu username={user?.name} avatar={userAvatar} />
//           </div>
//         ) : (
//           <div className="hidden md:flex items-center gap-3">
//             <a
//               href="https://www.linkedin.com/company/devplexai/"
//               className="p-2 hover:bg-gray-800 rounded-md transition-colors"
//               aria-label="LinkedIn"
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               <Linkedin size={18} className="text-white" />
//             </a>
//             <button
//               onClick={() => navigate("/login")}
//               className="text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-800 hover:text-white px-2 py-1.5 rounded-md text-sm font-medium hover:bg-gray-700 transition-all duration-200"
//             >
//               <LogIn size={16} />
//               Sign in
//             </button>
//             <button
//               onClick={() => navigate("/signup")}
//               className="bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 shadow-md shadow-blue-500/20 hover:shadow-blue-500/40"
//             >
//               Get Started
//             </button>
//           </div>
//         )}

//         {/* Mobile Section */}
//         <div className="flex items-center gap-2 md:hidden">
//           <a
//             href="https://www.linkedin.com/company/devplexai/"
//             className="p-2 hover:bg-gray-800 rounded-md transition-colors"
//             aria-label="LinkedIn"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             <Linkedin size={18} className="text-white" />
//           </a>
//           <div className="flex gap-1 items-center">
//             {user && (
//               <div
//                 onClick={() => navigate("/profile")}
//                 className="cursor-pointer"
//               >
//                 <Avatar
//                   src={userAvatar}
//                   name={!user?.name ? user?.email : user?.name}
//                   alt="User Avatar"
//                   size={32}
//                   className="rounded-full "
//                   textSizeRatio={2}
//                 />
//               </div>
//             )}

//             <button
//               className="menu-button p-2 hover:bg-gray-800 rounded-md transition-colors focus:outline-none"
//               onClick={() => setIsOpen(!isOpen)}
//               aria-label="Toggle menu"
//             >
//               {isOpen ? <X size={20} /> : <Menu size={20} />}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Mobile Navigation */}
//       {isOpen && (
//         <div
//           ref={menuRef}
//           className="fixed md:hidden top-16 left-0 w-full bg-gray-950 border-b border-gray-800 shadow-lg shadow-black/50 z-40"
//           style={{
//             animation: "slideDown 0.3s ease forwards",
//           }}
//         >
//           {" "}
//           <ul className="flex flex-col text-gray-300">
//             {menuItems.map((item, index) => (
//               <li key={index} className="border-b border-gray-800">
//                 <Link
//                   to={item.link}
//                   className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition-colors"
//                   onClick={() => setIsOpen(false)}
//                 >
//                   {item.icon}
//                   <span>{item.name}</span>
//                 </Link>
//               </li>
//             ))}

//             {user ? (
//               <>
//                 <li className="border-b border-gray-800">
//                   <div
//                     onClick={() => {
//                       navigate("/profile");
//                       setIsOpen(false);
//                     }}
//                     className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition-colors cursor-pointer"
//                   >
//                     <User size={16} />
//                     <span>Profile</span>
//                   </div>
//                 </li>
//                 <li className="border-b border-gray-800">
//                   <div
//                     onClick={() => {
//                       navigate("/settings");
//                       setIsOpen(false);
//                     }}
//                     className="flex items-center gap-3 px-6 py-4 hover:bg-gray-800 transition-colors cursor-pointer"
//                   >
//                     <Settings size={16} />
//                     <span>Settings</span>
//                   </div>
//                 </li>
//                 <li>
//                   <button
//                     onClick={handleLogout}
//                     className="w-full text-left px-6 py-4 flex items-center gap-3 text-red-400 hover:bg-gray-800 transition-colors"
//                   >
//                     <LogOut size={16} />
//                     <span>Sign Out</span>
//                   </button>
//                 </li>
//               </>
//             ) : (
//               <>
//                 <li className="border-b border-gray-800">
//                   <Link
//                     to="/login"
//                     className="block px-6 py-4 hover:bg-gray-800 transition-colors"
//                     onClick={() => setIsOpen(false)}
//                   >
//                     Sign in
//                   </Link>
//                 </li>
//                 <li>
//                   <Link
//                     to="/signup"
//                     className="block px-6 py-4 text-blue-400 hover:bg-gray-800 transition-colors"
//                     onClick={() => setIsOpen(false)}
//                   >
//                     Get Started
//                   </Link>
//                 </li>
//               </>
//             )}
//           </ul>
//         </div>
//       )}
//     </nav>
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
  LogIn,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, setUser } from "../../../redux/authSlice";
import Avatar from "react-avatar";
import { toast } from "react-hot-toast";
import { fetchUserData } from "../../../redux/authActions";
import { Link } from "react-router-dom";
import { DropdownMenu } from "./Dropdown";
import UpgradePremiumbtn from "../buttons/UpgradePremiumbtn";
import { GiTwoCoins } from "react-icons/gi";
import { userData } from "../../context/UserDetailContext";
import { ThemeToggle } from "./ThemeTogler";
import TokenCounter from "./tokenCounterUpgrade";
import Logo from "../globalComponents/Logo"

const Navbar = () => {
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
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    dispatch(logout());
    toast.success("Sign Out Successfully");
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  };

  const menuItems = [
    { name: "Home", link: "/" },
    { name: "About", link: "/about" },
    { name: "Pricing", link: "/pricing" },
    { name: "Terms", link: "/terms-conditions" },
    { name: "Chat bot", link: "/chatbot" },
  ];
return (
  <nav
    className={`w-full border-b transition-all duration-300 z-40 
      ${user ? "pl-10 py-2" : "p-2"} sm:px-6 md:px-4 flex items-center justify-between 
      ${isScrolled ? "py-3 bg-white/80 dark:bg-black/40 backdrop-blur-lg" : "bg-white dark:bg-black"}
      text-black dark:text-white border-gray-300 dark:border-gray-800`}
  >
    {/* Logo + Desktop Nav */}
    <div className="flex items-center gap-4">
      <div onClick={() => navigate("/")} className="cursor-pointer hover:opacity-80 transition-opacity">
        <Logo/>
      </div>

      <ul className="hidden md:flex items-center space-x-1 text-gray-600 dark:text-gray-400 cursor-pointer text-sm">
        {menuItems.map((item, index) => (
          <li key={index} className="relative group">
            <Link
              to={item.link}
              className="flex items-center gap-2 px-4 py-2 rounded-md hover:text-black dark:hover:text-white transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span>{item.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>

    {/* Right Section */}
    <div className="flex items-center gap-3">
      {!user &&
<ThemeToggle/>


      }
      {user ? (
        <>
           <a
              href="https://www.linkedin.com/company/devplexai/"
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin size={18} />
            </a>
             <TokenCounter userDetails={userDetails} />
          
          
          
          <div className="hidden md:flex items-center gap-2">
         
            <DropdownMenu username={user?.name} avatar={userAvatar} />
          </div>
        </>
      ) : (
        <div className="hidden md:flex items-center gap-3">
          <a
            href="https://www.linkedin.com/company/devplexai/"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin size={18} />
          </a>
          <button
            onClick={() => navigate("/login")}
            className="text-gray-700 dark:text-gray-300 flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 border border-gray-300 dark:border-gray-700"
          >
            <LogIn size={16} />
            Sign in
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 text-white hover:shadow-lg hover:shadow-blue-500/20"
          >
            Get Started Free
          </button>
        </div>
      )}

      {/* Mobile Section */}
      <div className="flex items-center gap-2 md:hidden">
        <a
          href="https://www.linkedin.com/company/devplexai/"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Linkedin size={18} />
        </a>
        <div className="flex gap-1 items-center">
          {user && (
            <div onClick={() => navigate("/profile")} className="cursor-pointer">
              <Avatar
                src={userAvatar}
                name={!user?.name ? user?.email : user?.name}
                alt="User Avatar"
                size={32}
                className="rounded-full"
                textSizeRatio={2}
              />
            </div>
          )}
          <button
            className="menu-button p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </div>

    {/* Mobile Menu */}
    {isOpen && (
      <div
        ref={menuRef}
        className="fixed md:hidden top-16 left-0 w-full bg-white dark:bg-gray-950 border-b border-gray-300 dark:border-gray-800 shadow-lg shadow-black/50 z-40"
      >
        <ul className="flex flex-col text-gray-700 dark:text-gray-300">
          {menuItems.map((item, index) => (
            <li key={index} className="border-b border-gray-300 dark:border-gray-800">
              <Link
                to={item.link}
                className="flex items-center gap-3 px-6 py-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            </li>
          ))}

          {user ? (
            <>
              <li className="border-b border-gray-300 dark:border-gray-800">
                <div
                  onClick={() => {
                    navigate("/profile");
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 px-6 py-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                >
                  <User size={16} />
                  <span>Profile</span>
                </div>
              </li>
              <li className="border-b border-gray-300 dark:border-gray-800">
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
              <li className="border-b border-gray-300 dark:border-gray-800">
                <Link
                  to="/login"
                  className="flex items-center gap-3 px-6 py-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <LogIn size={16} />
                  <span>Sign in</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="flex items-center gap-3 px-6 py-4 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <UserPlus size={16} />
                  <span>Get Started Free</span>
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    )}
  </nav>
);
};

export default Navbar;
