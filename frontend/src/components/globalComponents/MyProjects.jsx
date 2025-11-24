// import { useState, useEffect } from "react";
// import { Folder, ChevronRight, ChevronDown, MessageSquareWarning, MessageSquare } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import axios from "axios";

// import Layout from "../../layout/layout"

// export default function MyProjects() {
//       const navigate = useNavigate();
//       const { user } = useSelector((state) => state.auth);
//       const [chatHistory, setChatHistory] = useState([]);
//       const apiURL = import.meta.env.VITE_BASE_URL;
//       const [isLoading, setIsLoading] = useState(true);

//       useEffect(() => {
//         if (user?._id) {
//           const fetchAllChats = async () => {
//             try {
//               const response = await axios.get(
//                 `${apiURL}/api/chatHistory/${user._id}`
//               );
//                 setChatHistory(response.data);
//                 setIsLoading(false);
//             } catch (error) {
//               console.error("Error fetching chat history:", error);
//             }
//           };
//           fetchAllChats();
//         }
//       }, [user, apiURL]);

//       const isToday = (date) => {
//         const today = new Date();
//         const chatDate = new Date(date);
//         return (
//           today.getDate() === chatDate.getDate() &&
//           today.getMonth() === chatDate.getMonth() &&
//           today.getFullYear() === chatDate.getFullYear()
//         );
//       };

//       const todayChats = chatHistory.filter(
//         (chat) =>
//           chat.messages?.length > 0 &&
//           isToday(chat.messages[chat.messages.length - 1]?.timestamp)
//       );

//       const olderChats = chatHistory.filter(
//         (chat) =>
//           chat.messages?.length > 0 &&
//           !isToday(chat.messages[chat.messages.length - 1]?.timestamp)
//       );

//   // Sample project data

//   return (
//     <Layout>
//       <div className="w-full max-w-5xl mx-auto pt-20 p-6 bg-transparent rounded-lg shadow dark:shadow-gray-800/20">
//         <div className="space-y-3">
//           {isLoading ? (
//             <div className="flex justify-center items-center py-20">
//               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
//             </div>
//           ) : (
//             <>
//               {todayChats.length === 0 && olderChats.length === 0 ? (
//                 <div className="flex flex-col items-center justify-center min-h-[400px] p-6 text-center">
//                   {/* Icon with subtle animation */}
//                   <div className="relative mb-6">
//                     <div className="absolute inset-0 bg-blue-100 dark:bg-blue-900/20 rounded-full animate-pulse"></div>
//                     <MessageSquareWarning
//                       size={48}
//                       className="relative text-blue-500 dark:text-blue-400 mb-2 transform hover:scale-110 transition-transform duration-200"
//                     />
//                   </div>

//                   {/* Text content */}
//                   <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
//                     No Projects Generated Yet
//                   </h3>
//                   <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
//                     Start by creating your first React project. Generate
//                     beautiful, functional code with AI assistance.
//                   </p>

//                   {/* Generate Button */}
//                   <button
//                     onClick={navigate("/")} // Your generate function
//                     className="group relative inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
//                   >
//                     {/* Sparkle icon */}
//                     <svg
//                       className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform duration-200"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M13 10V3L4 14h7v7l9-11h-7z"
//                       />
//                     </svg>
//                     Generate First Project
//                     {/* Hover effect background */}
//                     <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"></span>
//                   </button>

