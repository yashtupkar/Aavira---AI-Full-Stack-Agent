import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import Footer from "./Footer";
import Layout from "../../layout/layout";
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

const ProjectCard = ({
  project,
  onClick,
  index,
  viewMode,
  onDelete,
  isShared,
}) => {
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
        className="group relative flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-all hover:border-blue-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 dark:hover:border-blue-700/50"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 overflow-hidden">
            <FolderOpen size={20} />
          </div>
          <div>
            <h3 className="font-medium text-zinc-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {project.projectTitle || "Untitled Project"}
            </h3>
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <Clock size={12} />
              <span>
                {isToday(project.createdAt) ? "Today" : formattedDate}
              </span>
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
                <div className="flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                  <Code2 size={10} />
                  <span>React</span>
                </div>
                <div className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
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
                className="rounded-lg p-2 text-zinc-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400"
              >
                <MoreVertical size={18} />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 5 }}
                    className="absolute right-0 top-full z-20 mt-1 w-32 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <button
                      onClick={handleDeleteClick}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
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
      className={`group relative w-full cursor-pointer overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-xl dark:bg-zinc-900/50 dark:backdrop-blur-md dark:hover:bg-zinc-900 ${
        isShared
        ? "border-purple-200 hover:border-purple-500/30 hover:shadow-purple-500/10 dark:border-purple-500/20"
        : "border-zinc-200 hover:border-blue-300 hover:shadow-blue-500/10 dark:border-zinc-800 dark:hover:border-blue-700/50"
        }`}
    >
      <div
        className={`absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${
          isShared
          ? "bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5"
          : "bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-500/5"
          }`}
      />

      <div className="relative z-10 mb-4 flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition-all duration-300 group-hover:scale-110 dark:ring-zinc-800 ${
            isShared
            ? "bg-purple-50 text-purple-600 ring-purple-100 group-hover:bg-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:group-hover:from-purple-500/20 dark:group-hover:to-pink-500/20 dark:group-hover:text-purple-300"
            : "bg-blue-50 text-blue-600 ring-blue-100 group-hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:group-hover:text-blue-300"
            }`}
        >
          <FolderOpen size={24} />
        </div>

        {!isShared && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={handleMenuClick}
              className="rounded-lg p-2 text-zinc-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400"
            >
              <MoreVertical size={18} />
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                  className="absolute right-0 top-full z-20 mt-1 w-32 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <button
                    onClick={handleDeleteClick}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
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
        <h3 className="mb-1 line-clamp-1 text-lg font-semibold text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
          {project.projectTitle || "Untitled Project"}
        </h3>
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Clock size={12} />
          <span>{isToday(project.createdAt) ? "Today" : formattedDate}</span>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800/50">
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
              <div className="flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                <Code2 size={10} />
                <span>React</span>
              </div>
              <div className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                <TbBrandSupabase size={10} />
                <span>Supabase</span>
              </div>
            </>
          )}
        </div>

        <div className="rounded-full border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-400 transition-all duration-300 group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:group-hover:border-blue-700/50 dark:group-hover:bg-blue-900/20 dark:group-hover:text-blue-300">
          <ArrowRight
            size={14}
            className="-rotate-45 transition-transform duration-300 group-hover:rotate-0"
          />
        </div>
      </div>
    </motion.div>
  );
};

const EmptyState = ({ navigate }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 p-8 text-center dark:border-zinc-800 dark:bg-zinc-900/20"
  >
    <div className="relative mb-8">
      <div className="absolute inset-0 animate-pulse rounded-full bg-blue-500/20 blur-xl" />
      <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-800">
        <Sparkles size={40} className="text-blue-600 dark:text-blue-400" />
      </div>
    </div>

    <h3 className="mb-3 text-2xl font-bold text-zinc-900 dark:text-white">
      Create Your First Project
    </h3>
    <p className="mb-8 max-w-md text-zinc-500 dark:text-zinc-400">
      Start building amazing web applications with AI. Generate beautiful,
      functional code in seconds.
    </p>

    <button
      onClick={() => navigate("/")}
      className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:scale-105 hover:bg-blue-700 hover:shadow-blue-500/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
    >
      <span className="relative z-10 flex items-center gap-2">
        <Sparkles size={18} />
        Generate Project
      </span>
    </button>
  </motion.div>
);

const SkeletonCard = () => (
  <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 dark:backdrop-blur-sm">
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="flex flex-col gap-2">
          <div className="h-5 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
      <div className="h-8 w-8 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
    </div>
    <div className="mt-4 flex gap-2">
      <div className="h-5 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-5 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
    </div>
  </div>
);

const StatsCard = ({ title, value, icon: Icon, color }) => (
  <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
    <div
      className={`absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-10 ${color}`}
    />
    <div className="relative z-10 flex items-center gap-4">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-lg ${color} bg-opacity-10 text-opacity-100`}
      >
        <Icon size={24} className={color.replace("bg-", "text-")} />
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {title}
        </p>
        <h4 className="text-2xl font-bold text-zinc-900 dark:text-white">
          {value}
        </h4>
      </div>
    </div>
  </div>
);

