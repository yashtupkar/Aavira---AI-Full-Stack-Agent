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
  Bug,
  FolderKanban,
  CircleFadingPlus,
  LaptopMinimalCheck,
  LucideClock4,
  ChevronDown,
} from "lucide-react";
import { FaCrown } from "react-icons/fa6";
import DeleteProjectModal from "../modals/DeleteModal";
import { userData } from "../../context/UserDetailContext";
import { MessageSquareWarning } from "lucide-react";
import Logo from "../globalComponents/Logo";
import ReportIssueModal from "../modals/ReportIssueModal";
import CustomAvatar from "./CustomAvatar";
import { TbMessage } from "react-icons/tb";
import { RiHome3Line } from "react-icons/ri";
import { MdSearch } from "react-icons/md";
import { HiOutlineUsers, HiOutlineViewGrid } from "react-icons/hi";
import { BsLayoutSidebarInset } from "react-icons/bs";
import { motion } from "framer-motion";

// Tooltip wrapper component for collapsed sidebar
const TooltipWrapper = ({ text, children, isCollapsed }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const wrapperRef = React.useRef(null);

  const handleMouseEnter = () => {
    if (wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      setTooltipPosition({
        top: rect.top + window.scrollY + rect.height / 2,
        left: rect.left + rect.width + 10,
      });
    }
    setShowTooltip(true);
  };

  if (!isCollapsed || !text) return children;

  return (
    <>
      <div
        ref={wrapperRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {children}
      </div>
      {showTooltip && (
        <div
          className="fixed z-50 px-2 py-1 bg-white text-black text-xs rounded whitespace-nowrap pointer-events-none"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
            transform: "translateY(-50%)",
          }}
        >
          {text}
        </div>
      )}
    </>
  );
};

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

// Helper component for sidebar buttons with text hiding on collapse
const SidebarButton = ({
  icon: Icon,
  label,
  onClick,
  className = "",
  isCollapsed,
}) => (
  <TooltipWrapper text={label} isCollapsed={isCollapsed}>
    <button
      onClick={onClick}
      className={`w-full rounded-md flex items-center text-sm gap-2 hover:bg-zinc-800 text-white px-4 py-2 cursor-pointer transition-all duration-300 overflow-hidden ${className}`}
    >
      <Icon size={16} className="shrink-0" />
      <span
        className={`whitespace-nowrap transition-all duration-500 overflow-hidden ${isCollapsed ? "opacity-0 max-w-0" : "opacity-100 max-w-[200px]"}`}
      >
        {label}
      </span>
    </button>
  </TooltipWrapper>
);

