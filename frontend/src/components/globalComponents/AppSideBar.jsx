// import React, { useState, useEffect } from "react";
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
//   Bug,
// } from "lucide-react";
// import SettingPanel from "./SettingPanel";
// import { FaCrown } from "react-icons/fa6";
// import DeleteProjectModal from "../modals/DeleteModal";
// import { userData } from "../../context/UserDetailContext";
// import { MessageSquareWarning } from "lucide-react";
// import Logo from "../globalComponents/Logo"
// import ReportIssueModal from "../modals/ReportIssueModal";
// import CustomAvatar from "./CustomAvatar";

// const AppSideBar = () => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { user } = useSelector((state) => state.auth);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [isSettingOpen, setIsSettingOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [selectedProjectId, setSelectedProjectId] = useState(null);
//    const [showReportModal, setShowReportModal] = useState(false);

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

//   const handleOpenReportPopup = () => {
//     setShowReportModal(true);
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
//     { icon: Bug, label: "Report Issue", action: handleOpenReportPopup },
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
//       {showReportModal && (
//         <ReportIssueModal onClose={() => setShowReportModal(false)} />
//       )}

//       {user && (
//         <div className="fixed top-0 left-0 h-screen w-16 hidden md:block group z-[100] md:z-50">
//           <div className="w-16 h-full flex flex-col items-center justify-between bg-transparent dark:md:bg-black dark:md:border-gray-800 md:bg-white md:border-gray-200 md:backdrop-blur-xs md:border overflow-hidden">
//             <div className="hidden md:block">
//               <div className="mt-3 hidden md:block">
//                 <Logo />
//               </div>

//               <div className="w-full h-fit gap-2 mt-10 flex flex-col items-center">
//                 <div className="bg-gradient-to-r from-green-500 to-blue-500 px-3 py-2 text-white rounded-md">
//                   <BiMessageSquareAdd size={20} />
//                 </div>
//                 <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
//                   <BiMessageSquareDetail size={20} />
//                 </div>
//                 <div className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
//                   <span className="absolute -top-1 -left-1 text-yellow-500 -rotate-25">
//                     <FaCrown size={16} />
//                   </span>
//                   <LaptopMinimalCheck size={20} />
//                 </div>
//               </div>
//             </div>

//             <div>
//               <div className="w-full hidden md:flex h-fit gap-2 mb-6 md:flex-col items-center">
//                 <div className="bg-gray-200 dark:bg-gray-800 px-3 py-2 text-gray-800 dark:text-white rounded-md">
//                   <Settings size={20} />
//                 </div>
//                 <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
//                   <HelpCircle size={20} />
//                 </div>
//                 <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
//                   <CreditCard size={20} />
//                 </div>
//                 <div className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white px-3 py-2 rounded-md">
//                   <LogOut size={20} />
//                 </div>
//                 <div className="bg-gray-200 dark:bg-gray-800 text-yellow-400 px-3 py-2 rounded-md">
//                   <FaCrown size={20} />
//                 </div>
//               </div>
//               <div
//                 onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//                 className="flex fixed top-1.5 left-0 md:static md:top-auto md:left-auto mobile-toggle-button flex-col mt-0 gap-2 md:gap-4 items-center bg-white dark:bg-black md:bg-transparent rounded p-2 md:p-0 text-gray-500 dark:text-gray-400 mb-6"
//               >
//                 <span className="hidden md:block">

//                   <CustomAvatar user={user?.name} />
//                 </span>
//                 <PanelLeftOpen />
//               </div>
//             </div>
//           </div>

//           {/* Slide out panel */}
//           <div
//             className={`fixed sidebar-content ${
//               isSidebarOpen ? "translate-x-0" : "-translate-x-full"
//             } top-0 left-0 h-screen w-72 bg-gray-100 dark:bg-gray-800 rounded-tr-3xl rounded-br-3xl transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out z-40`}
//           >
//             <div className="w-full h-screen bg-white dark:bg-black border-r-2 border-gray-300 dark:border-gray-700 rounded-tr-3xl rounded-br-3xl flex flex-col">
//               <div
//                 onClick={() => navigate("/")}
//                 className="flex p-4 cursor-pointer items-center gap-2"
//               >
//                 <Logo />
//                 <span className="text-4xl text-gray-900 font-bold dark:text-white">
//                   Devplex
//                 </span>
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

