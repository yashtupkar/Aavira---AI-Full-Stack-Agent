import { useEffect, useMemo, useRef, useState } from "react";
import {
  MessageSquareWarning,
  FolderOpen,
  Clock,
  ArrowRight,
  Sparkles,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  Trash2,
  Filter,
  Calendar,
  Code2,
  Terminal,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import Footer from "./Footer";
import Layout from "../../layout/layout";
import { userData } from "../../context/UserDetailContext";
import DeleteProjectModal from "../modals/DeleteModal";
import CustomAvatar from "./CustomAvatar";
import { TbBrandSupabase } from "react-icons/tb";

// Helper function to check if date is today (pure function)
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

const ProjectCard = ({ project, onClick, index, viewMode, onDelete, isShared }) => {
  const formattedDate = new Date(project.createdAt || 0).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );

  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMenuClick = (e) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    onDelete(project._id || project.sessionId);
  };

  if (viewMode === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: index * 0.03 }}
        onClick={onClick}
        className="group relative flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-blue-500/30 hover:shadow-md dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/10"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 overflow-hidden">
         
              <FolderOpen size={20} />
            
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">
              {project.projectTitle || "Untitled Project"}
            </h3>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-zinc-400">
              <Clock size={12} />
              <span>{isToday(project.createdAt) ? "Today" : formattedDate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
         <div className="flex items-center gap-2">
          {isShared && project.collaborators?.length > 0 ? (
            <div className="flex items-center -space-x-2">
              {project.collaborators.map((collab, i) => (
                <CustomAvatar
                  key={collab._id || i}
                  user={collab.userId}
                  size="xs"
                  className="ring-2 ring-white dark:ring-zinc-900"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600 dark:bg-white/5 dark:text-zinc-400">
                <Code2 size={10} />
                <span>React</span>
              </div>
              <div className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600 dark:bg-white/5 dark:text-zinc-400">
                <TbBrandSupabase size={10} />
                <span>Supabase</span>
              </div>
            </>
          )}
        </div>
          
          {!isShared && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={handleMenuClick}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <MoreVertical size={18} />
              </button>
              
              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 5 }}
                    className="absolute right-0 top-full z-20 mt-1 w-32 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-white/10 dark:bg-zinc-900"
                  >
                    <button
                      onClick={handleDeleteClick}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -5, scale: 1.02 }}
      onClick={onClick}
      className={`group relative w-full cursor-pointer overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-xl dark:bg-white/5 dark:backdrop-blur-md dark:hover:bg-white/10 ${
        isShared 
          ? "border-purple-200 hover:border-purple-500/30 hover:shadow-purple-500/10 dark:border-purple-500/20" 
          : "border-gray-200 hover:border-blue-500/30 hover:shadow-blue-500/10 dark:border-white/10"
      }`}
    >
      <div className={`absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${
        isShared 
          ? "bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5" 
          : "bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5"
      }`} />
      
      <div className="relative z-10 mb-4 flex items-start justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition-all duration-300 group-hover:scale-110 dark:ring-white/10 ${
          isShared
            ? "bg-purple-50 text-purple-600 ring-purple-100 group-hover:bg-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:group-hover:from-purple-500/20 dark:group-hover:to-pink-500/20 dark:group-hover:text-purple-300"
            : "bg-blue-50 text-blue-600 ring-blue-100 group-hover:bg-blue-100 dark:bg-gradient-to-br dark:from-blue-500/10 dark:to-purple-500/10 dark:text-blue-400 dark:group-hover:from-blue-500/20 dark:group-hover:to-purple-500/20 dark:group-hover:text-blue-300"
        }`}>
          <FolderOpen size={24} />
        </div>
        
        {!isShared && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={handleMenuClick}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <MoreVertical size={18} />
            </button>
            
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                  className="absolute right-0 top-full z-20 mt-1 w-32 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-white/10 dark:bg-zinc-900"
                >
                  <button
                    onClick={handleDeleteClick}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="relative z-10 mb-4">
        <h3 className="mb-1 line-clamp-1 text-lg font-semibold text-gray-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-200">
          {project.projectTitle || "Untitled Project"}
        </h3>
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-zinc-400">
          <Clock size={12} />
          <span>{isToday(project.createdAt) ? "Today" : formattedDate}</span>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-white/5">
        <div className="flex items-center gap-2">
          {isShared && project.collaborators?.length > 0 ? (
            <div className="flex items-center -space-x-2">
              {project.collaborators.map((collab, i) => (
                <CustomAvatar
                  key={collab._id || i}
                  user={collab.userId}
                  size="small"
                  className="ring-2 ring-white dark:ring-zinc-900"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600 dark:bg-white/5 dark:text-zinc-400">
                <Code2 size={10} />
                <span>React</span>
              </div>
              <div className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-600 dark:bg-white/5 dark:text-zinc-400">
                <Terminal size={10} />
                <span>Node</span>
              </div>
            </>
          )}
        </div>
        
        <div className="rounded-full border border-gray-200 bg-gray-50 p-1.5 text-gray-400 transition-all duration-300 group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:group-hover:border-blue-500/30 dark:group-hover:bg-blue-500/10 dark:group-hover:text-blue-300">
          <ArrowRight size={14} className="-rotate-45 transition-transform duration-300 group-hover:rotate-0" />
        </div>
      </div>
    </motion.div>
  );
};

const EmptyState = ({ navigate }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-sm"
  >
    <div className="relative mb-8">
      <div className="absolute inset-0 animate-pulse rounded-full bg-blue-500/20 blur-xl" />
      <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 ring-1 ring-blue-100 dark:bg-gradient-to-br dark:from-blue-500/10 dark:to-purple-500/10 dark:ring-white/10">
        <Sparkles size={40} className="text-blue-500 dark:text-blue-400" />
      </div>
    </div>

    <h3 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
      Create Your First Project
    </h3>
    <p className="mb-8 max-w-md text-gray-500 dark:text-zinc-400">
      Start building amazing web applications with AI. Generate beautiful, functional code in seconds.
    </p>

    <button
      onClick={() => navigate("/")}
      className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-zinc-900"
    >
      <span className="relative z-10 flex items-center gap-2">
        <Sparkles size={18} />
        Generate Project
      </span>
      <div className="absolute inset-0 -z-0 bg-gradient-to-r from-blue-700 to-purple-700 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </button>
  </motion.div>
);

const SkeletonCard = () => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/5 dark:bg-white/5 dark:backdrop-blur-sm">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
        <div className="flex flex-col gap-2">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200 dark:bg-white/10" />
          <div className="h-3 w-20 animate-pulse rounded bg-gray-200 dark:bg-white/10" />
        </div>
      </div>
      <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200 dark:bg-white/10" />
    </div>
    <div className="mt-4 flex gap-2">
      <div className="h-5 w-16 animate-pulse rounded-full bg-gray-200 dark:bg-white/10" />
      <div className="h-5 w-16 animate-pulse rounded-full bg-gray-200 dark:bg-white/10" />
    </div>
  </div>
);

const StatsCard = ({ title, value, icon: Icon, color }) => (
  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/5 dark:bg-white/5">
    <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-10 ${color}`} />
    <div className="relative z-10 flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color} bg-opacity-10 text-opacity-100`}>
        <Icon size={24} className={color.replace('bg-', 'text-')} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-zinc-400">{title}</p>
        <h4 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h4>
      </div>
    </div>
  </div>
);