export default function MyProjects() {
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const [fetchedProjects, setFetchedProjects] = useState([]);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list"); // "grid" or "list"
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 9;

  const apiURL = import.meta.env.VITE_BASE_URL;

  // Fetch projects function
  const fetchProjects = async () => {
    if (!user?._id) return;
    
    try {
      setIsProjectsLoading(true);
      const response = await axios.get(`${apiURL}/auth/user/${user._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFetchedProjects(response.data.projects || []);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setIsProjectsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user?._id, token, apiURL]);

  const isLoading = isProjectsLoading;

  const projects = useMemo(() => {
    if (!fetchedProjects) return [];

    return [...fetchedProjects].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [fetchedProjects]);

  const { ownedProjects, sharedProjects } = useMemo(() => {
    const owned = [];
    const shared = [];

    projects.forEach((project) => {
      // Check ownership
      const ownerId = project.userId?._id || project.userId;
      const isOwner = String(ownerId) === String(user?._id);

      if (isOwner) {
        owned.push(project);
      } else {
        shared.push(project);
      }
    });

    return { ownedProjects: owned, sharedProjects: shared };
  }, [projects, user?._id]);

  const filteredOwnedProjects = useMemo(() => {
    return ownedProjects.filter((project) =>
      (project.projectTitle || "Untitled Project")
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [ownedProjects, searchQuery]);

  const filteredSharedProjects = useMemo(() => {
    return sharedProjects.filter((project) =>
      (project.projectTitle || "Untitled Project")
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [sharedProjects, searchQuery]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredOwnedProjects.length / projectsPerPage);
  const currentProjects = useMemo(() => {
    const indexOfLastProject = currentPage * projectsPerPage;
    const indexOfFirstProject = indexOfLastProject - projectsPerPage;
    return filteredOwnedProjects.slice(indexOfFirstProject, indexOfLastProject);
  }, [currentPage, filteredOwnedProjects, projectsPerPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProject = (projectId) => {
    setProjectToDelete(projectId);
    setDeleteModalOpen(true);
  };

  const handleDeleteSuccess = () => {
    fetchProjects();
  };

  return (
    <Layout>
      <div className="min-h-screen bg-zinc-50/50 dark:bg-black pt-20 text-zinc-900 selection:bg-blue-100 selection:text-blue-900 dark:text-white dark:selection:bg-blue-900/30 dark:selection:text-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Header Section */}
          <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-white text-3xl   sm:text-4xl">
                My Projects
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Manage and access all your generated React projects
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-500" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset to first page on search
                  }}
                  className="h-10 w-64 rounded-xl border border-zinc-200 bg-white pl-10 pr-4 text-sm text-zinc-900 shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>

              <button
                onClick={() => navigate("/")}
                className="group flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-blue-500/30 active:scale-95 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <Sparkles
                  size={16}
                  className="transition-transform group-hover:rotate-12"
                />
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
                value={
                  projects.filter((p) => {
                    const d = new Date(p.createdAt);
                    const now = new Date();
                    return (
                      d.getMonth() === now.getMonth() &&
                      d.getFullYear() === now.getFullYear()
                    );
                  }).length
                }
                icon={Calendar}
                color="bg-indigo-500"
              />
              <StatsCard
                title="Active Now"
                value="1"
                icon={Terminal}
                color="bg-purple-500"
              />
            </div>
          )}

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 sm:hidden">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-500" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 text-sm text-zinc-900 shadow-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-white dark:focus:border-blue-500/50"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-start">
              <div className="flex items-center gap-2 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`rounded-md p-1.5 transition-all ${
                    viewMode === "grid"
                    ? "bg-white text-blue-600 shadow-sm dark:bg-zinc-800 dark:text-blue-400"
                    : "text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                    }`}
                >
                  <LayoutGrid size={18} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`rounded-md p-1.5 transition-all ${
                    viewMode === "list"
                    ? "bg-white text-blue-600 shadow-sm dark:bg-zinc-800 dark:text-blue-400"
                    : "text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                    }`}
                >
                  <List size={18} />
                </button>
              </div>

              <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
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
              {filteredOwnedProjects.length === 0 &&
                filteredSharedProjects.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
                  <div className="mb-4 rounded-full bg-zinc-100 p-4 dark:bg-zinc-800">
                    <Search className="h-8 w-8 text-zinc-400 dark:text-zinc-500" />
                  </div>
                  <p className="text-zinc-500 dark:text-zinc-400">
                    No projects found matching "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div className="space-y-12">
                  {filteredSharedProjects.length > 0 && (
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                        <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Shared with me
                        </h2>
                      </div>
                      <div
                        className={`grid gap-4 ${
                          viewMode === "grid"
                          ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                          : "grid-cols-1"
                          }`}
                      >
                        {filteredSharedProjects.map((project, index) => (
                          <ProjectCard
                            key={project._id || project.sessionId}
                            project={project}
                            index={index}
                            viewMode={viewMode}
                            onClick={() =>
                              navigate(`/workspace/${project.sessionId}`)
                            }
                            onDelete={handleDeleteProject}
                            isShared={true}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {currentProjects.length > 0 && (
                    <section>
                      {/* Only show section title if there are shared projects to distinguish, otherwise it's implicit */}
                      {filteredSharedProjects.length > 0 && (
                        <div className="mb-4 flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                          <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            My Projects
                          </h2>
                        </div>
                      )}

                      <div
                        className={`grid gap-4 ${
                          viewMode === "grid"
                          ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                          : "grid-cols-1"
                          }`}
                      >
                        {currentProjects.map((project, index) => (
                          <ProjectCard
                            key={project._id || project.sessionId}
                            project={project}
                            index={index}
                            viewMode={viewMode}
                            onClick={() =>
                              navigate(`/workspace/${project.sessionId}`)
                            }
                            onDelete={handleDeleteProject}
                          />
                        ))}
                      </div>

                      {/* Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="mt-8 flex items-center justify-center gap-2">
                          <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <ChevronLeft size={20} />
                          </button>

                          <div className="flex items-center gap-1">
                            {[...Array(totalPages)].map((_, i) => (
                              <button
                                key={i + 1}
                                onClick={() => handlePageChange(i + 1)}
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                  currentPage === i + 1
                                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                                  : "text-zinc-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400"
                                  }`}
                              >
                                {i + 1}
                              </button>
                            ))}
                          </div>

                          <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <ChevronRight size={20} />
                          </button>
                        </div>
                      )}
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
