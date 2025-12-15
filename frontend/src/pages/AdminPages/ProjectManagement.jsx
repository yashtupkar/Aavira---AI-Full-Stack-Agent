import React, { useEffect, useState, useMemo } from "react";
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Mail,
  ChevronLeft,
  ChevronRight,
  Zap,
  Loader2,
  X,
  Check,
  Download,
  Upload,
  RefreshCw,
  Eye,
  BarChart2,
  Calendar,
  List,
  Grid,
  ChevronDown,
  ChevronUp,
  Archive,
  Star,
  Users,
  Clock,
  TrendingUp,
  Settings,
  ExternalLink,
  Copy,
  Share2,
  BookOpen,
  Activity,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Bookmark,
  Tag,
  SortAsc,
  SortDesc,
  Layers,
  FolderOpen,
  Globe,
  Lock,
  Unlock,
  FileText,
  Sparkles,
  LayoutGrid
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import Avatar from "boring-avatars";
import { useNavigate } from "react-router-dom";
import CustomAvatar from "../../components/globalComponents/CustomAvatar";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";

const ProjectManagement = () => {
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [allProjects, setAllProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [projectsPerPage, setProjectsPerPage] = useState(12);
  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("card");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);

    const apiURL = import.meta.env.VITE_BASE_URL;
     const navigate = useNavigate();

  // Enhanced toast notifications
  const showToast = (type, message) => {
    switch (type) {
      case "success":
        toast.success(message);
        break;
      case "error":
        toast.error(message);
        break;
      case "loading":
        return toast.loading(message);
    }
  };

  // Fetch all projects with enhanced error handling
  const fetchAllProjects = async () => {
    setIsLoading(true);
    // const loadingToast = showToast("loading", "Fetching projects...");

    try {
      const response = await axios.get(`${apiURL}/api/fetch-all-projects`);

      // Ensure we always have an array, even if the API response structure differs
      let projectsData = [];

      if (Array.isArray(response.data)) {
        projectsData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        projectsData = response.data.data;
      } else if (response.data && Array.isArray(response.data.projects)) {
        projectsData = response.data.projects;
      }

      console.log("Fetched Projects:", projectsData);
      setAllProjects(projectsData);
      setFilteredProjects(projectsData);
      // toast.dismiss(loadingToast);
      // showToast(
      //   "success",
      //   `Successfully loaded ${projectsData.length} projects`
      // );
    } catch (error) {
      console.error("Error fetching projects:", error);
      // toast.dismiss(loadingToast);
      showToast("error", "Failed to fetch projects. Please try again.");
      setAllProjects([]);
      setFilteredProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllProjects();
  }, []);



  // Apply filters and search with enhanced logic
  useEffect(() => {
    let result = allProjects;

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (project) =>
          project.projectTitle?.toLowerCase().includes(query) ||
          project.explanation?.toLowerCase().includes(query) ||
          project.userId?.name?.toLowerCase().includes(query) ||
          project.userId?.email?.toLowerCase().includes(query)
      );
    }

    // Apply status filter if status field exists
    if (statusFilter !== "all" && result.length > 0 && result[0].status) {
      result = result.filter((project) => project.status === statusFilter);
    }

    // Apply sorting
    if (sortConfig.key) {
      result = [...result].sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];

        // Handle nested properties like userId.name
        if (sortConfig.key.includes(".")) {
           const keys = sortConfig.key.split(".");
           aVal = keys.reduce((obj, key) => (obj && obj[key] !== undefined) ? obj[key] : null, a);
           bVal = keys.reduce((obj, key) => (obj && obj[key] !== undefined) ? obj[key] : null, b);
        }

        if (aVal < bVal) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aVal > bVal) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredProjects(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [allProjects, searchQuery, statusFilter, sortConfig]);

  // Sort handler
  const handleSort = (key) => {
    let direction = "desc";
    if (sortConfig.key === key && sortConfig.direction === "desc") {
      direction = "asc";
    }
    setSortConfig({ key, direction });
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Truncate text for display
  const truncateText = (text, maxLength = 100) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const currentProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * projectsPerPage;
    return filteredProjects.slice(startIndex, startIndex + projectsPerPage);
  }, [currentPage, filteredProjects, projectsPerPage]);

  // Select/deselect all projects
  const toggleSelectAll = () => {
    if (selectedProjects.length === currentProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(currentProjects.map((project) => project._id));
    }
  };

  // Toggle selection for a single project
  const toggleSelectProject = (projectId) => {
    if (selectedProjects.includes(projectId)) {
      setSelectedProjects(selectedProjects.filter((id) => id !== projectId));
    } else {
      setSelectedProjects([...selectedProjects, projectId]);
    }
  };

  // Pagination controls
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Render pagination buttons
  const renderPaginationButtons = () => {
    const buttons = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Previous button
    buttons.push(
      <button
        key="prev"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-600 dark:text-gray-400 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors"
      >
        <ChevronLeft size={16} />
      </button>
    );

    // First page
    if (startPage > 1) {
      buttons.push(
        <button
          key={1}
          onClick={() => goToPage(1)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors text-sm"
        >
          1
        </button>
      );
      if (startPage > 2) {
        buttons.push(
          <span key="ellipsis1" className="px-2 py-1 text-gray-400">
            ...
          </span>
        );
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => goToPage(i)}
          className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
            currentPage === i
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-700"
          }`}
        >
          {i}
        </button>
      );
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        buttons.push(
          <span key="ellipsis2" className="px-2 py-1 text-gray-400">
            ...
          </span>
        );
      }
      buttons.push(
        <button
          key={totalPages}
          onClick={() => goToPage(totalPages)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors text-sm"
        >
          {totalPages}
        </button>
      );
    }

    // Next button
    buttons.push(
      <button
        key="next"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-600 dark:text-gray-400 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    );

    return buttons;
  };

  const handleViewProject = (project) => {
    setSelectedProject(project);
    setShowProjectModal(true);
  };

  return (
    <AdminPageLayout
      title="Project Management"
      subtitle={`Manage and monitor all DevPlex AI projects (${allProjects.length} total)`}
      actions={
        <div className="flex gap-3">
          {selectedProjects.length > 0 && (
            <button className="flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium">
              <List size={18} className="mr-2" />
              Bulk Actions ({selectedProjects.length})
            </button>
          )}
          <button
            onClick={fetchAllProjects}
            className="flex items-center justify-center px-4 py-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors shadow-sm text-sm font-medium"
          >
            <RefreshCw
              size={18}
              className={`mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      }
    >
      {/* Stats Cards */}
      <div className="flex items-center flex-wrap gap-4 mb-6">
        <StatCard
          title="Total Projects"
          value={allProjects.length}
          icon={<FolderOpen size={24} />}
          iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
        />
        <StatCard
          title="Active Projects"
          value={allProjects.filter((p) => p.status === "active").length}
          icon={<Activity size={24} />}
          iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
        />
        <StatCard
          title="Archived Projects"
          value={allProjects.filter((p) => p.status === "archived").length}
          icon={<Archive size={24} />}
          iconClassName="text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10 dark:text-yellow-400"
        />
        <StatCard
          title="New This Month"
          value={
            allProjects.filter(
              (p) => new Date(p.createdAt) > new Date(new Date().setDate(1))
            ).length
          }
          icon={<TrendingUp size={24} />}
          iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
        />
      </div>

      {/* Filters and Controls */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-6 mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-grow w-full md:w-auto">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search projects by title, description, or user..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={projectsPerPage}
              onChange={(e) => setProjectsPerPage(Number(e.target.value))}
              className="px-4 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            >
              <option value="6">6 per page</option>
              <option value="12">12 per page</option>
              <option value="24">24 per page</option>
              <option value="48">48 per page</option>
            </select>

            <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1 border border-gray-200 dark:border-zinc-700">
              <button
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === "table"
                    ? "bg-white dark:bg-zinc-700 shadow-sm text-indigo-600 dark:text-indigo-400"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode("card")}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === "card"
                    ? "bg-white dark:bg-zinc-700 shadow-sm text-indigo-600 dark:text-indigo-400"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <LayoutGrid size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Count and Sorting */}
      <div className="flex justify-between items-center mb-4 px-1">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredProjects.length} projects
        </p>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Sort by:
          </span>
          <select
            value={sortConfig.key}
            onChange={(e) => handleSort(e.target.value)}
            className="px-3 py-1 text-sm border border-gray-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="createdAt">Date Created</option>
            <option value="projectTitle">Project Title</option>
            <option value="userId.name">User Name</option>
          </select>
          <button
            onClick={() => handleSort(sortConfig.key)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            {sortConfig.direction === "asc" ? (
              <SortAsc size={16} />
            ) : (
              <SortDesc size={16} />
            )}
          </button>
        </div>
      </div>

      {/* Projects Display */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin h-8 w-8 text-indigo-600 dark:text-indigo-400" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm">
          <FolderOpen className="mx-auto h-12 w-12 text-gray-300 dark:text-zinc-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            No projects found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-zinc-800/50 border-b border-gray-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-10">
                    <input
                      type="checkbox"
                      checked={
                        selectedProjects.length === currentProjects.length &&
                        currentProjects.length > 0
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                {currentProjects.map((project) => (
                  <tr
                    key={project._id}
                    className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(project._id)}
                        onChange={() => toggleSelectProject(project._id)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20">
                          <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div className="ml-4">
                          <div
                            className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors cursor-pointer"
                            onClick={() => handleViewProject(project)}
                          >
                            {project.projectTitle}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                            {truncateText(project.explanation, 60)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <CustomAvatar user={project.userId} size="xs" />
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {project.userId?.name || "Unknown User"}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {project.userId?.email || "No email"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} />
                        {formatDate(project.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleViewProject(project)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {currentProjects.map((project) => (
            <div
              key={project._id}
              className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden hover:shadow-md transition-all group hover:border-indigo-200 dark:hover:border-indigo-900"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <div className="bg-indigo-50 dark:bg-indigo-500/10 rounded-xl p-2.5 border border-indigo-100 dark:border-indigo-500/20">
                      <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedProjects.includes(project._id)}
                      onChange={() => toggleSelectProject(project._id)}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <h3
                    className="text-base font-semibold text-gray-900 dark:text-white mb-1 truncate cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    onClick={() => handleViewProject(project)}
                  >
                    {project.projectTitle}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 h-10">
                    {project.explanation || "No description provided."}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <CustomAvatar user={project.userId} size="xs" />
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate max-w-[80px]">
                      {project.userId?.name || "Unknown"}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Clock size={12} />
                    {formatDate(project.createdAt)}
                  </span>
                </div>
              </div>

              <div className="px-4 py-3 bg-gray-50 dark:bg-zinc-800/50 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleViewProject(project)}
                  className="p-1.5 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-colors shadow-sm"
                  title="View Details"
                >
                  <Eye size={14} />
                </button>
                <button
                  className="p-1.5 text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-colors shadow-sm"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredProjects.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between py-6 gap-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing {(currentPage - 1) * projectsPerPage + 1} to{" "}
            {Math.min(currentPage * projectsPerPage, filteredProjects.length)}{" "}
            of {filteredProjects.length} projects
          </div>

          <div className="flex space-x-1">{renderPaginationButtons()}</div>
        </div>
      )}

      {/* Project Details Modal */}
      {showProjectModal && selectedProject && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl w-full max-w-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center bg-gray-50 dark:bg-zinc-800/50">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Zap
                  className="text-indigo-600 dark:text-indigo-400"
                  size={20}
                />
                Project Details
              </h2>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-xl">
                  <Zap className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                    {selectedProject.projectTitle}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      Created {formatDate(selectedProject.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={14} />
                      {selectedProject.userId?.name || "Unknown User"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                    <FileText size={16} className="text-gray-400" />
                    Description
                  </h4>
                  <div className="bg-gray-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-gray-100 dark:border-zinc-800 text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                    {selectedProject.explanation || "No description provided."}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-zinc-800 p-4 rounded-xl border border-gray-200 dark:border-zinc-700">
                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      User Information
                    </h4>
                    <div className="flex items-center gap-3">
                      <CustomAvatar
                        user={selectedProject.userId || "Unknown"}
                        size="small"
                      />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {selectedProject.userId?.name || "Unknown User"}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {selectedProject.userId?.email || "No email"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-800 p-4 rounded-xl border border-gray-200 dark:border-zinc-700">
                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      Project Stats
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          Status
                        </span>
                        <span className="font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 px-2 py-0.5 rounded text-xs">
                          Active
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          Last Updated
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatDate(
                            selectedProject.updatedAt ||
                              selectedProject.createdAt
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <button
                onClick={() => setShowProjectModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-lg transition-colors text-sm font-medium"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium flex items-center gap-2">
                <ExternalLink size={16} />
                Open Project
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default ProjectManagement;