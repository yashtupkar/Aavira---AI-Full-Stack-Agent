// import React, { useState, useEffect } from "react";
// import Avatar from "react-avatar";
// import { useDispatch, useSelector } from "react-redux";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-hot-toast";
// import { logout } from "../../../redux/authSlice";
// import { BiMessageSquareAdd, BiMessageSquareDetail } from "react-icons/bi";
// import axios from "axios";
// import {
//   PanelLeftOpen,
//   MessageSquarePlus,
//   Settings,
//   HelpCircle,
//   CreditCard,
//   LogOut,
//   Gift,
//   MessageSquare,
//   MessageSquareWarning,
//   Trash2,
//   LaptopMinimalCheck,
// } from "lucide-react";
// import SettingPanel from "./SettingPanel";
// import { FaCrown } from "react-icons/fa6";
// import DeleteProjectModal from "../modals/DeleteModal";
// import { userData } from "../../context/UserDetailContext";

// const AppSideBar = () => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { user } = useSelector((state) => state.auth);
//   const [chatHistory, setChatHistory] = useState([]);
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [isSettingOpen, setIsSettingOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

//   const { userDetails } = userData();
//   console.log(userDetails?.projects);


//   const handleOpenPopup = () => {
//     setIsSettingOpen(true);
//   };

//   const handleClosePopup = () => {
//     setIsSettingOpen(false);
//   };

//   useEffect(() => {
//     if (user?._id) {
//       const fetchAllChats = async () => {
//         try {
//           const response = await axios.get(
//             `${apiURL}/api/chatHistory/${user._id}`
//           );
//           setChatHistory(response.data);
//           console.log()
//         } catch (error) {
//           console.error("Error fetching chat history:", error);
//         }
//       };
//       fetchAllChats();
//     }
//   }, [user, apiURL]);

//   const isToday = (date) => {
//     const today = new Date();
//     const chatDate = new Date(date);
//     return (
//       today.getDate() === chatDate.getDate() &&
//       today.getMonth() === chatDate.getMonth() &&
//       today.getFullYear() === chatDate.getFullYear()
//     );
//   };

//   const todayChats = chatHistory.filter(
//     (chat) =>
//       chat.messages?.length > 0 &&
//       isToday(chat.messages[chat.messages.length - 1]?.timestamp)
//   );

//   const olderChats = chatHistory.filter(
//     (chat) =>
//       chat.messages?.length > 0 &&
//       !isToday(chat.messages[chat.messages.length - 1]?.timestamp)
//   );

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

//   const bottomActions = [
//     { icon: Settings, label: "Settings", action: handleOpenPopup },
//     { icon: HelpCircle, label: "Help Center" },
//     { icon: CreditCard, label: "My Subscription", link: "/pricing" },
//     { icon: LogOut, label: "Sign Out", action: handleLogout },
//   ];

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (
//         !e.target.closest(".sidebar-content") &&
//         !e.target.closest(".mobile-toggle-button")
//       ) {
//         setIsSidebarOpen(false);
//       }
//     };

//     if (isSidebarOpen) {
//       document.addEventListener("click", handleClickOutside);
//     }

//     return () => document.removeEventListener("click", handleClickOutside);
//   }, [isSidebarOpen]);

//   return (
//     <>
//       <SettingPanel isOpen={isSettingOpen} onClose={handleClosePopup} />
//       <DeleteProjectModal
//         isOpen={isDeleteModalOpen}
//         onClose={() => setIsDeleteModalOpen(false)}
      
//         onDeleteSuccess={() => {
//           // Redirect or refresh project list after deletion
//           navigate("/");
//         }}
//       />
//       {user && (
        // <div className="fixed  top-0 left-0 h-screen w-16 group z-[100] md:z-50">
        //   <div className="w-16 h-full flex flex-col items-center justify-between  bg-transparent md:bg-black/40 md:backdrop-blur-xs md:border md:border-gray-800 overflow-hidden">
        //     <div className="hidden md:block">
        //       <img
        //         src="/assets/logo.png"
        //         alt="Devplex AI Logo"
        //         className="h-10 w-auto mt-3 hidden md:block"
        //       />

        //       <div className="w-full h-fit gap-2 mt-10 flex flex-col items-center">
        //         <div className="bg-gradient-to-r from-green-500 to-blue-500 px-3 py-2 text-white rounded-md">
        //           <BiMessageSquareAdd size={20} />
        //         </div>
        //         <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
        //           <BiMessageSquareDetail size={20} />
        //         </div>
        //         <div className="relative text-sm flex gap-1 items-center  cursor-pointer bg-gray-800 text-white px-3 py-2 rounded-md">
        //           <span className="absolute -top-1 -left-1  text-yellow-500 -rotate-25">
        //             <FaCrown size={16} />
        //           </span>

        //           <LaptopMinimalCheck size={20} />
        //         </div>
        //       </div>
        //     </div>

        //     <div>
        //       <div className="w-full hidden md:flex h-fit gap-2 mb-6  md:flex-col items-center">
        //         <div className="bg-gray-800 px-3 py-2 text-white rounded-md">
        //           <Settings size={20} />
        //         </div>
        //         <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
        //           <HelpCircle size={20} />
        //         </div>
        //         <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
        //           <CreditCard size={20} />
        //         </div>
        //         <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
        //           <LogOut size={20} />
        //         </div>
        //         <div className="bg-gray-800 text-yellow-400 px-3 py-2 rounded-md">
        //           <FaCrown size={20} />
        //         </div>
        //       </div>
        //       <div
        //         onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        //         className="flex fixed top-1.5  left-0 md:static md:top-auto md:left-auto  mobile-toggle-button  flex-col mt-0 gap-2 md:gap-4 items-center bg-black md:bg-transparent rounded p-2 md:p-0 text-gray-300 mb-6"
        //       >
        //         <span className="hidden md:block">
        //           <Avatar
        //             src={user?.avatar}
        //             alt="User Avatar"
        //             name={!user?.name ? user?.email : user?.name}
        //             size={35}
        //             className="rounded-full"
        //           />
        //         </span>
        //         <PanelLeftOpen />
        //       </div>
        //     </div>
        //   </div>

          // <div
          //   className={`fixed sidebar-content ${
          //     isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          //   } top-0 left-0 h-screen w-72 bg-gray-800 rounded-tr-3xl rounded-br-3xl transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out z-40`}
          // >
          //   <div className="w-full h-screen bg-black border-r-2 border-gray-700 rounded-tr-3xl rounded-br-3xl flex flex-col">
          //     <div
          //       onClick={() => navigate("/")}
          //       className="flex p-4 cursor-pointer items-center gap-1"
          //     >
          //       <img
          //         src="/assets/logo.png"
          //         alt="Devplex Logo"
          //         className="h-10 w-auto"
          //       />
          //       <span className="text-lg text-white">Devplex</span>
          //     </div>

          //     <div className="p-4">
          //       <button
          //         onClick={() => navigate("/")}
          //         className="w-fit flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer transition-colors"
          //       >
          //         <BiMessageSquareAdd size={20} />
          //         <span>New chat</span>
          //       </button>
          //     </div>

          //     <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 px-4">
//                 {todayChats.length === 0 && olderChats.length === 0 ? (
//                   <div className="flex flex-col items-center justify-center h-full text-gray-500">
//                     <MessageSquareWarning size={32} className="mb-2" />
//                     <p className="text-sm">No chats yet</p>
//                   </div>
//                 ) : (
//                   <div className="space-y-4">
//                     {todayChats.length > 0 && (
//                       <div className="space-y-2">
//                         <h3 className="text-gray-400 px-2 text-sm">Today</h3>
//                         {todayChats.reverse().map((chat) => (
//                           <button
//                             key={chat._id}
//                             onClick={() => {
//                               navigate(`/workspace/${chat.sessionId}`);
//                               setIsSidebarOpen(false);
//                             }}
//                             className="w-full cursor-pointer flex items-center gap-2 rounded-lg bg-gray-900 px-2 py-2 text-gray-300 hover:bg-gray-800 transition-colors"
//                           >
//                             <BiMessageSquareDetail size={18} />
//                             <span className="truncate text-sm max-w-[180px]">
//                               {chat.messages.find((msg) => msg.role === "user")
//                                 ?.content || "New Chat"}
//                             </span>
//                           </button>
//                         ))}
//                       </div>
//                     )}

//                     {olderChats.length > 0 && (
//                       <div className="space-y-2">
//                         <h3 className="text-gray-400 text-sm px-2">
//                           Last 30 days
//                         </h3>
//                         {olderChats.reverse().map((chat) => (
//                           <button
//                             key={chat._id}
//                             className="w-full cursor-pointer flex items-center justify-between  rounded-lg bg-gray-900 px-2 py-2 text-gray-300 hover:bg-gray-800 transition-colors"
//                           >
//                             <div
//                               onClick={() => {
//                                 navigate(`/workspace/${chat.sessionId}`);
//                                 setIsSidebarOpen(false);
//                               }}
//                               className="flex gap-2 items-center"
//                             >
//                               <BiMessageSquareDetail size={18} />
//                               <span className="truncate text-sm max-w-[180px]">
//                                 {chat.messages.find(
//                                   (msg) => msg.role === "user"
//                                 )?.content || "New Chat"}
//                               </span>
//                             </div>
//                             <span onClick={() => {
//                               setIsDeleteModalOpen(true);
//                             }} className="text-gray-500 hover:bg-gray-600 hover:text-white p-1 rounded-full">
//                               <Trash2 size={18} />
//                             </span>
//                           </button>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="border-t border-gray-800 pt-4 ">
//                 {bottomActions.map((item, index) => (
//                   <button
//                     key={index}
//                     onClick={() => {
//                       item.action ? item.action() : navigate(item.link || "#");
//                       setIsSidebarOpen(false);
//                     }}
//                     className={`w-full text-sm flex items-center cursor-pointer gap-3 px-4 py-2 text-gray-300 hover:bg-gray-800 transition-colors ${
//                       item.className || ""
//                     }`}
//                   >
//                     <item.icon size={20} />
//                     <span>{item.label}</span>
//                   </button>
//                 ))}
//               </div>
//               <div className="w-full p-3">
//                 <button
//                   onClick={() => {
//                     navigate("/pricing");
//                     setIsSidebarOpen(false);
//                   }}
//                   className="flex items-center text-sm transition-all ease-in-out duration-300 hover:scale-103 gap-2 justify-center w-full p-3 cursor-pointer rounded-lg bg-gradient-to-r from-green-500 to-blue-500 text-white"
//                 >
//                   <FaCrown size={18} /> Upgrade Plan
//                 </button>
//               </div>

//               {/* User Profile Section */}
//               <div className="border-t border-gray-800 p-4">
//                 <div
//                   onClick={() => {
//                     navigate("/profile");
//                     setIsSidebarOpen(false);
//                   }}
//                   className="flex items-center gap-3 bg-gray-900 px-3 py-2 rounded-lg cursor-pointer"
//                 >
//                   <Avatar
//                     src={user?.avatar}
//                     name={!user?.name ? user?.email : user?.name}
//                     alt="User Avatar"
//                     size={35}
//                     className="h-10 w-10 rounded-full"
//                   />
//                   <div>
//                     <div className="text-gray-200 truncate text-sm max-w-[180px]">
//                       {user?.email}
//                     </div>
//                     <div className="text-gray-400 text-xs">Free Plan</div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default AppSideBar;
// import React, { useState, useEffect } from "react";
// import Avatar from "react-avatar";
// import { useDispatch, useSelector } from "react-redux";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-hot-toast";
// import { logout } from "../../../redux/authSlice";
// import { BiMessageSquareAdd, BiMessageSquareDetail } from "react-icons/bi";
// import axios from "axios";
// import {
//   PanelLeftOpen,
//   Settings,
//   HelpCircle,
//   CreditCard,
//   LogOut,
//   Trash2,
//   LaptopMinimalCheck,
// } from "lucide-react";
// import SettingPanel from "./SettingPanel";
// import { FaCrown } from "react-icons/fa6";
// import DeleteProjectModal from "../modals/DeleteModal";
// import { userData } from "../../context/UserDetailContext";
// import { MessageSquareWarning } from "lucide-react";

// const AppSideBar = () => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { user } = useSelector((state) => state.auth);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [isSettingOpen, setIsSettingOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [selectedProjectId, setSelectedProjectId] = useState(null);

//   const { userDetails } = userData();

//   useEffect(() => {
//     if (userDetails?.projects) {
//       setChatHistory(userDetails.projects);
//     }
//   }, [userDetails]);

//   const handleOpenPopup = () => {
//     setIsSettingOpen(true);
//   };

//   const handleClosePopup = () => {
//     setIsSettingOpen(false);
//   };

//   const isToday = (date) => {
//     const today = new Date();
//     const chatDate = new Date(date);
//     return (
//       today.getDate() === chatDate.getDate() &&
//       today.getMonth() === chatDate.getMonth() &&
//       today.getFullYear() === chatDate.getFullYear()
//     );
//   };

//   const todayProjects = chatHistory.filter(
//     (project) => project.createdAt && isToday(project.createdAt)
//   );

//   const olderProjects = chatHistory.filter(
//     (project) => project.createdAt && !isToday(project.createdAt)
//   );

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

//   const bottomActions = [
//     { icon: Settings, label: "Settings", action: handleOpenPopup },
//     { icon: HelpCircle, label: "Help Center" },
//     { icon: CreditCard, label: "My Subscription", link: "/pricing" },
//     { icon: LogOut, label: "Sign Out", action: handleLogout },
//   ];

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (
//         !e.target.closest(".sidebar-content") &&
//         !e.target.closest(".mobile-toggle-button")
//       ) {
//         setIsSidebarOpen(false);
//       }
//     };

//     if (isSidebarOpen) {
//       document.addEventListener("click", handleClickOutside);
//     }

//     return () => document.removeEventListener("click", handleClickOutside);
//   }, [isSidebarOpen]);

//   return (
//     <>
//       <SettingPanel isOpen={isSettingOpen} onClose={handleClosePopup} />
//       <DeleteProjectModal
//         isOpen={isDeleteModalOpen}
//         onClose={() => setIsDeleteModalOpen(false)}
//         projectId={selectedProjectId}
        
//       />

//       {user && (
//         <div className="fixed  top-0 left-0 h-screen w-16 group z-[100] md:z-50">
//           <div className="w-16 h-full flex flex-col items-center justify-between  bg-transparent md:bg-black/40 md:backdrop-blur-xs md:border md:border-gray-800 overflow-hidden">
//             <div className="hidden md:block">
//               <img
//                 src="/assets/logo.png"
//                 alt="Devplex AI Logo"
//                 className="h-10 w-auto mt-3 hidden md:block"
//               />

//               <div className="w-full h-fit gap-2 mt-10 flex flex-col items-center">
//                 <div className="bg-gradient-to-r from-green-500 to-blue-500 px-3 py-2 text-white rounded-md">
//                   <BiMessageSquareAdd size={20} />
//                 </div>
//                 <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
//                   <BiMessageSquareDetail size={20} />
//                 </div>
//                 <div className="relative text-sm flex gap-1 items-center  cursor-pointer bg-gray-800 text-white px-3 py-2 rounded-md">
//                   <span className="absolute -top-1 -left-1  text-yellow-500 -rotate-25">
//                     <FaCrown size={16} />
//                   </span>

//                   <LaptopMinimalCheck size={20} />
//                 </div>
//               </div>
//             </div>

//             <div>
//               <div className="w-full hidden md:flex h-fit gap-2 mb-6  md:flex-col items-center">
//                 <div className="bg-gray-800 px-3 py-2 text-white rounded-md">
//                   <Settings size={20} />
//                 </div>
//                 <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
//                   <HelpCircle size={20} />
//                 </div>
//                 <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
//                   <CreditCard size={20} />
//                 </div>
//                 <div className="bg-gray-800 text-white px-3 py-2 rounded-md">
//                   <LogOut size={20} />
//                 </div>
//                 <div className="bg-gray-800 text-yellow-400 px-3 py-2 rounded-md">
//                   <FaCrown size={20} />
//                 </div>
//               </div>
//               <div
//                 onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//                 className="flex fixed top-1.5  left-0 md:static md:top-auto md:left-auto  mobile-toggle-button  flex-col mt-0 gap-2 md:gap-4 items-center bg-black md:bg-transparent rounded p-2 md:p-0 text-gray-300 mb-6"
//               >
//                 <span className="hidden md:block">
//                   <Avatar
//                     src={user?.avatar}
//                     alt="User Avatar"
//                     name={!user?.name ? user?.email : user?.name}
//                     size={35}
//                     className="rounded-full"
//                   />
//                 </span>
//                 <PanelLeftOpen />
//               </div>
//             </div>
//           </div>

//           {/* Slide out panel */}
//           <div
//             className={`fixed sidebar-content ${
//               isSidebarOpen ? "translate-x-0" : "-translate-x-full"
//             } top-0 left-0 h-screen w-72 bg-gray-800 rounded-tr-3xl rounded-br-3xl transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out z-40`}
//           >
//             <div className="w-full h-screen bg-black border-r-2 border-gray-700 rounded-tr-3xl rounded-br-3xl flex flex-col">
//               <div
//                 onClick={() => navigate("/")}
//                 className="flex p-4 cursor-pointer items-center gap-1"
//               >
//                 <img
//                   src="/assets/logo.png"
//                   alt="Devplex Logo"
//                   className="h-10 w-auto"
//                 />
//                 <span className="text-lg text-white">Devplex</span>
//               </div>

//               <div className="p-4">
//                 <button
//                   onClick={() => navigate("/")}
//                   className="w-fit flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer transition-colors"
//                 >
//                   <BiMessageSquareAdd size={20} />
//                   <span>New chat</span>
//                 </button>
//               </div>

//               <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 px-4">
//                 {todayProjects.length === 0 && olderProjects.length === 0 ? (
//                   <div className="flex flex-col items-center justify-center h-full text-gray-500">
//                     <MessageSquareWarning size={32} className="mb-2" />
//                     <p className="text-sm">No projects yet</p>
//                   </div>
//                 ) : (
//                   <div className="space-y-4">
//                     {todayProjects.length > 0 && (
//                       <div className="space-y-2">
//                         <h3 className="text-gray-400 px-2 text-sm">Today</h3>
//                         {todayProjects.reverse().map((project) => (
//                           <button
//                             key={project._id}
//                             onClick={() => {
//                               navigate(`/workspace/${project.sessionId}`);
//                               setIsSidebarOpen(false);
//                             }}
//                             className="w-full flex items-center gap-2 rounded-lg bg-gray-900 px-2 py-2 text-gray-300 hover:bg-gray-800"
//                           >
//                             <BiMessageSquareDetail size={18} />
//                             <span className="truncate text-sm max-w-[180px]">
//                               {project.projectTitle || "Untitled Project"}
//                             </span>
//                           </button>
//                         ))}
//                       </div>
//                     )}

//                     {olderProjects.length > 0 && (
//                       <div className="space-y-2">
//                         <h3 className="text-gray-400 px-2 text-sm">
//                           Last 30 days
//                         </h3>
//                         {olderProjects.reverse().map((project) => (
//                           <button
//                             key={project._id}
//                             className="w-full flex items-center justify-between rounded-lg bg-gray-900 px-2 py-2 text-gray-300 hover:bg-gray-800"
//                           >
//                             <div
//                               onClick={() => {
//                                 navigate(`/workspace/${project.sessionId}`);
//                                 setIsSidebarOpen(false);
//                               }}
//                               className="flex gap-2 items-center"
//                             >
//                               <BiMessageSquareDetail size={18} />
//                               <span className="truncate text-sm max-w-[180px]">
//                                 {project.projectTitle || "Untitled Project"}
//                               </span>
//                             </div>
//                             <span
//                               onClick={() => {
//                                 setIsDeleteModalOpen(true);
//                                 setSelectedProjectId(project._id);
//                               }}
//                               className="text-gray-500 hover:bg-gray-600 hover:text-white p-1 rounded-full"
//                             >
//                               <Trash2 size={18} />
//                             </span>
//                           </button>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="border-t border-gray-800 pt-4 ">
//                 {bottomActions.map((item, index) => (
//                   <button
//                     key={index}
//                     onClick={() => {
//                       item.action ? item.action() : navigate(item.link || "#");
//                       setIsSidebarOpen(false);
//                     }}
//                     className={`w-full text-sm flex items-center cursor-pointer gap-3 px-4 py-2 text-gray-300 hover:bg-gray-800 transition-colors ${
//                       item.className || ""
//                     }`}
//                   >
//                     <item.icon size={20} />
//                     <span>{item.label}</span>
//                   </button>
//                 ))}
//               </div>
//               <div className="w-full p-3">
//                 <button
//                   onClick={() => {
//                     navigate("/pricing");
//                     setIsSidebarOpen(false);
//                   }}
//                   className="flex items-center text-sm transition-all ease-in-out duration-300 hover:scale-103 gap-2 justify-center w-full p-3 cursor-pointer rounded-lg bg-gradient-to-r from-green-500 to-blue-500 text-white"
//                 >
//                   <FaCrown size={18} /> Upgrade Plan
//                 </button>
//               </div>

//               {/* User Profile Section */}
//               <div className="border-t border-gray-800 p-4">
//                 <div
//                   onClick={() => {
//                     navigate("/profile");
//                     setIsSidebarOpen(false);
//                   }}
//                   className="flex items-center gap-3 bg-gray-900 px-3 py-2 rounded-lg cursor-pointer"
//                 >
//                   <Avatar
//                     src={user?.avatar}
//                     name={!user?.name ? user?.email : user?.name}
//                     alt="User Avatar"
//                     size={35}
//                     className="h-10 w-10 rounded-full"
//                   />
//                   <div>
//                     <div className="text-gray-200 truncate text-sm max-w-[180px]">
//                       {user?.email}
//                     </div>
//                     <div className="text-gray-400 text-xs">Free Plan</div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default AppSideBar;

import React, { useState, useEffect } from "react";
import Avatar from "react-avatar";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { logout } from "../../../redux/authSlice";
import { BiMessageSquareAdd, BiMessageSquareDetail } from "react-icons/bi";
import axios from "axios";
import {
  PanelLeftOpen,
  Settings,
  HelpCircle,
  CreditCard,
  LogOut,
  Trash2,
  LaptopMinimalCheck,
  Bug,
} from "lucide-react";
import SettingPanel from "./SettingPanel";
import { FaCrown } from "react-icons/fa6";
import DeleteProjectModal from "../modals/DeleteModal";
import { userData } from "../../context/UserDetailContext";
import { MessageSquareWarning } from "lucide-react";
import Logo from "../globalComponents/Logo"
import ReportIssueModal from "../modals/ReportIssueModal";

const AppSideBar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [chatHistory, setChatHistory] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
   const [showReportModal, setShowReportModal] = useState(false);

  const { userDetails } = userData();

  useEffect(() => {
    if (userDetails?.projects) {
      setChatHistory(userDetails.projects);
    }
  }, [userDetails]);

  const handleOpenPopup = () => {
    setIsSettingOpen(true);
  };

  const handleClosePopup = () => {
    setIsSettingOpen(false);
  };

  const handleOpenReportPopup = () => {
    setShowReportModal(true);
  };

  const isToday = (date) => {
    const today = new Date();
    const chatDate = new Date(date);
    return (
      today.getDate() === chatDate.getDate() &&
      today.getMonth() === chatDate.getMonth() &&
      today.getFullYear() === chatDate.getFullYear()
    );
  };

  const todayProjects = chatHistory.filter(
    (project) => project.createdAt && isToday(project.createdAt)
  );

  const olderProjects = chatHistory.filter(
    (project) => project.createdAt && !isToday(project.createdAt)
  );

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

  const bottomActions = [
    { icon: Settings, label: "Settings", action: handleOpenPopup },
    { icon: Bug, label: "Report Issue", action: handleOpenReportPopup },
    { icon: CreditCard, label: "My Subscription", link: "/pricing" },
    { icon: LogOut, label: "Sign Out", action: handleLogout },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        !e.target.closest(".sidebar-content") &&
        !e.target.closest(".mobile-toggle-button")
      ) {
        setIsSidebarOpen(false);
      }
    };

    if (isSidebarOpen) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => document.removeEventListener("click", handleClickOutside);
  }, [isSidebarOpen]);

  return (
    <>
      <SettingPanel isOpen={isSettingOpen} onClose={handleClosePopup} />
      <DeleteProjectModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        projectId={selectedProjectId}
      />
       {showReportModal && <ReportIssueModal onClose={() => setShowReportModal(false)} />}

      {user && (
        <div className="fixed top-0 left-0 h-screen w-16 group z-[100] md:z-50">
          <div className="w-16 h-full flex flex-col items-center justify-between bg-transparent dark:md:bg-black dark:md:border-gray-800 md:bg-white md:border-gray-200 md:backdrop-blur-xs md:border overflow-hidden">
            <div className="hidden md:block">
            
              <div className="mt-3 hidden md:block">
                <Logo />
              </div>

              <div className="w-full h-fit gap-2 mt-10 flex flex-col items-center">
                <div className="bg-gradient-to-r from-green-500 to-blue-500 px-3 py-2 text-white rounded-md">
                  <BiMessageSquareAdd size={20} />
                </div>
                <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
                  <BiMessageSquareDetail size={20} />
                </div>
                <div className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
                  <span className="absolute -top-1 -left-1 text-yellow-500 -rotate-25">
                    <FaCrown size={16} />
                  </span>
                  <LaptopMinimalCheck size={20} />
                </div>
              </div>
            </div>

            <div>
              <div className="w-full hidden md:flex h-fit gap-2 mb-6 md:flex-col items-center">
                <div className="bg-gray-200 dark:bg-gray-800 px-3 py-2 text-gray-800 dark:text-white rounded-md">
                  <Settings size={20} />
                </div>
                <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
                  <HelpCircle size={20} />
                </div>
                <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
                  <CreditCard size={20} />
                </div>
                <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
                  <LogOut size={20} />
                </div>
                <div className="bg-gray-200 dark:bg-gray-800 text-yellow-400 px-3 py-2 rounded-md">
                  <FaCrown size={20} />
                </div>
              </div>
              <div
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="flex fixed top-1.5 left-0 md:static md:top-auto md:left-auto mobile-toggle-button flex-col mt-0 gap-2 md:gap-4 items-center bg-black dark:bg-gray-900 md:bg-transparent rounded p-2 md:p-0 text-gray-300 dark:text-gray-400 mb-6"
              >
                <span className="hidden md:block">
                  <Avatar
                    src={user?.avatar}
                    alt="User Avatar"
                    name={!user?.name ? user?.email : user?.name}
                    size={35}
                    className="rounded-full"
                  />
                </span>
                <PanelLeftOpen />
              </div>
            </div>
          </div>

          {/* Slide out panel */}
          <div
            className={`fixed sidebar-content ${
              isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            } top-0 left-0 h-screen w-72 bg-gray-100 dark:bg-gray-800 rounded-tr-3xl rounded-br-3xl transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out z-40`}
          >
            <div className="w-full h-screen bg-white dark:bg-black border-r-2 border-gray-300 dark:border-gray-700 rounded-tr-3xl rounded-br-3xl flex flex-col">
              <div
                onClick={() => navigate("/")}
                className="flex p-4 cursor-pointer items-center gap-2"
              >
                <Logo/>
                <span className="text-4xl text-gray-900 font-bold dark:text-white">Devplex</span>
              </div>

              <div className="p-4">
                <button
                  onClick={() => navigate("/")}
                  className="w-fit flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer transition-colors"
                >
                  <BiMessageSquareAdd size={20} />
                  <span>New chat</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 px-4">
                {todayProjects.length === 0 && olderProjects.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                    <MessageSquareWarning size={32} className="mb-2" />
                    <p className="text-sm">No projects yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {todayProjects.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">Today</h3>
                        {todayProjects.reverse().map((project) => (
                          <button
                            key={project._id}
                            onClick={() => {
                              navigate(`/workspace/${project.sessionId}`);
                              setIsSidebarOpen(false);
                            }}
                            className="w-full flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
                          >
                            <BiMessageSquareDetail size={18} />
                            <span className="truncate text-sm max-w-[180px]">
                              {project.projectTitle || "Untitled Project"}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {olderProjects.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">
                          Last 30 days
                        </h3>
                        {olderProjects.reverse().map((project) => (
                          <button
                            key={project._id}
                            className="w-full flex items-center justify-between rounded-lg bg-gray-100 dark:bg-gray-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
                          >
                            <div
                              onClick={() => {
                                navigate(`/workspace/${project.sessionId}`);
                                setIsSidebarOpen(false);
                              }}
                              className="flex gap-2 items-center"
                            >
                              <BiMessageSquareDetail size={18} />
                              <span className="truncate text-sm max-w-[180px]">
                                {project.projectTitle || "Untitled Project"}
                              </span>
                            </div>
                            <span
                              onClick={() => {
                                setIsDeleteModalOpen(true);
                                setSelectedProjectId(project._id);
                              }}
                              className="text-gray-500 hover:bg-gray-300 dark:hover:bg-gray-600 hover:text-gray-800 dark:hover:text-white p-1 rounded-full"
                            >
                              <Trash2 size={18} />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-gray-300 dark:border-gray-800 pt-4">
                {bottomActions.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      item.action ? item.action() : navigate(item.link || "#");
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full text-sm flex items-center cursor-pointer gap-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors ${
                      item.className || ""
                    }`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
              <div className="w-full p-3">
                <button
                  onClick={() => {
                    navigate("/pricing");
                    setIsSidebarOpen(false);
                  }}
                  className="flex items-center text-sm transition-all ease-in-out duration-300 hover:scale-103 gap-2 justify-center w-full p-3 cursor-pointer rounded-lg bg-gradient-to-r from-green-500 to-blue-500 text-white"
                >
                  <FaCrown size={18} /> Upgrade Plan
                </button>
              </div>

              {/* User Profile Section */}
              <div className="border-t border-gray-300 dark:border-gray-800 p-4">
                <div
                  onClick={() => {
                    navigate("/profile");
                    setIsSidebarOpen(false);
                  }}
                  className="flex items-center gap-3 bg-gray-100 dark:bg-gray-900 px-3 py-2 rounded-lg cursor-pointer"
                >
                  <Avatar
                    src={user?.avatar}
                    name={!user?.name ? user?.email : user?.name}
                    alt="User Avatar"
                    size={35}
                    className="h-10 w-10 rounded-full"
                  />
                  <div>
                    <div className="text-gray-800 dark:text-gray-200 truncate text-sm max-w-[180px]">
                      {user?.email}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">Free Plan</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AppSideBar;