//               <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 px-4">
//                 {todayProjects.length === 0 && olderProjects.length === 0 ? (
//                   <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
//                     <MessageSquareWarning size={32} className="mb-2" />
//                     <p className="text-sm">No projects yet</p>
//                   </div>
//                 ) : (
//                   <div className="space-y-4">
//                     {todayProjects.length > 0 && (
//                       <div className="space-y-2">
//                         <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">
//                           Today
//                         </h3>
//                         {todayProjects.reverse().map((project) => (
//                           <button
//                             key={project._id}
//                             onClick={() => {
//                               navigate(`/workspace/${project.sessionId}`);
//                               setIsSidebarOpen(false);
//                             }}
//                             className="w-full flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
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
//                         <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">
//                           Last 30 days
//                         </h3>
//                         {olderProjects.reverse().map((project) => (
//                           <button
//                             key={project._id}
//                             className="w-full flex items-center justify-between rounded-lg bg-gray-100 dark:bg-gray-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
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
//                               className="text-gray-500 hover:bg-gray-300 dark:hover:bg-gray-600 hover:text-gray-800 dark:hover:text-white p-1 rounded-full"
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

//               <div className="border-t border-gray-300 dark:border-gray-800 pt-4">
//                 {bottomActions.map((item, index) => (
//                   <button
//                     key={index}
//                     onClick={() => {
//                       item.action ? item.action() : navigate(item.link || "#");
//                       setIsSidebarOpen(false);
//                     }}
//                     className={`w-full text-sm flex items-center cursor-pointer gap-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors ${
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
//               <div className="border-t border-gray-300 dark:border-gray-800 p-4">
//                 <div
//                   onClick={() => {
//                     navigate("/profile");
//                     setIsSidebarOpen(false);
//                   }}
//                   className="flex items-center gap-3 bg-gray-100 dark:bg-gray-900 px-3 py-2 rounded-lg cursor-pointer"
//                 >

//                   <CustomAvatar user={user?.name} />
//                   <div>
//                     <div className="text-gray-800 dark:text-gray-200 truncate text-sm max-w-[180px]">
//                       {user?.email}
//                     </div>
//                     <div className="text-gray-500 dark:text-gray-400 text-xs">
//                       Free Plan
//                     </div>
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

import React, { useState, useEffect, useMemo } from "react";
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
  FolderKanban,
  CircleFadingPlus,
} from "lucide-react";
import SettingPanel from "./SettingPanel";
import { FaCrown } from "react-icons/fa6";
import DeleteProjectModal from "../modals/DeleteModal";
import { userData } from "../../context/UserDetailContext";
import { MessageSquareWarning } from "lucide-react";
import Logo from "../globalComponents/Logo";
import ReportIssueModal from "../modals/ReportIssueModal";
import CustomAvatar from "./CustomAvatar";
import { TbMessage } from "react-icons/tb";

// Helper function to check if date is today (pure function, no component dependencies)
const isToday = (date) => {
  if (!date) return false;
  const today = new Date();
  const chatDate = new Date(date);
  return (
    today.getDate() === chatDate.getDate() &&
    today.getMonth() === chatDate.getMonth() &&
    today.getFullYear() === chatDate.getFullYear()
  );
};