//                   {/* Tips section */}
//                   <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
//                     <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 font-medium">
//                       💡 Pro Tip:
//                     </p>
//                     <p className="text-xs text-gray-500 dark:text-gray-500">
//                       Describe your project in detail for better results.
//                       Include features, styling preferences, and any specific
//                       requirements.
//                     </p>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {todayChats.length > 0 && (
//                     <div className="space-y-2">
//                       <h3 className="text-gray-500 dark:text-gray-400 px-2">
//                         Recent Projects
//                       </h3>
//                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                         {todayChats.reverse().map((chat) => (
//                           <div
//                             key={chat._id}
//                             className="w-full rounded-lg bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-700 shadow-md"
//                           >
//                             <button
//                               onClick={() => {
//                                 navigate(`/workspace/${chat.sessionId}`);
//                                 setIsSidebarOpen(false);
//                               }}
//                               className="w-full cursor-pointer flex items-center justify-between p-3"
//                             >
//                               <div className="flex items-center gap-3">
//                                 <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900">
//                                   <Folder
//                                     size={18}
//                                     className="text-blue-600 dark:text-blue-400"
//                                   />
//                                 </div>
//                                 <div className="flex flex-col items-start">
//                                   <span className="font-medium text-gray-800 dark:text-gray-200 text-sm truncate max-w-[160px]">
//                                     {chat.messages.find(
//                                       (msg) => msg.role === "user"
//                                     )?.content || "New Chat"}
//                                   </span>
//                                   <span className="text-xs text-gray-500 dark:text-gray-400">
//                                     Chat • {new Date().toLocaleDateString()}
//                                   </span>
//                                 </div>
//                               </div>
//                               <div className="flex items-center gap-2">
//                                 <div className="flex -space-x-2">
//                                   <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs text-gray-700 dark:text-gray-300">
//                                     U
//                                   </div>
//                                 </div>
//                                 <button
//                                   className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
//                                   onClick={(e) => {
//                                     e.stopPropagation();
//                                     /* Add your options menu logic here */
//                                   }}
//                                 >
//                                   <svg
//                                     width="16"
//                                     height="16"
//                                     viewBox="0 0 16 16"
//                                     fill="none"
//                                     xmlns="http://www.w3.org/2000/svg"
//                                   >
//                                     <path
//                                       d="M8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3Z"
//                                       fill="currentColor"
//                                     />
//                                     <path
//                                       d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z"
//                                       fill="currentColor"
//                                     />
//                                     <path
//                                       d="M8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15Z"
//                                       fill="currentColor"
//                                     />
//                                   </svg>
//                                 </button>
//                               </div>
//                             </button>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                   {olderChats.length > 0 && (
//                     <div className="space-y-2">
//                       <h3 className="text-gray-500 dark:text-gray-400 px-2">
//                         Last 30 days
//                       </h3>
//                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                         {olderChats.reverse().map((chat) => (
//                           <div
//                             key={chat._id}
//                             className="w-full rounded-lg bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-700 shadow-md"
//                           >
//                             <button
//                               onClick={() => {
//                                 navigate(`/workspace/${chat.sessionId}`);
//                                 setIsSidebarOpen(false);
//                               }}
//                               className="w-full cursor-pointer flex items-center justify-between p-3"
//                             >
//                               <div className="flex items-center gap-3">
//                                 <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900">
//                                   <Folder
//                                     size={18}
//                                     className="text-blue-600 dark:text-blue-400"
//                                   />
//                                 </div>
//                                 <div className="flex flex-col items-start">
//                                   <span className="font-medium text-gray-800 dark:text-gray-200 text-sm truncate max-w-[160px]">
//                                     {chat.messages.find(
//                                       (msg) => msg.role === "user"
//                                     )?.content || "New Chat"}
//                                   </span>
//                                   <span className="text-xs text-gray-500 dark:text-gray-400">
//                                     Chat • {new Date().toLocaleDateString()}
//                                   </span>
//                                 </div>
//                               </div>
//                               <div className="flex items-center gap-2">
//                                 <div className="flex -space-x-2">
//                                   <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs text-gray-700 dark:text-gray-300">
//                                     U
//                                   </div>
//                                 </div>
//                                 <button
//                                   className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
//                                   onClick={(e) => {
//                                     e.stopPropagation();
//                                     /* Add your options menu logic here */
//                                   }}
//                                 >
//                                   <svg
//                                     width="16"
//                                     height="16"
//                                     viewBox="0 0 16 16"
//                                     fill="none"
//                                     xmlns="http://www.w3.org/2000/svg"
//                                   >
//                                     <path
//                                       d="M8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3Z"
//                                       fill="currentColor"
//                                     />
//                                     <path
//                                       d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z"
//                                       fill="currentColor"
//                                     />
//                                     <path
//                                       d="M8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15Z"
//                                       fill="currentColor"
//                                     />
//                                   </svg>
//                                 </button>
//                               </div>
//                             </button>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </>
//           )}
//         </div>
//       </div>
//     </Layout>
//   );
// }

