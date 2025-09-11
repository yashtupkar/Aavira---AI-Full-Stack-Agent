// import React, { useEffect, useState, useMemo } from "react";
// import {
//   Search,
//   Filter,
//   Plus,
//   MoreVertical,
//   Edit,
//   Trash2,
//   Mail,
//   ChevronLeft,
//   ChevronRight,
//   Zap,
//   Loader2,
//   X,
//   Check,
//   Download,
//   Upload,
//   RefreshCw,
//   Eye,
//   BarChart2,
//   Calendar,
//   List,
//   Grid,
//   ChevronDown,
//   ChevronUp,
// } from "lucide-react";
// import axios from "axios";
// import { toast } from "react-hot-toast";
// import Avatar from "boring-avatars";

// const ProjectManagement = () => {
//   const [selectedProjects, setSelectedProjects] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [allProjects, setAllProjects] = useState([]);
//   const [filteredProjects, setFilteredProjects] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [projectsPerPage, setProjectsPerPage] = useState(12);
//   const [sortConfig, setSortConfig] = useState({
//     key: "createdAt",
//     direction: "desc",
//   });
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [viewMode, setViewMode] = useState("table"); // 'table' or 'card'

//   const apiURL = import.meta.env.VITE_BASE_URL;

//   // Fetch all projects
//   // Fetch all projects
//   const fetchAllProjects = async () => {
//     setIsLoading(true);
//     try {
//       const response = await axios.get(`${apiURL}/api/fetch-all-projects`);

//       // Ensure we always have an array, even if the API response structure differs
//       let projectsData = [];

//       if (Array.isArray(response.data)) {
//         projectsData = response.data;
//       } else if (response.data && Array.isArray(response.data.data)) {
//         projectsData = response.data.data;
//       } else if (response.data && Array.isArray(response.data.projects)) {
//         projectsData = response.data.projects;
//       }

//       console.log("Fetched Projects:", projectsData);
//       setAllProjects(projectsData);
//       setFilteredProjects(projectsData);
//     } catch (error) {
//       console.error("Error fetching projects:", error);
//       toast.error("Failed to fetch projects. Please try again.");
//       setAllProjects([]);
//       setFilteredProjects([]);
//     } finally {
//       setIsLoading(false);
//     }
//   };
//   useEffect(() => {
//     fetchAllProjects();
//   }, []);

//   // Apply filters and search
//   useEffect(() => {
//     let result = allProjects;

//     // Apply search filter
//     if (searchQuery) {
//       const query = searchQuery.toLowerCase();
//       result = result.filter(
//         (project) =>
//           project.projectTitle.toLowerCase().includes(query) ||
//           project.explanation.toLowerCase().includes(query) ||
//           project.userId.name.toLowerCase().includes(query) ||
//           project.userId.email.toLowerCase().includes(query)
//       );
//     }

//     // Apply status filter (if we had status field)
//     // if (statusFilter !== "all") {
//     //   result = result.filter((project) => project.status === statusFilter);
//     // }

//     // Apply sorting
//     if (sortConfig.key) {
//       result = [...result].sort((a, b) => {
//         if (a[sortConfig.key] < b[sortConfig.key]) {
//           return sortConfig.direction === "asc" ? -1 : 1;
//         }
//         if (a[sortConfig.key] > b[sortConfig.key]) {
//           return sortConfig.direction === "asc" ? 1 : -1;
//         }
//         return 0;
//       });
//     }

//     setFilteredProjects(result);
//     setCurrentPage(1); // Reset to first page when filters change
//   }, [allProjects, searchQuery, statusFilter, sortConfig]);

//   // Sort handler
//   const handleSort = (key) => {
//     let direction = "desc";
//     if (sortConfig.key === key && sortConfig.direction === "desc") {
//       direction = "asc";
//     }
//     setSortConfig({ key, direction });
//   };

//   // Format date for display
//   const formatDate = (dateString) => {
//     if (!dateString) return "N/A";
//     const options = {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     };
//     return new Date(dateString).toLocaleDateString(undefined, options);
//   };