const AppSideBar = ({ defaultTab = "projects" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const plan = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user")).plan
    : "free";
 

  const [chatSessions, setChatSessions] = useState([]);
  const [fetchedProjects, setFetchedProjects] = useState([]);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved ? JSON.parse(saved) : false;
  });
  const [expandedSections, setExpandedSections] = useState({
    recentProjects: false,
    allProjects: false,
    sharedProjects: false,
    recentChats: false,
    allChats: false,
  });
  const [showUpgradeCard, setShowUpgradeCard] = useState(true);
  const [isDelayedOpen, setIsDelayedOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    let timer;
    if (!isCollapsed) {
      timer = setTimeout(() => {
        setIsDelayedOpen(true);
      }, 500);
    } else {
      setIsDelayedOpen(false);
    }
    return () => clearTimeout(timer);
  }, [isCollapsed]);

  const { userDetails } = userData();

  const apiURL = import.meta.env.VITE_BASE_URL;

  // Fetch projects from API
  useEffect(() => {
    if (!user?._id) {
      setFetchedProjects([]);
      return;
    }

    const fetchProjects = async () => {
      try {
        setIsProjectsLoading(true);
        const response = await axios.get(`${apiURL}/auth/user/${user._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFetchedProjects(response.data.projects || []);
      } catch (error) {
        console.error("Failed to fetch projects:", error);
        setFetchedProjects([]);
      } finally {
        setIsProjectsLoading(false);
      }
    };

    fetchProjects();
  }, [user?._id, token, apiURL]);

  // Get projects directly from fetchedProjects
  const projects = useMemo(() => {
    if (!fetchedProjects) return [];

    return [...fetchedProjects].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [fetchedProjects]);

  // Fetch chat sessions - only when user changes, not on every render
  useEffect(() => {
    const fetchChatSessions = async () => {
      if (user?._id) {
        try {
          const response = await axios.get(
            `${apiURL}/api/chat-sessions/user/${user._id}`,
          );
          setChatSessions(response.data.sessions || []);
        } catch (error) {
          console.error("Failed to fetch chat sessions:", error);
        }
      }
    };

    fetchChatSessions();
  }, [user?._id, apiURL]);

  const handleOpenReportPopup = () => {
    setShowReportModal(true);
  };

  const toggleSection = (sectionName) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  };

  // Memoize filtered projects to avoid recalculating on every render
  const { todayProjects, olderProjects } = useMemo(() => {
    const today = projects.filter(
      (project) => project.createdAt && isToday(project.createdAt),
    );
    const older = projects.filter(
      (project) => project.createdAt && !isToday(project.createdAt),
    );
    return { todayProjects: today, olderProjects: older };
  }, [projects]);

  // Memoize filtered chat sessions
  const { todayChats, olderChats } = useMemo(() => {
    const today = chatSessions.filter(
      (session) => session.updatedAt && isToday(session.updatedAt),
    );
    const older = chatSessions.filter(
      (session) => session.updatedAt && !isToday(session.updatedAt),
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
    { icon: Settings, label: "Settings", link: "/settings" },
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
      <DeleteProjectModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        projectId={selectedProjectId}
      />
      {showReportModal && (
        <ReportIssueModal onClose={() => setShowReportModal(false)} />
      )}

      <motion.div
        initial={{ width: isCollapsed ? "4rem" : "18rem" }}
        animate={{ width: isCollapsed ? "4rem" : "18rem" }}
        transition={{
          duration: 0.3,
          type: "spring",
          stiffness: 100,
          damping: 20,
        }}
        className="h-screen bg-zinc-900 flex-shrink-0 z-40 overflow-hidden border-r border-zinc-800"
      >
        <div className="w-full h-screen bg-zinc-900    flex flex-col">
          <div className="flex p-4 cursor-pointer items-center justify-between gap-2">
            {isCollapsed ? (
              <div className="w-full flex justify-start relative group">
                <Logo
                  onClick={() => navigate("/")}
                  width={8}
                  height={8}
                  className="opacity-100 group-hover:opacity-0 transition-opacity duration-300"
                />
                <div className="flex opacity-0 h-full cursor-e-resize group-hover:opacity-100 transition-opacity duration-300 justify-center w-full items-center bg-zinc-800 rounded-md p-1 absolute">
                  <BsLayoutSidebarInset
                    onClick={() => {
                      setIsCollapsed(!isCollapsed);
                    }}
                    size={16}
                    className="  "
                  />
                </div>
              </div>
            ) : (
              <>
                <Logo onClick={() => navigate("/")} width={8} height={8} />
                <div className="flex  h-full cursor-e-resize   justify-center items-center bg-zinc-800 rounded-md p-2 ">
                  <BsLayoutSidebarInset
                    onClick={() => {
                      setIsCollapsed(!isCollapsed);
                    }}
                    size={16}
                    className="cursor-e-resize  hover:bg-zinc-800 rounded  transition-colors"
                  />
                </div>
              </>
            )}
          </div>

          <div
            className={`flex flex-col h-[65vh] ${isCollapsed ? "overflow-y-hidden" : "overflow-y-scroll"} overflow-x-hidden scrollbar-custom`}
          >
            <div className="px-2 mb-4 flex flex-col gap-2">
              <SidebarButton
                icon={RiHome3Line}
                label="Home"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
              <SidebarButton
                icon={MdSearch}
                label="Search"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
            </div>

            <div className="px-2 mb-4 flex flex-col gap-2">
              <h1
                className={`text-sm text-zinc-400 ml-4 transition-opacity duration-300 ${isCollapsed ? "opacity-0 " : "opacity-100"}`}
              >
                Projects
              </h1>

              {/* Recent Projects Dropdown */}
              <div className="flex flex-col">
                <TooltipWrapper
                  text="Recent Projects"
                  isCollapsed={isCollapsed}
                >
                  <button
                    onClick={() => toggleSection("recentProjects")}
                    className="w-full rounded-md flex items-center justify-between text-sm gap-2 hover:bg-zinc-800 text-white px-4 py-2 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <LucideClock4 size={14} className="shrink-0" />
                      <span
                        className={`transition-all duration-500 whitespace-nowrap overflow-hidden ${isCollapsed ? "max-w-0 opacity-0" : "max-w-[100px] opacity-100"}`}
                      >
                        Recent
                      </span>
                    </div>
                    <ChevronDown
                      size={14}
                      className={`transition-all duration-300 ${expandedSections.recentProjects ? "rotate-180" : ""} ${isCollapsed ? "opacity-0" : "opacity-100"}`}
                    />
                  </button>
                </TooltipWrapper>

                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    expandedSections.recentProjects && !isCollapsed
                      ? "max-h-96 opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="flex flex-col gap-1 border-l border-zinc-700  ml-4 mt-2 pb-2">
                    {projects.slice(0, 5).length === 0 ? (
                      <span className="text-xs text-zinc-500 px-2 py-1">
                        No recent projects
                      </span>
                    ) : (
                      projects.slice(0, 5).map((project) => (
                        <TooltipWrapper
                          key={`tooltip-${project._id}`}
                          text={project.projectTitle || "Untitled Project"}
                          isCollapsed={isCollapsed}
                        >
                          <button
                            key={project._id}
                            onClick={() => {
                              navigate(`/workspace/${project.sessionId}`);
                              setIsSidebarOpen(false);
                            }}
                            className={`w-full text-left rounded-md flex items-center text-xs gap-2 hover:bg-zinc-800 text-white px-3 py-1.5 cursor-pointer transition-all duration-300 truncate`}
                          >
                            <span className="truncate">
                              {project.projectTitle || "Untitled Project"}
                            </span>
                          </button>
                        </TooltipWrapper>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <SidebarButton
                icon={HiOutlineViewGrid}
                label="All Projects"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
              <SidebarButton
                icon={HiOutlineUsers}
                label="Shared with Me"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
            </div>
            <div className="px-2 mb-4 flex flex-col gap-2">
              <h1
                className={`text-sm text-zinc-400 ml-4 transition-opacity duration-300 ${isCollapsed ? "opacity-0 " : "opacity-100"}`}
              >
                Chats
              </h1>

              {/* Recent Chats Dropdown */}
              <div className="flex flex-col">
                <TooltipWrapper text="Recent Chats" isCollapsed={isCollapsed}>
                  <button
                    onClick={() => toggleSection("recentChats")}
                    className="w-full rounded-md flex items-center justify-between text-sm gap-2 hover:bg-zinc-800 text-white px-4 py-2 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <LucideClock4 size={14} className="shrink-0" />
                      <span
                        className={`transition-all duration-500 whitespace-nowrap overflow-hidden ${isCollapsed ? "max-w-0 opacity-0" : "max-w-[150px] opacity-100"}`}
                      >
                        Recent Chats
                      </span>
                    </div>
                    <ChevronDown
                      size={14}
                      className={`transition-all duration-300 ${expandedSections.recentChats ? "rotate-180" : ""} ${isCollapsed ? "opacity-0" : "opacity-100"}`}
                    />
                  </button>
                </TooltipWrapper>

                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    expandedSections.recentChats && !isCollapsed
                      ? "max-h-96 opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="flex flex-col gap-1 border-l border-zinc-700 ml-4 mt-2 pb-2">
                    {chatSessions.slice(0, 5).length === 0 ? (
                      <span className="text-xs text-zinc-500 px-2 py-1">
                        No recent chats
                      </span>
                    ) : (
                      chatSessions.slice(0, 5).map((session) => (
                        <TooltipWrapper
                          key={`tooltip-chat-${session._id}`}
                          text={session.title || "Untitled Chat"}
                          isCollapsed={isCollapsed}
                        >
                          <button
                            key={session._id}
                            onClick={() => {
                              navigate(`/chatbot/${session._id}`);
                              setIsSidebarOpen(false);
                            }}
                            className={`w-full text-left rounded-md flex items-center text-xs gap-2 hover:bg-zinc-800 text-zinc-300 px-3 py-1.5 cursor-pointer transition-all duration-300 truncate`}
                          >
                            <TbMessage size={12} />
                            <span className="truncate">
                              {session.title || "Untitled Chat"}
                            </span>
                          </button>
                        </TooltipWrapper>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <SidebarButton
                icon={HiOutlineViewGrid}
                label="All Chats"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
            </div>

            <div className="px-2 mb-4 flex flex-col gap-2 border-t border-zinc-800 pt-4">
              <SidebarButton
                icon={Settings}
                label="Settings"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
              <SidebarButton
                icon={HelpCircle}
                label="Help Center"
                onClick={() => navigate("/")}
                isCollapsed={isCollapsed}
              />
            </div>
          </div>

          {/* Upgrade Card */}
          {!isCollapsed && showUpgradeCard && isDelayedOpen && (
            <div className="px-4 py-4 animate-in fade-in duration-700">
              <div className="bg-black rounded-lg p-3 delay-100 transition-all duration-300 text-white text-center relative">
                <div className="flex justify-center mb-2">
                  <FaCrown size={20} />
                </div>
                <h3 className="text-sm  mb-1">
                  Upgrade to{" "}
                  {plan === "free"
                    ? "Starter Plan"
                    : plan === "starter"
                      ? "Buisness Plan"
                      : 
                    "Enterprise Plan"
                       }{" "}
           
                </h3>
                <p className="text-xs mb-3 leading-tight opacity-90">
                  Get more tokens and exclusive features
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowUpgradeCard(false)}
                    className="flex-1 text-xs py-1 rounded bg-zinc-800 bg-opacity-30 hover:bg-opacity-40 transition-colors"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => navigate("/pricing")}
                    className="flex-1 text-xs py-1 rounded bg-emerald-500 text-white font-semibold hover:bg-emerald-300 transition-colors"
                  >
                    Upgrade
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* User Profile Section */}
          <div className="border-t  border-gray-300 mt-auto dark:border-zinc-800 py-2 px-4 transition-all duration-300">
            <TooltipWrapper
              text={user?.email || "Profile"}
              isCollapsed={isCollapsed}
            >
              <div
                onClick={() => {
                  navigate("/profile");
                  setIsSidebarOpen(false);
                }}
                className={`flex items-center   ${isCollapsed ? "justify-center" : "bg-zinc-800 px-3 py-2 gap-3"}  rounded-lg cursor-pointer transition-all duration-300 `}
              >
                <CustomAvatar
                  user={user}
                  size="xs"
                  isOnline={true}
                  showStatus={true}
                />
                <div
                  className={`transition-all duration-500 overflow-hidden ${isCollapsed ? "opacity-0 w-0" : "opacity-100 max-w-[200px]"}`}
                >
                  <div className="text-gray-800 dark:text-gray-200 truncate text-sm max-w-[180px]">
                    {user?.email}
                  </div>
                  <div className="text-gray-500 dark:text-gray-400 text-xs">
                    {plan === "business"
                      ? "Business Plan"
                      : plan === "starter"
                        ? "Starter Plan"
                        : plan === "enterprise"
                          ? "Enterprise Plan"
                          : "Free Plan"}
                  </div>
                </div>
              </div>
            </TooltipWrapper>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default AppSideBar;
