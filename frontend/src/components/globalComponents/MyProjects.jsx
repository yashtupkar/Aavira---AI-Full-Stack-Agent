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
  ExternalLink,
  Folder,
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
        className="group relative flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#1d1d1c] p-3.5 transition-colors hover:border-white/20 hover:bg-[#272726]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#272726] border border-white/10 text-zinc-300">
            <FolderOpen size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-white truncate">
              {project.projectTitle || "Untitled Project"}
            </h3>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Clock size={11} />
              <span>
                {isToday(project.createdAt) ? "Today" : formattedDate}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {isShared && project.collaborators?.length > 0 ? (
              <div className="flex items-center -space-x-2">
                {project.collaborators.map((collab, i) => (
                  <CustomAvatar
                    key={collab._id || i}
                    user={collab.userId}
                    size="xs"
                    className="ring-2 ring-[#1d1d1c]"
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                  <Code2 size={10} />
                  <span>React</span>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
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
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <MoreVertical size={16} />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 5 }}
                    className="absolute right-0 top-full z-20 mt-1 w-32 overflow-hidden rounded-xl border border-white/10 bg-[#1f1f1e] shadow-2xl"
                  >
                    <button
                      onClick={handleDeleteClick}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={13} />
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

  const liveUrl =
    project.netlifyUrl ||
    project.publishedUrl ||
    project.deploymentUrl ||
    project.deployedUrl ||
    project.siteUrl ||
    "";
  const cleanHost = liveUrl
    ? liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      onClick={onClick}
      className="group relative w-full cursor-pointer rounded-2xl border border-white/10 bg-[#1d1d1c] hover:bg-[#272726] hover:border-white/20 p-3 transition-all duration-200 space-y-3"
    >
      {/* 16:10 Thumbnail Frame */}
      <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#141413]">
        {liveUrl ? (
          <>
            <iframe
              src={liveUrl}
              title={project.projectTitle || "Untitled Project"}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms"
              style={{
                width: "400%",
                height: "400%",
                transform: "scale(0.25)",
                transformOrigin: "top left",
              }}
              className="pointer-events-none border-0 bg-white"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-medium text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Live
            </span>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="Open deployed site"
              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-center text-zinc-200 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ExternalLink size={12} />
            </a>
          </>
        ) : (
          <div className="w-full h-full flex flex-col justify-between p-3.5 bg-gradient-to-br from-[#232322] via-[#191918] to-[#121211]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
                <span className="w-2 h-2 rounded-full bg-zinc-700" />
                <span className="w-2 h-2 rounded-full bg-zinc-700" />
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-zinc-400 flex items-center gap-1">
                <Folder size={10} />
                {isShared ? "Shared" : "Draft"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 items-end">
              <div className="col-span-1 h-11 rounded-lg bg-white/[0.04] border border-white/[0.06]" />
              <div className="col-span-2 space-y-1.5">
                <div className="h-2.5 w-4/5 rounded-full bg-white/10" />
                <div className="h-2 w-3/5 rounded-full bg-white/[0.06]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-1 flex items-center justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-medium text-zinc-100 group-hover:text-white truncate">
            {project.projectTitle || "Untitled Project"}
          </h3>
          <p className="text-xs text-zinc-400 truncate">
            {cleanHost || (isToday(project.createdAt) ? "Today" : formattedDate)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isShared && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={handleMenuClick}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <MoreVertical size={15} />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 5 }}
                    className="absolute right-0 bottom-full z-20 mb-1 w-32 overflow-hidden rounded-xl border border-white/10 bg-[#1f1f1e] shadow-2xl"
                  >
                    <button
                      onClick={handleDeleteClick}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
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
  <div className="rounded-2xl border border-white/10 bg-[#1d1d1c] p-3 space-y-3 animate-pulse">
    <div className="aspect-[16/10] w-full rounded-xl bg-[#141413]" />
    <div className="px-1 space-y-1.5">
      <div className="h-4 w-2/3 rounded bg-zinc-700/60" />
      <div className="h-3 w-1/3 rounded bg-zinc-800" />
    </div>
  </div>
);

const StatsCard = ({ title, value, icon: Icon, color }) => (
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#1d1d1c] p-4">
    <div className="flex items-center gap-3.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#272726] border border-white/10 text-zinc-300">
        <Icon size={18} />
      </div>
      <div>
        <p className="text-xs font-medium text-zinc-400">{title}</p>
        <h4 className="text-xl font-semibold text-white">{value}</h4>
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
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [activeTab, setActiveTab] = useState("my"); // "my" or "shared"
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
      <div className="min-h-screen bg-black pt-20 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Header Section */}
          <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1
                style={{ fontFamily: "'Syne', sans-serif" }}
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-white"
              >
                My Projects
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                Manage and access all your generated React projects
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative hidden sm:block">
                <Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset to first page on search
                  }}
                  className="h-9 w-60 rounded-full border border-white/10 bg-[#1d1d1c] pl-9 pr-4 text-xs text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/25"
                />
              </div>

              <button
                onClick={() => navigate("/")}
                className="flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-medium text-zinc-950 transition-colors hover:bg-zinc-200 cursor-pointer"
              >
                <Sparkles size={14} />
                <span className="hidden sm:inline">New Project</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>
          </div>

          {/* Controls Bar: My / Shared Tabs + View Switcher */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 sm:hidden">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-9 w-full rounded-full border border-white/10 bg-[#1d1d1c] pl-9 pr-4 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/25"
                />
              </div>
            </div>

            {/* My / Shared Pill Tabs */}
            <div className="inline-flex items-center gap-1 rounded-full bg-[#1d1d1c] p-1 border border-white/10 w-fit">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("my");
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "my"
                    ? "bg-[#272726] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span>My Projects</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-zinc-400">
                  {filteredOwnedProjects.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("shared");
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "shared"
                    ? "bg-[#272726] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span>Shared</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-zinc-400">
                  {filteredSharedProjects.length}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center gap-1 rounded-full bg-[#1d1d1c] p-1 border border-white/10">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`rounded-full p-1.5 transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#272726] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`rounded-full p-1.5 transition-colors cursor-pointer ${
                    viewMode === "list"
                      ? "bg-[#272726] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <List size={15} />
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Filter size={13} />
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
              {activeTab === "shared" ? (
                filteredSharedProjects.length === 0 ? (
                  <div className="flex h-60 flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#1d1d1c]">
                    <p className="text-xs text-zinc-400">
                      {searchQuery
                        ? `No shared projects matching "${searchQuery}"`
                        : "No shared projects yet"}
                    </p>
                  </div>
                ) : (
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
                )
              ) : currentProjects.length === 0 ? (
                <div className="flex h-60 flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#1d1d1c]">
                  <p className="text-xs text-zinc-400">
                    {searchQuery
                      ? `No projects matching "${searchQuery}"`
                      : "No projects yet"}
                  </p>
                </div>
              ) : (
                <div>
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
                        className="h-8 w-8 rounded-full border border-white/10 bg-[#1d1d1c] text-zinc-400 hover:bg-[#272726] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft size={15} />
                      </button>

                      <div className="flex items-center gap-1">
                        {[...Array(totalPages)].map((_, i) => (
                          <button
                            key={i + 1}
                            onClick={() => handlePageChange(i + 1)}
                            className={`w-8 h-8 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                              currentPage === i + 1
                                ? "bg-white text-zinc-950"
                                : "text-zinc-400 hover:bg-[#1d1d1c] hover:text-white"
                            }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="h-8 w-8 rounded-full border border-white/10 bg-[#1d1d1c] text-zinc-400 hover:bg-[#272726] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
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