//   // Truncate text for display
//   const truncateText = (text, maxLength = 100) => {
//     if (!text) return "";
//     if (text.length <= maxLength) return text;
//     return text.substring(0, maxLength) + "...";
//   };

//   // Pagination logic
//   const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
//   const currentProjects = useMemo(() => {
//     const startIndex = (currentPage - 1) * projectsPerPage;
//     return filteredProjects.slice(startIndex, startIndex + projectsPerPage);
//   }, [currentPage, filteredProjects, projectsPerPage]);

//   // Select/deselect all projects
//   const toggleSelectAll = () => {
//     if (selectedProjects.length === currentProjects.length) {
//       setSelectedProjects([]);
//     } else {
//       setSelectedProjects(currentProjects.map((project) => project._id));
//     }
//   };

//   // Toggle selection for a single project
//   const toggleSelectProject = (projectId) => {
//     if (selectedProjects.includes(projectId)) {
//       setSelectedProjects(selectedProjects.filter((id) => id !== projectId));
//     } else {
//       setSelectedProjects([...selectedProjects, projectId]);
//     }
//   };

//   // Pagination controls
//   const goToPage = (page) => {
//     if (page >= 1 && page <= totalPages) {
//       setCurrentPage(page);
//     }
//   };

//   // Render pagination buttons
//   const renderPaginationButtons = () => {
//     const buttons = [];
//     const maxVisiblePages = 5;
//     let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
//     let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

//     if (endPage - startPage + 1 < maxVisiblePages) {
//       startPage = Math.max(1, endPage - maxVisiblePages + 1);
//     }

//     // Previous button
//     buttons.push(
//       <button
//         key="prev"
//         onClick={() => goToPage(currentPage - 1)}
//         disabled={currentPage === 1}
//         className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50"
//       >
//         <ChevronLeft size={16} />
//       </button>
//     );

//     // First page
//     if (startPage > 1) {
//       buttons.push(
//         <button
//           key={1}
//           onClick={() => goToPage(1)}
//           className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
//         >
//           1
//         </button>
//       );
//       if (startPage > 2) {
//         buttons.push(
//           <span key="ellipsis1" className="px-2 py-1">
//             ...
//           </span>
//         );
//       }
//     }

//     // Page numbers
//     for (let i = startPage; i <= endPage; i++) {
//       buttons.push(
//         <button
//           key={i}
//           onClick={() => goToPage(i)}
//           className={`px-3 py-1 rounded-md border ${
//             currentPage === i
//               ? "border-indigo-500 bg-indigo-500 text-white"
//               : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
//           }`}
//         >
//           {i}
//         </button>
//       );
//     }

//     // Last page
//     if (endPage < totalPages) {
//       if (endPage < totalPages - 1) {
//         buttons.push(
//           <span key="ellipsis2" className="px-2 py-1">
//             ...
//           </span>
//         );
//       }
//       buttons.push(
//         <button
//           key={totalPages}
//           onClick={() => goToPage(totalPages)}
//           className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
//         >
//           {totalPages}
//         </button>
//       );
//     }

//     // Next button
//     buttons.push(
//       <button
//         key="next"
//         onClick={() => goToPage(currentPage + 1)}
//         disabled={currentPage === totalPages}
//         className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50"
//       >
//         <ChevronRight size={16} />
//       </button>
//     );

//     return buttons;
//   };

//   return (
//     <div className="space-y-6 w-full p-4 md:p-6">
//       {/* Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <div>
//           <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
//             Project Management
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">
//             Manage and monitor all DevPlex AI projects ({allProjects.length}{" "}
//             total)
//           </p>
//         </div>
//         <div className="flex gap-3">
//           {selectedProjects.length > 0 && (
//             <button className="flex items-center justify-center px-4 sm:px-6 py-2 bg-indigo-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 shadow-md hover:shadow-indigo-500/20">
//               <List size={16} className="inline mr-2" />
//               Bulk Actions
//             </button>
//           )}
//           <button
//             onClick={fetchAllProjects}
//             className="flex items-center justify-center px-4 sm:px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
//           >
//             <RefreshCw size={16} className="inline mr-2" />
//             Refresh
//           </button>
//         </div>
//       </div>