export default function MyProjects() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { userDetails, refetchUser } = userData();
  const hasRequestedRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list"); // "grid" or "list"
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);

  useEffect(() => {
    if (!user?._id || !refetchUser || userDetails || hasRequestedRef.current) {
      return;
    }
    hasRequestedRef.current = true;
    refetchUser();
  }, [user?._id, userDetails, refetchUser]);

  const isLoading = !userDetails;

  const projects = useMemo(() => {
    if (!userDetails?.projects) return [];

    return [...userDetails.projects].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
    
  }, [userDetails?.projects]);

  const { ownedProjects, sharedProjects } = useMemo(() => {
    const owned = [];
    const shared = [];
    
    projects.forEach(project => {
      // Check ownership
      // project.userId is now populated object
      const ownerId = project.userId?._id || project.userId; // Handle populated or not
      const isOwner = String(ownerId) === String(user?._id);
      
      if (isOwner) {
        owned.push(project);
      } else {
        shared.push(project);
      }
    });
    console.log(shared);
    
    return { ownedProjects: owned, sharedProjects: shared };
  }, [projects, user?._id]);

  const filteredOwnedProjects = useMemo(() => {
    return ownedProjects.filter(project => 
      (project.projectTitle || "Untitled Project").toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [ownedProjects, searchQuery]);

  const filteredSharedProjects = useMemo(() => {
    return sharedProjects.filter(project => 
      (project.projectTitle || "Untitled Project").toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sharedProjects, searchQuery]);

  const { todayProjects, olderProjects } = useMemo(() => {
    const today = filteredOwnedProjects.filter(
      (project) => project.createdAt && isToday(project.createdAt)
    );
    const older = filteredOwnedProjects.filter(
      (project) => project.createdAt && !isToday(project.createdAt)
    );
    return { todayProjects: today, olderProjects: older };
  }, [filteredOwnedProjects]);

  const handleDeleteProject = (projectId) => {
    setProjectToDelete(projectId);
    setDeleteModalOpen(true);
  };

  const handleDeleteSuccess = () => {
    refetchUser();
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pt-20 text-gray-900 selection:bg-blue-500/30 selection:text-blue-900 dark:bg-black dark:text-white dark:selection:text-blue-200">
        {/* Background Gradients */}
        <div className="fixed inset-0 z-0 pointer-events-none opacity-50 dark:opacity-100">
          <div className="absolute -left-[20%] -top-[20%] h-[800px] w-[800px] rounded-full bg-blue-500/5 blur-[120px] dark:bg-blue-500/10" />
          <div className="absolute -right-[20%] top-[20%] h-[600px] w-[600px] rounded-full bg-purple-500/5 blur-[100px] dark:bg-purple-500/10" />
        </div>

        <div className="relative min-h-screen z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* Header Section */}
          <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-600 bg-clip-text text-3xl  text-transparent dark:from-white dark:via-white dark:to-zinc-400 sm:text-4xl">
                My Projects
              </h1>
              <p className="mt-2 text-gray-600 dark:text-zinc-400">
                Manage and access all your generated React projects
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-64 rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>
              
              <button
                onClick={() => navigate("/")}
                className="group flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-blue-500/30 active:scale-95"
              >
                <Sparkles size={16} className="transition-transform group-hover:rotate-12" />
                <span className="hidden sm:inline">New Project</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>
          </div>

          {/* Stats Section */}
          {!isLoading && projects.length > 0 && (
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StatsCard 
                title="Total Projects" 
                value={projects.length} 
                icon={FolderOpen} 
                color="bg-blue-500" 
              />
              <StatsCard 
                title="This Month" 
                value={projects.filter(p => {
                  const d = new Date(p.createdAt);
                  const now = new Date();
                  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                }).length} 
                icon={Calendar} 
                color="bg-purple-500" 
              />
              <StatsCard 
                title="Active Now" 
                value="1" 
                icon={Terminal} 
                color="bg-green-500" 
              />
            </div>
          )}

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 sm:hidden">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-start">
              <div className="flex items-center gap-2 rounded-lg bg-white p-1 shadow-sm dark:bg-white/5">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`rounded-md p-1.5 transition-all ${
                    viewMode === "grid"
                      ? "bg-gray-100 text-gray-900 dark:bg-white/10 dark:text-white"
                      : "text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                  }`}
                >
                  <LayoutGrid size={18} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`rounded-md p-1.5 transition-all ${
                    viewMode === "list"
                      ? "bg-gray-100 text-gray-900 dark:bg-white/10 dark:text-white"
                      : "text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                  }`}
                >
                  <List size={18} />
                </button>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-zinc-400">
                <Filter size={14} />
                <span>Sort by: Newest</span>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {filteredOwnedProjects.length === 0 && filteredSharedProjects.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 dark:border-zinc-700">
                  <div className="mb-4 rounded-full bg-gray-100 p-4 dark:bg-zinc-800">
                    <Search className="h-8 w-8 text-gray-400 dark:text-zinc-500" />
                  </div>
                  <p className="text-gray-500 dark:text-zinc-400">No projects found matching "{searchQuery}"</p>
                </div>
              ) : (
                <div className="space-y-12">
                  {filteredSharedProjects.length > 0 && (
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                        <h2 className="text-sm font-medium uppercase tracking-wider text-gray-500 dark:text-zinc-400">
                          Shared with me
                        </h2>
                      </div>
                      <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {filteredSharedProjects.map((project, index) => (
                          <ProjectCard
                            key={project._id || project.sessionId}
                            project={project}
                            index={index}
                            viewMode={viewMode}
                            onClick={() => navigate(`/workspace/${project.sessionId}`)}
                            onDelete={handleDeleteProject}
                            isShared={true}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                  {todayProjects.length > 0 && (
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        <h2 className="text-sm font-medium uppercase tracking-wider text-gray-500 dark:text-zinc-400">
                          Today
                        </h2>
                      </div>
                      <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {todayProjects.map((project, index) => (
                          <ProjectCard
                            key={project._id || project.sessionId}
                            project={project}
                            index={index}
                            viewMode={viewMode}
                            onClick={() => navigate(`/workspace/${project.sessionId}`)}
                            onDelete={handleDeleteProject}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {olderProjects.length > 0 && (
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-gray-400 dark:bg-zinc-600" />
                        <h2 className="text-sm font-medium uppercase tracking-wider text-gray-500 dark:text-zinc-400">
                          Previous Projects
                        </h2>
                      </div>
                      <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {olderProjects.map((project, index) => (
                          <ProjectCard
                            key={project._id || project.sessionId}
                            project={project}
                            index={index}
                            viewMode={viewMode}
                            onClick={() => navigate(`/workspace/${project.sessionId}`)}
                            onDelete={handleDeleteProject}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </AnimatePresence>
          )}
        </div>
        
        <DeleteProjectModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          projectId={projectToDelete}
          onDeleteSuccess={handleDeleteSuccess}
        />
        
        <Footer />
      </div>
    </Layout>
  );
}