import { useEffect, useMemo, useRef } from "react";
import { MessageSquareWarning, FolderOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Footer from "./Footer";

import Layout from "../../layout/layout";
import { userData } from "../../context/UserDetailContext";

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

export default function MyProjects() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { userDetails, refetchUser } = userData();
  const hasRequestedRef = useRef(false);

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

  // Skeleton component
  const Skeleton = ({ className }) => (
    <div
      className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded ${className}`}
    />
  );

  return (
    <Layout>
      <div className="min-h-screen pt-20 bg-white dark:bg-black dark:text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          {/* Header */}
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                My Projects
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
                Manage and access all your generated React projects
              </p>
            </div>
          </div>

          <hr className="border-gray-300 dark:border-gray-700 mb-6" />

          {isLoading ? (
            <div className="space-y-6">
              {/* Recent Projects Skeleton */}
              <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
                <div className="space-y-4">
                  <Skeleton className="h-6 w-40" />
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, index) => (
                      <div
                        key={index}
                        className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Skeleton className="w-10 h-10 rounded-lg" />
                            <div className="flex flex-col gap-2">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-20" />
                            </div>
                          </div>
                          <Skeleton className="w-6 h-6 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Older Projects Skeleton */}
              <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
                <div className="space-y-4">
                  <Skeleton className="h-6 w-36" />
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, index) => (
                      <div
                        key={index}
                        className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Skeleton className="w-10 h-10 rounded-lg" />
                            <div className="flex flex-col gap-2">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-20" />
                            </div>
                          </div>
                          <Skeleton className="w-6 h-6 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {todayProjects.length === 0 && olderProjects.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
                  <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    {/* Icon with subtle animation */}
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-blue-100 dark:bg-blue-900/20 rounded-full animate-pulse"></div>
                      <MessageSquareWarning
                        size={48}
                        className="relative text-blue-500 dark:text-blue-400 mb-2 transform hover:scale-110 transition-transform duration-200"
                      />
                    </div>

                    {/* Text content */}
                    <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                      No Projects Generated Yet
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-8 max-w-md">
                      Start by creating your first React project. Generate
                      beautiful, functional code with AI assistance.
                    </p>

                    {/* Generate Button */}
                    <button
                      onClick={() => navigate("/")}
                      className="group relative inline-flex items-center justify-center px-6 py-3 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 font-medium rounded-lg transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
                    >
                      {/* Sparkle icon */}
                      <svg
                        className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform duration-200"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      Generate First Project
                      {/* Hover effect background */}
                      <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"></span>
                    </button>

                    {/* Tips section */}
                    <div className="mt-8 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700">
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2 font-medium">
                        💡 Pro Tip:
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Describe your project in detail for better results.
                        Include features, styling preferences, and any specific
                        requirements.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {todayProjects.length > 0 && (
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                          Recent Projects
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {todayProjects.map((project) => (
                            <div
                              key={project._id || project.sessionId}
                              className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md"
                            >
                              <button
                                onClick={() =>
                                  navigate(`/workspace/${project.sessionId}`)
                                }
                                className="w-full cursor-pointer flex items-center justify-between p-4"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                    <FolderOpen
                                      size={20}
                                      className="text-blue-600 dark:text-blue-400"
                                    />
                                  </div>
                                  <div className="flex flex-col items-start">
                                    <span className="font-medium text-zinc-900 dark:text-white text-sm truncate max-w-[140px]">
                                      {project.projectTitle || "Untitled Project"}
                                    </span>
                                    <span className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                                      Today
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      /* Add your options menu logic here */
                                    }}
                                  >
                                    <svg
                                      width="16"
                                      height="16"
                                      viewBox="0 0 16 16"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        d="M8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3Z"
                                        fill="currentColor"
                                      />
                                      <path
                                        d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z"
                                        fill="currentColor"
                                      />
                                      <path
                                        d="M8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15Z"
                                        fill="currentColor"
                                      />
                                    </svg>
                                  </button>
                                </div>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {olderProjects.length > 0 && (
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                          Older Projects
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {olderProjects.map((project) => {
                            const formattedDate = new Date(
                              project.createdAt || 0
                            ).toLocaleDateString();

                            return (
                              <div
                                key={project._id || project.sessionId}
                                className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md"
                              >
                                <button
                                  onClick={() =>
                                    navigate(`/workspace/${project.sessionId}`)
                                  }
                                  className="w-full cursor-pointer flex items-center justify-between p-4"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                      <FolderOpen
                                        size={20}
                                        className="text-blue-600 dark:text-blue-400"
                                      />
                                    </div>
                                    <div className="flex flex-col items-start">
                                      <span className="font-medium text-zinc-900 dark:text-white text-sm truncate max-w-[180px]">
                                        {project.projectTitle || "Untitled Project"}
                                      </span>
                                      <span className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                                        {formattedDate}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        /* Add your options menu logic here */
                                      }}
                                    >
                                      <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          d="M8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3Z"
                                          fill="currentColor"
                                        />
                                        <path
                                          d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z"
                                          fill="currentColor"
                                        />
                                        <path
                                          d="M8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15Z"
                                          fill="currentColor"
                                        />
                                      </svg>
                                    </button>
                                  </div>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        <Footer />
      </div>
    </Layout>
  );
}