//       {/* Filters and Controls */}
//       <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
//         <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
//           <div className="relative flex-grow">
//             <Search
//               className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
//               size={18}
//             />
//             <input
//               type="text"
//               placeholder="Search projects by title, description, or user..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//             />
//           </div>

//           <div className="flex gap-2">
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//             >
//               <option value="all">All Status</option>
//               <option value="active">Active</option>
//               <option value="inactive">Inactive</option>
//             </select>

//             <select
//               value={projectsPerPage}
//               onChange={(e) => setProjectsPerPage(Number(e.target.value))}
//               className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//             >
//               <option value="6">6 per page</option>
//               <option value="12">12 per page</option>
//               <option value="24">24 per page</option>
//               <option value="48">48 per page</option>
//             </select>

//             <div className="flex border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
//               <button
//                 onClick={() => setViewMode("table")}
//                 className={`px-3 py-2 ${
//                   viewMode === "table"
//                     ? "bg-indigo-500 text-white"
//                     : "bg-white dark:bg-gray-700 text-gray-700 dark:text-white"
//                 }`}
//               >
//                 <List size={18} />
//               </button>
//               <button
//                 onClick={() => setViewMode("card")}
//                 className={`px-3 py-2 ${
//                   viewMode === "card"
//                     ? "bg-indigo-500 text-white"
//                     : "bg-white dark:bg-gray-700 text-gray-700 dark:text-white"
//                 }`}
//               >
//                 <Grid size={18} />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Projects Count and Sorting */}
//       <div className="flex justify-between items-center">
//         <p className="text-gray-600 dark:text-gray-400">
//           Showing {filteredProjects.length} of {allProjects.length} projects
//         </p>

//         <div className="flex items-center gap-2">
//           <span className="text-sm text-gray-600 dark:text-gray-400">
//             Sort by:
//           </span>
//           <select
//             value={sortConfig.key}
//             onChange={(e) => handleSort(e.target.value)}
//             className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//           >
//             <option value="createdAt">Date Created</option>
//             <option value="projectTitle">Project Title</option>
//           </select>
//           <button
//             onClick={() => handleSort(sortConfig.key)}
//             className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
//           >
//             {sortConfig.direction === "asc" ? (
//               <ChevronUp size={16} />
//             ) : (
//               <ChevronDown size={16} />
//             )}
//           </button>
//         </div>
//       </div>