const AppSideBar = ({ defaultTab = "projects" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [chatSessions, setChatSessions] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);

  const { userDetails } = userData();
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Get projects directly from userDetails - no need for separate state
  const projects = useMemo(() => {
    if (!userDetails?.projects) return [];

    return [...userDetails.projects].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [userDetails?.projects]);

  // Fetch chat sessions - only when user changes, not on every render
  useEffect(() => {
    const fetchChatSessions = async () => {
      if (user?._id) {
        try {
          const response = await axios.get(
            `${apiURL}/api/chat-sessions/user/${user._id}`
          );
          setChatSessions(response.data.sessions || []);
        } catch (error) {
          console.error("Failed to fetch chat sessions:", error);
        }
      }
    };

    fetchChatSessions();
  }, [user?._id, apiURL]);

  const handleOpenPopup = () => {
    setIsSettingOpen(true);
  };

  const handleClosePopup = () => {
    setIsSettingOpen(false);
  };

  const handleOpenReportPopup = () => {
    setShowReportModal(true);
  };

  // Memoize filtered projects to avoid recalculating on every render
  const { todayProjects, olderProjects } = useMemo(() => {
    const today = projects.filter(
      (project) => project.createdAt && isToday(project.createdAt)
    );
    const older = projects.filter(
      (project) => project.createdAt && !isToday(project.createdAt)
    );
    return { todayProjects: today, olderProjects: older };
  }, [projects]);

  // Memoize filtered chat sessions
  const { todayChats, olderChats } = useMemo(() => {
    const today = chatSessions.filter(
      (session) => session.updatedAt && isToday(session.updatedAt)
    );
    const older = chatSessions.filter(
      (session) => session.updatedAt && !isToday(session.updatedAt)
    );
    return { todayChats: today, olderChats: older };
  }, [chatSessions]);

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
      {showReportModal && (
        <ReportIssueModal onClose={() => setShowReportModal(false)} />
      )}

      {user && (
        <div className="fixed top-0 left-0 h-screen w-16 hidden md:block group z-[100] md:z-50">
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
                className="flex fixed top-1.5 left-0 md:static md:top-auto md:left-auto mobile-toggle-button flex-col mt-0 gap-2 md:gap-4 items-center bg-white dark:bg-black md:bg-transparent rounded p-2 md:p-0 text-gray-500 dark:text-gray-400 mb-6"
              >
                <span className="hidden md:block">
                  <CustomAvatar user={user?.name} />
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
                <Logo />
                <span className="text-2xl text-gray-900  dark:text-white">
                  Devplex
                </span>
              </div>

              <div className="px-4 mb-4">
                <button
                  onClick={() => navigate("/")}
                  className="w-full rounded-full flex items-center justify-center text-sm gap-2 bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-white px-4 py-3  hover:bg-gray-200 dark:hover:bg-gray-900 cursor-pointer transition-colors"
                >
                  <CircleFadingPlus size={18} />
                  <span>New chat</span>
                </button>
              </div>

              {/* Tab System */}
              <div className="px-4 mb-2">
                <div className="flex gap-2 bg-gray-100 dark:bg-zinc-900 p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab("projects")}
                    className={`flex-1 text-xs flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                      activeTab === "projects"
                        ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-white shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <FolderKanban size={16} />
                    <span>Projects</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("chats")}
                    className={`flex-1 flex text-xs items-center justify-center gap-2 px-3 py-2 rounded-md  transition-colors ${
                      activeTab === "chats"
                        ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-white shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <TbMessage size={16} />
                    <span>Chats</span>
                  </button>
                </div>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 px-4">
                {activeTab === "projects" ? (
                  todayProjects.length === 0 && olderProjects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                      <MessageSquareWarning size={32} className="mb-2" />
                      <p className="text-sm">No projects yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {todayProjects.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">
                            Today
                          </h3>
                          {todayProjects.map((project) => (
                            <button
                              key={project._id}
                              onClick={() => {
                                navigate(`/workspace/${project.sessionId}`);
                                setIsSidebarOpen(false);
                              }}
                              className="w-full flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-zinc-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-800"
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
                          {olderProjects.map((project) => (
                            <button
                              key={project._id}
                              className="w-full flex items-center justify-between rounded-lg bg-gray-100 dark:bg-zinc-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-800"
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
                  )
                ) : todayChats.length === 0 && olderChats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                    <MessageSquareWarning size={32} className="mb-2" />
                    <p className="text-sm">No chat sessions yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {todayChats.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">
                          Today
                        </h3>
                        {todayChats.map((session) => (
                          <button
                            key={session._id}
                            onClick={() => {
                              navigate(`/chatbot/${session._id}`);
                              setIsSidebarOpen(false);
                            }}
                            className="w-full flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-gray-100 dark:bg-zinc-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-800"
                          >
                            <div className="flex items-center gap-2">
                              <TbMessage size={18} />
                              <span className="truncate text-sm max-w-[180px]">
                                {session.title || "Untitled Chat"}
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

                    {olderChats.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-gray-500 dark:text-gray-400 px-2 text-sm">
                          Last 30 days
                        </h3>
                        {olderChats.map((session) => (
                          <button
                            key={session._id}
                            className="w-full flex items-center justify-between rounded-lg bg-gray-100 dark:bg-zinc-900 px-2 py-2 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-800"
                          >
                            <div
                              onClick={() => {
                                navigate(`/chatbot/${session._id}`);
                                setIsSidebarOpen(false);
                              }}
                              className="flex gap-2 items-center"
                            >
                              <TbMessage size={18} />
                              <span className="truncate text-sm max-w-[180px]">
                                {session.title || "Untitled Chat"}
                              </span>
                            </div>
                            <span
                              onClick={() => {
                                setIsDeleteModalOpen(true);
                                setSelectedProjectId(session._id);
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
                  <CustomAvatar user={user?.name} />
                  <div>
                    <div className="text-gray-800 dark:text-gray-200 truncate text-sm max-w-[180px]">
                      {user?.email}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">
                      Free Plan
                    </div>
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