//       {/* Projects Display */}
//       {isLoading ? (
//         <div className="flex justify-center items-center h-64">
//           <Loader2 className="animate-spin h-8 w-8 text-indigo-500" />
//         </div>
//       ) : filteredProjects.length === 0 ? (
//         <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow">
//           <p className="text-gray-500 dark:text-gray-400">
//             No projects found matching your criteria.
//           </p>
//         </div>
//       ) : viewMode === "table" ? (
//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50 dark:bg-gray-700">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
//                     <input
//                       type="checkbox"
//                       checked={
//                         selectedProjects.length === currentProjects.length &&
//                         currentProjects.length > 0
//                       }
//                       onChange={toggleSelectAll}
//                       className="rounded text-indigo-600 focus:ring-indigo-500"
//                     />
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
//                     Project
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
//                     User
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
//                     Created
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
//                 {currentProjects.map((project) => (
//                   <tr
//                     key={project._id}
//                     className="hover:bg-gray-50 dark:hover:bg-gray-700"
//                   >
//                     <td className="px-4 py-3">
//                       <input
//                         type="checkbox"
//                         checked={selectedProjects.includes(project._id)}
//                         onChange={() => toggleSelectProject(project._id)}
//                         className="rounded text-indigo-600 focus:ring-indigo-500"
//                       />
//                     </td>
//                     <td className="px-4 py-3">
//                       <div className="flex items-center">
//                         <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
//                           <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
//                         </div>
//                         <div className="ml-4">
//                           <div className="text-sm font-medium text-gray-900 dark:text-white">
//                             {project.projectTitle}
//                           </div>
//                           <div className="text-sm text-gray-500 dark:text-gray-400">
//                             {truncateText(project.explanation, 60)}
//                           </div>
//                         </div>
//                       </div>
//                     </td>
//                     <td className="px-4 py-3">
//                       <div className="flex items-center">
//                         <Avatar
//                           size={30}
//                           name={project.userId?.name || "Unknown User"}
//                           variant="marble"
//                           colors={[
//                             "#92A1C6",
//                             "#146A7C",
//                             "#F0AB3D",
//                             "#C271B4",
//                             "#C20D90",
//                           ]}
//                         />
//                         <div className="ml-3">
//                           <div className="text-sm font-medium text-gray-900 dark:text-white">
//                             {project.userId?.name || "Unknown User"}
//                           </div>
//                           <div className="text-sm text-gray-500 dark:text-gray-400">
//                             {project.userId?.email || "No email"}
//                           </div>
//                         </div>
//                       </div>
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
//                       {formatDate(project.createdAt)}
//                     </td>
//                     <td className="px-4 py-3 text-sm">
//                       <div className="flex items-center space-x-2">
//                         <button className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300">
//                           <Eye size={16} />
//                         </button>
//                         <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300">
//                           <Edit size={16} />
//                         </button>
//                         <button className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
//                           <Trash2 size={16} />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           {currentProjects.map((project) => (
//             <div
//               key={project._id}
//               className="bg-white dark:bg-zinc-900 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700"
//             >
//               <div className="p-4">
//                 <div className="flex justify-between items-start">
//                   <div className="flex items-center">
//                     <input
//                       type="checkbox"
//                       checked={selectedProjects.includes(project._id)}
//                       onChange={() => toggleSelectProject(project._id)}
//                       className="rounded text-indigo-600 focus:ring-indigo-500 mr-3"
//                     />
//                     <div className="bg-indigo-100 dark:bg-indigo-900/30 rounded-lg p-2">
//                       <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
//                     </div>
//                   </div>
//                   <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
//                     <MoreVertical size={16} />
//                   </button>
//                 </div>

//                 <div className="mt-4">
//                   <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
//                     {project.projectTitle}
//                   </h3>
//                   <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
//                     {truncateText(project.explanation, 120)}
//                   </p>

//                   <div className="flex items-center mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
//                     <Avatar
//                       size={30}
//                       name={project.userId?.name || "Unknown User"}
//                       variant="marble"
//                       colors={[
//                         "#92A1C6",
//                         "#146A7C",
//                         "#F0AB3D",
//                         "#C271B4",
//                         "#C20D90",
//                       ]}
//                     />
//                     <div className="ml-3">
//                       <p className="text-sm font-medium text-gray-900 dark:text-white">
//                         {project.userId?.name || "Unknown User"}
//                       </p>
//                       <p className="text-xs text-gray-500 dark:text-gray-400">
//                         {project.userId?.email || "No email"}
//                       </p>
//                     </div>
//                   </div>

//                   <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
//                     Created: {formatDate(project.createdAt)}
//                   </div>
//                 </div>
//               </div>

//               <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 flex justify-end space-x-2">
//                 <button className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300">
//                   <Eye size={16} />
//                 </button>
//                 <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300">
//                   <Edit size={16} />
//                 </button>
//                 <button className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
//                   <Trash2 size={16} />
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Pagination */}
//       {filteredProjects.length > 0 && (
//         <div className="flex flex-col sm:flex-row items-center justify-between py-4">
//           <div className="text-sm text-gray-700 dark:text-gray-300 mb-4 sm:mb-0">
//             Showing {(currentPage - 1) * projectsPerPage + 1} to{" "}
//             {Math.min(currentPage * projectsPerPage, filteredProjects.length)}{" "}
//             of {filteredProjects.length} projects
//           </div>

//           <div className="flex space-x-1">{renderPaginationButtons()}</div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ProjectManagement;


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
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import Avatar from "boring-avatars";
import { useNavigate } from "react-router-dom";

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
        toast.success(message, {
          duration: 3000,
          style: {
            background: "#10b981",
            color: "#ffffff",
            borderRadius: "12px",
          },
        });
        break;
      case "error":
        toast.error(message, {
          duration: 4000,
          style: {
            background: "#ef4444",
            color: "#ffffff",
            borderRadius: "12px",
          },
        });
        break;
      case "loading":
        return toast.loading(message, {
          style: {
            background: "#3b82f6",
            color: "#ffffff",
            borderRadius: "12px",
          },
        });
    }
  };

  // Fetch all projects with enhanced error handling
  const fetchAllProjects = async () => {
    setIsLoading(true);
    const loadingToast = showToast("loading", "Fetching projects...");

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
      toast.dismiss(loadingToast);
      showToast(
        "success",
        `Successfully loaded ${projectsData.length} projects`
      );
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast.dismiss(loadingToast);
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
          aVal = keys.reduce((obj, key) => obj?.[key], a);
          bVal = keys.reduce((obj, key) => obj?.[key], b);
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

  // Enhanced sort handler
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

  // Enhanced text truncation
  const truncateText = (text, maxLength = 100) => {
    if (!text) return "No description";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Get relative time
  const getRelativeTime = (dateString) => {
    if (!dateString) return "Unknown";
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000)
      return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return formatDate(dateString);
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const currentProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * projectsPerPage;
    return filteredProjects.slice(startIndex, startIndex + projectsPerPage);
  }, [currentPage, filteredProjects, projectsPerPage]);

  // Enhanced project actions
  const handleViewProject = (project) => {
    setSelectedProject(project);
    setShowProjectModal(true);
  };

  const handleEditProject = (project) => {
    showToast("success", `Opening editor for ${project.projectTitle}`);
  };

  const handleDeleteProject = async (project) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${project.projectTitle}"?`
      )
    ) {
      try {
        await axios.delete(
          `${apiURL}/api/delete-project-by-session/${project.sessionId}`
        );
        showToast("success", `${project.projectTitle} deleted successfully`);
        fetchAllProjects(); // Refresh the list
      } catch (error) {
        showToast("error", "Failed to delete project");
      }
    }
  };
const handleBulkAction = async (action) => {
  if (selectedProjects.length === 0) {
    showToast("error", "Please select projects first");
    return;
  }

  console.log("Selected sessionIds:", selectedProjects);

  switch (action) {
    case "delete":
      if (
        window.confirm(`Delete ${selectedProjects.length} selected projects?`)
      ) {
        try {
          const sessionIds = selectedProjects.filter(
            (sessionId) => sessionId && typeof sessionId === "string"
          );

          console.log("Filtered sessionIds:", sessionIds);

          if (sessionIds.length === 0) {
            showToast("error", "No valid session IDs found");
            return;
          }

          const response = await fetch(`${apiURL}/api/bulk-delete-projects`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionIds }),
          });

          if (response.ok) {
            const result = await response.json();
            showToast(
              "success",
              `Deleted ${result.data.projectsDeleted} projects`
            );
            setSelectedProjects([]);
            fetchAllProjects();
          } else {
            const errorData = await response.json();
            showToast("error", `Failed: ${errorData.error}`);
          }
        } catch (error) {
          console.error("Error:", error);
          showToast("error", "Delete failed");
        }
      }
      break;

    case "archive":
      showToast("success", `${selectedProjects.length} projects archived`);
      setSelectedProjects([]);
      break;

    case "export":
      showToast("success", `Exporting ${selectedProjects.length} projects`);
      break;

    default:
      break;
  }
};

   
   const handleSeeProject = (sessionId) => {
        navigate("/workspace/" + sessionId);
    }
  // Select/deselect all projects
const toggleSelectProject = (project) => {
  if (selectedProjects.includes(project.sessionId)) {
    setSelectedProjects(
      selectedProjects.filter((id) => id !== project.sessionId)
    );
  } else {
    setSelectedProjects([...selectedProjects, project.sessionId]);
  }
};

// Select/deselect all projects - store sessionIds
const toggleSelectAll = () => {
  if (selectedProjects.length === currentProjects.length) {
    setSelectedProjects([]);
  } else {
    setSelectedProjects(currentProjects.map((project) => project.sessionId));
  }
};
  // Pagination controls
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Enhanced pagination with better UX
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
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-zinc-500 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 hover:text-zinc-700 dark:hover:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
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
          className="px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all duration-200"
        >
          1
        </button>
      );
      if (startPage > 2) {
        buttons.push(
          <span
            key="ellipsis1"
            className="px-2 py-2 text-zinc-500 dark:text-zinc-400"
          >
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
          className={`px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
            currentPage === i
              ? "text-white bg-blue-600 border border-blue-600 shadow-lg"
              : "text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-700"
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
          <span
            key="ellipsis2"
            className="px-2 py-2 text-zinc-500 dark:text-zinc-400"
          >
            ...
          </span>
        );
      }
      buttons.push(
        <button
          key={totalPages}
          onClick={() => goToPage(totalPages)}
          className="px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all duration-200"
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
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-zinc-500 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 hover:text-zinc-700 dark:hover:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
      >
        <ChevronRight size={16} />
      </button>
    );

    return buttons;
  };

  // Project Modal Component
  const ProjectModal = ({ project, isOpen, onClose }) => {
    if (!isOpen || !project) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-700">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-3">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
                    {project.projectTitle}
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Created {getRelativeTime(project.createdAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              >
                <X size={20} className="text-zinc-500" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Description
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {project.explanation || "No description available"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Created By
                </h3>
                <div className="flex items-center space-x-3">
                  <Avatar
                    size={32}
                    name={project.userId?.name || "Unknown User"}
                    variant="marble"
                    colors={[
                      "#3b82f6",
                      "#8b5cf6",
                      "#06b6d4",
                      "#10b981",
                      "#f59e0b",
                    ]}
                  />
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-white">
                      {project.userId?.name || "Unknown User"}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {project.userId?.email || "No email"}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Last Updated
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {formatDate(project.updatedAt || project.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex space-x-3 pt-4 border-t border-zinc-200 dark:border-zinc-700">
              <button
                onClick={() => handleEditProject(project)}
                className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit size={16} className="mr-2" />
                Edit Project
              </button>
              <button
                onClick={() => {
                                handleSeeProject(project.sessionId);
                  showToast("success", "navigating to project...");
                }}
                className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                <ExternalLink size={16} className="mr-2" />
                See Project
              </button>
              <button
                onClick={() => {
                  showToast("success", "Project link copied to clipboard");
                }}
                className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-sm font-medium rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                <Copy size={16} />
              </button>
              <button
                onClick={() => {
                  showToast("success", "Sharing options opened");
                }}
                className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-sm font-medium rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="space-y-6 w-full p-4 md:p-6 max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-3">
                <Layers className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-zinc-900 dark:text-white">
                  Project Management
                </h1>
                <p className="text-zinc-600 dark:text-zinc-400 mt-1">
                  Manage and monitor all DevPlex AI projects •{" "}
                  {allProjects.length} total
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {selectedProjects.length > 0 && (
              <div className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-950/50 px-4 py-2 rounded-xl border border-blue-200 dark:border-blue-800">
                <CheckCircle2
                  size={16}
                  className="text-blue-600 dark:text-blue-400"
                />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  {selectedProjects.length} selected
                </span>
                <div className="flex space-x-1 ml-2">
                  <button
                    onClick={() => handleBulkAction("export")}
                    className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded text-blue-600 dark:text-blue-400"
                    title="Export selected"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    onClick={() => handleBulkAction("archive")}
                    className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded text-blue-600 dark:text-blue-400"
                    title="Archive selected"
                  >
                    <Archive size={14} />
                  </button>
                  <button
                    onClick={() => handleBulkAction("delete")}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded text-red-600 dark:text-red-400"
                    title="Delete selected"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={fetchAllProjects}
              disabled={isLoading}
              className="inline-flex items-center px-4 py-2 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-600 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all duration-200 shadow-sm disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={`mr-2 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 shadow-md">
              <Plus size={16} className="mr-2" />
              New Project
            </button>
          </div>
        </div>

        {/* Enhanced Filters and Controls */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
          <div className="p-6">
            <div className="flex flex-col xl:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-grow max-w-md">
                <Search
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search projects, users, or descriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white placeholder-zinc-500 dark:placeholder-zinc-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Controls */}
              <div className="flex flex-wrap gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="in-progress">In Progress</option>
                  <option value="paused">Paused</option>
                </select>

                <select
                  value={projectsPerPage}
                  onChange={(e) => setProjectsPerPage(Number(e.target.value))}
                  className="px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="6">6 per page</option>
                  <option value="12">12 per page</option>
                  <option value="24">24 per page</option>
                  <option value="48">48 per page</option>
                </select>

                <div className="flex bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1 border border-zinc-200 dark:border-zinc-700">
                  <button
                    onClick={() => setViewMode("card")}
                    className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      viewMode === "card"
                        ? "bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    <Grid size={16} className="mr-1" />
                    Cards
                  </button>
                  <button
                    onClick={() => setViewMode("table")}
                    className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      viewMode === "table"
                        ? "bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    <List size={16} className="mr-1" />
                    Table
                  </button>
                </div>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`inline-flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border ${
                    showFilters
                      ? "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
                      : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700"
                  }`}
                >
                  <Filter size={16} className="mr-2" />
                  Filters
                </button>
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-700">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Sort by
                    </label>
                    <select
                      value={sortConfig.key}
                      onChange={(e) => handleSort(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="createdAt">Date Created</option>
                      <option value="updatedAt">Last Updated</option>
                      <option value="projectTitle">Project Title</option>
                      <option value="userId.name">Creator Name</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Order
                    </label>
                    <button
                      onClick={() => handleSort(sortConfig.key)}
                      className="w-full inline-flex items-center justify-center px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                    >
                      {sortConfig.direction === "asc" ? (
                        <>
                          <SortAsc size={16} className="mr-2" />
                          Ascending
                        </>
                      ) : (
                        <>
                          <SortDesc size={16} className="mr-2" />
                          Descending
                        </>
                      )}
                    </button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Quick Actions
                    </label>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setStatusFilter("all");
                          setSortConfig({
                            key: "createdAt",
                            direction: "desc",
                          });
                          showToast("success", "Filters cleared");
                        }}
                        className="flex-1 px-3 py-2 text-sm bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-600 transition-colors"
                      >
                        Clear All
                      </button>
                      <button
                        onClick={() =>
                          showToast(
                            "success",
                            "Export functionality coming soon"
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 text-sm bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                      >
                        <Download size={14} className="mr-1" />
                        Export
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Total Projects
                </p>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                  {allProjects.length}
                </p>
              </div>
              <div className="bg-blue-100 dark:bg-blue-950/50 p-3 rounded-lg">
                <FolderOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Filtered Results
                </p>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                  {filteredProjects.length}
                </p>
              </div>
              <div className="bg-green-100 dark:bg-green-950/50 p-3 rounded-lg">
                <Filter className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Selected
                </p>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                  {selectedProjects.length}
                </p>
              </div>
              <div className="bg-purple-100 dark:bg-purple-950/50 p-3 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Current Page
                </p>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">
                  {currentPage} / {totalPages}
                </p>
              </div>
              <div className="bg-orange-100 dark:bg-orange-950/50 p-3 rounded-lg">
                <BarChart2 className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Projects Display */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <Loader2 className="animate-spin h-8 w-8 text-blue-600 mb-4" />
            <p className="text-zinc-600 dark:text-zinc-400">
              Loading projects...
            </p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="bg-zinc-100 dark:bg-zinc-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-zinc-400" />
            </div>
            <h3 className="text-lg font-medium text-zinc-900 dark:text-white mb-2">
              No projects found
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 mb-4">
              {searchQuery
                ? `No projects match "${searchQuery}"`
                : "No projects found matching your criteria."}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <X size={16} className="mr-2" />
                Clear Search
              </button>
            )}
          </div>
        ) : viewMode === "card" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3  gap-6">
            {currentProjects.map((project) => (
              <div
                key={project._id}
                className="group bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 hover:shadow-lg hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(project.sessionId)}
                        onChange={() => toggleSelectProject(project)}
                        className="w-4 h-4 text-blue-600 bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-600 rounded focus:ring-blue-500 dark:focus:ring-blue-600 focus:ring-2"
                      />
                      <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-2.5">
                        <Sparkles className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="relative">
                        <button className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white line-clamp-1">
                      {project.projectTitle}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {truncateText(project.explanation, 120)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center space-x-3">
                      <Avatar
                        size={32}
                        name={project.userId?.name || "Unknown User"}
                        variant="marble"
                        colors={[
                          "#3b82f6",
                          "#8b5cf6",
                          "#06b6d4",
                          "#10b981",
                          "#f59e0b",
                        ]}
                      />
                      <div>
                        <p className="text-sm font-medium text-zinc-900 dark:text-white">
                          {project.userId?.name || "Unknown User"}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {getRelativeTime(project.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleViewProject(project)}
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleEditProject(project)}
                        className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                        title="Edit Project"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteProject(project)}
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() =>
                          showToast("success", "Project bookmarked")
                        }
                        className="p-2 text-zinc-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-950/50 rounded-lg transition-colors"
                        title="Bookmark"
                      >
                        <Bookmark size={16} />
                      </button>
                      <button
                        onClick={() =>
                          showToast("success", "Share options opened")
                        }
                        className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                        title="Share"
                      >
                        <Share2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedProjects.length === currentProjects.length &&
                          currentProjects.length > 0
                        }
                        onChange={toggleSelectAll}
                        className="w-4 h-4 text-blue-600 bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-600 rounded focus:ring-blue-500 dark:focus:ring-blue-600 focus:ring-2"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Project
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Creator
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {currentProjects.map((project) => (
                    <tr
                      key={project._id}
                      className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors duration-200"
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedProjects.includes(project._id)}
                          onChange={() => toggleSelectProject(project._id)}
                          className="w-4 h-4 text-blue-600 bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-600 rounded focus:ring-blue-500 dark:focus:ring-blue-600 focus:ring-2"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-4">
                          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-2.5">
                            <Sparkles className="h-5 w-5 text-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                              {project.projectTitle}
                            </div>
                            <div className="text-sm text-zinc-500 dark:text-zinc-400 truncate max-w-md">
                              {truncateText(project.explanation, 80)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <Avatar
                            size={32}
                            name={project.userId?.name || "Unknown User"}
                            variant="marble"
                            colors={[
                              "#3b82f6",
                              "#8b5cf6",
                              "#06b6d4",
                              "#10b981",
                              "#f59e0b",
                            ]}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                              {project.userId?.name || "Unknown User"}
                            </div>
                            <div className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                              {project.userId?.email || "No email"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-zinc-900 dark:text-white">
                          {formatDate(project.createdAt)}
                        </div>
                        <div className="text-sm text-zinc-500 dark:text-zinc-400">
                          {getRelativeTime(project.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button
                            onClick={() => handleViewProject(project)}
                            className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleEditProject(project)}
                            className="p-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg transition-colors"
                            title="Edit Project"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project)}
                            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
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
        )}

        {/* Enhanced Pagination */}
        {filteredProjects.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between py-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 px-6">
            <div className="text-sm text-zinc-700 dark:text-zinc-300 mb-4 sm:mb-0">
              Showing{" "}
              <span className="font-medium">
                {(currentPage - 1) * projectsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(
                  currentPage * projectsPerPage,
                  filteredProjects.length
                )}
              </span>{" "}
              of <span className="font-medium">{filteredProjects.length}</span>{" "}
              projects
            </div>

            <div className="flex items-center space-x-2">
              {renderPaginationButtons()}
            </div>
          </div>
        )}

        {/* Project Detail Modal */}
        <ProjectModal
          project={selectedProject}
          isOpen={showProjectModal}
          onClose={() => {
            setShowProjectModal(false);
            setSelectedProject(null);
          }}
        />
      </div>
    </div>
  );
};

export default ProjectManagement;