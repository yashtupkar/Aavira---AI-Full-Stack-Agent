// import React, { useState, useEffect } from "react";
// import { useParams } from "react-router-dom";
// import axios from "axios";

// const TasksDetail = () => {
//   const { id } = useParams();
//   const apiURL = import.meta.env.VITE_BASE_URL;

//   const [taskDetails, setTaskDetails] = useState(null);
//   const [newComment, setNewComment] = useState("");
//   const [comments, setComments] = useState([]);
//   const [editingProgress, setEditingProgress] = useState(false);
//   const [tempProgress, setTempProgress] = useState(0);
//   const [editingStatus, setEditingStatus] = useState(false);
//   const [editingPriority, setEditingPriority] = useState(false);
//   const [editingDueDate, setEditingDueDate] = useState(false);
//   const [attachments, setAttachments] = useState([]);
//   const [newAttachment, setNewAttachment] = useState(null);
//   const [previewAttachment, setPreviewAttachment] = useState(null);

//   // Mock activity data - replace with actual API calls
//   const [activities, setActivities] = useState([
//     {
//       id: 1,
//       type: "creation",
//       user: {
//         name: "Bhumika Akotkar",
//         avatar:
//           "https://res.cloudinary.com/dnhw0bvc5/image/upload/v1750186398/devplex-uploads/1750186394389-bhuma%20pic.jpg",
//       },
//       message: "created this task",
//       time: "2025-06-29T07:30:24.609Z",
//     },
//     {
//       id: 2,
//       type: "assignment",
//       user: {
//         name: "Bhumika Akotkar",
//         avatar:
//           "https://res.cloudinary.com/dnhw0bvc5/image/upload/v1750186398/devplex-uploads/1750186394389-bhuma%20pic.jpg",
//       },
//       message: "assigned 3 team members",
//       time: "2025-06-29T07:35:24.609Z",
//     },
//   ]);

//   const fetchTaskDetails = async () => {
//     try {
//       const response = await axios.get(`${apiURL}/api/task/fetch-task/${id}`);
//       setTaskDetails(response.data);
//       setTempProgress(response.data.progress);

//       // Mock data - replace with actual API calls
//       setComments([
//         {
//           id: 1,
//           user: {
//             name: "Bhumika Akotkar",
//             avatar:
//               "https://res.cloudinary.com/dnhw0bvc5/image/upload/v1750186398/devplex-uploads/1750186394389-bhuma%20pic.jpg",
//           },
//           text: "I've started working on the code generator fixes. Will update by EOD.",
//           time: "2025-06-29T10:30:00.000Z",
//         },
//       ]);

//       setAttachments([
//         {
//           id: 1,
//           name: "Design_Specs.pdf",
//           type: "pdf",
//           size: "2.4 MB",
//           url: "#",
//           uploadedBy: "Bhumika Akotkar",
//           time: "2025-06-29T09:15:00.000Z",
//         },
//       ]);
//     } catch (error) {
//       console.error("Error fetching task details:", error);
//     }
//   };

//   useEffect(() => {
//     fetchTaskDetails();
//   }, [id]);

//   const handleAddComment = () => {
//     if (newComment.trim()) {
//       const comment = {
//         id: comments.length + 1,
//         user: {
//           name: "You",
//           avatar: "https://ui-avatars.com/api/?name=You&background=random",
//         },
//         text: newComment,
//         time: new Date().toISOString(),
//       };
//       setComments([...comments, comment]);

//       // Add to activity log
//       setActivities([
//         ...activities,
//         {
//           id: activities.length + 1,
//           type: "comment",
//           user: comment.user,
//           message: "added a comment",
//           time: comment.time,
//         },
//       ]);

//       setNewComment("");
//     }
//   };

//   const handleProgressUpdate = async () => {
//     try {
//       await axios.put(`${apiURL}/api/task/update-progress/${id}`, {
//         progress: tempProgress,
//       });
//       setTaskDetails({ ...taskDetails, progress: tempProgress });
//       setEditingProgress(false);

//       // Add to activity log
//       setActivities([
//         ...activities,
//         {
//           id: activities.length + 1,
//           type: "progress",
//           user: {
//             name: "You",
//             avatar: "https://ui-avatars.com/api/?name=You&background=random",
//           },
//           message: `updated progress to ${tempProgress}%`,
//           time: new Date().toISOString(),
//         },
//       ]);
//     } catch (error) {
//       console.error("Error updating progress:", error);
//     }
//   };

//   const handleStatusUpdate = async (newStatus) => {
//     try {
//       await axios.put(`${apiURL}/api/task/update-status/${id}`, {
//         status: newStatus,
//       });
//       setTaskDetails({ ...taskDetails, status: newStatus });
//       setEditingStatus(false);

//       // Add to activity log
//       setActivities([
//         ...activities,
//         {
//           id: activities.length + 1,
//           type: "status",
//           user: {
//             name: "You",
//             avatar: "https://ui-avatars.com/api/?name=You&background=random",
//           },
//           message: `changed status to ${newStatus}`,
//           time: new Date().toISOString(),
//         },
//       ]);
//     } catch (error) {
//       console.error("Error updating status:", error);
//     }
//   };

//   const handlePriorityUpdate = async (newPriority) => {
//     try {
//       await axios.put(`${apiURL}/api/task/update-priority/${id}`, {
//         priority: newPriority,
//       });
//       setTaskDetails({ ...taskDetails, priority: newPriority });
//       setEditingPriority(false);

//       // Add to activity log
//       setActivities([
//         ...activities,
//         {
//           id: activities.length + 1,
//           type: "priority",
//           user: {
//             name: "You",
//             avatar: "https://ui-avatars.com/api/?name=You&background=random",
//           },
//           message: `changed priority to ${newPriority}`,
//           time: new Date().toISOString(),
//         },
//       ]);
//     } catch (error) {
//       console.error("Error updating priority:", error);
//     }
//   };

//   const handleDueDateUpdate = async (e) => {
//     e.preventDefault();
//     const newDueDate = e.target.dueDate.value;
//     try {
//       await axios.put(`${apiURL}/api/task/update-due-date/${id}`, {
//         dueDate: newDueDate,
//       });
//       setTaskDetails({ ...taskDetails, dueDate: newDueDate });
//       setEditingDueDate(false);

//       // Add to activity log
//       setActivities([
//         ...activities,
//         {
//           id: activities.length + 1,
//           type: "due_date",
//           user: {
//             name: "You",
//             avatar: "https://ui-avatars.com/api/?name=You&background=random",
//           },
//           message: `updated due date to ${formatDate(newDueDate)}`,
//           time: new Date().toISOString(),
//         },
//       ]);
//     } catch (error) {
//       console.error("Error updating due date:", error);
//     }
//   };

//   const handleFileUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     // In a real app, you would upload to your server here
//     const newAttachment = {
//       id: attachments.length + 1,
//       name: file.name,
//       type: file.type.split("/")[1] || "file",
//       size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
//       url: URL.createObjectURL(file),
//       uploadedBy: "You",
//       time: new Date().toISOString(),
//     };

//     setAttachments([...attachments, newAttachment]);
//     setNewAttachment(null);

//     // Add to activity log
//     setActivities([
//       ...activities,
//       {
//         id: activities.length + 1,
//         type: "attachment",
//         user: {
//           name: "You",
//           avatar: "https://ui-avatars.com/api/?name=You&background=random",
//         },
//         message: `uploaded ${file.name}`,
//         time: new Date().toISOString(),
//       },
//     ]);
//   };

//   const formatDate = (dateString) => {
//     const options = {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     };
//     return new Date(dateString).toLocaleDateString(undefined, options);
//   };

//   const renderDescriptionWithLinks = (text) => {
//     if (!text) return null;

//     const urlRegex = /(https?:\/\/[^\s]+)/g;
//     return text.split(urlRegex).map((part, i) => {
//       if (part.match(urlRegex)) {
//         return (
//           <a
//             key={i}
//             href={part}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="text-blue-600 dark:text-blue-400 hover:underline"
//           >
//             {part}
//           </a>
//         );
//       }
//       return part;
//     });
//   };

//   const getFileIcon = (type) => {
//     switch (type) {
//       case "pdf":
//         return (
//           <svg
//             className="w-8 h-8 text-red-500"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
//             ></path>
//           </svg>
//         );
//       case "png":
//       case "jpg":
//       case "jpeg":
//       case "gif":
//         return (
//           <svg
//             className="w-8 h-8 text-blue-500"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
//             ></path>
//           </svg>
//         );
//       case "doc":
//       case "docx":
//         return (
//           <svg
//             className="w-8 h-8 text-blue-600"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
//             ></path>
//           </svg>
//         );
//       default:
//         return (
//           <svg
//             className="w-8 h-8 text-gray-500"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
//             ></path>
//           </svg>
//         );
//     }
//   };

//   if (!taskDetails) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
//           <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200">
//             Loading Task Details
//           </h3>
//           <p className="text-gray-500 dark:text-gray-400 mt-1">
//             Please wait while we fetch the information
//           </p>
//         </div>
//       </div>
//     );
//   }

//   const isOverdue = new Date(taskDetails.dueDate) < new Date();

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Task Header */}
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
//           <div>
//             <div className="flex items-center space-x-3 mb-2">
//               <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
//                 {taskDetails.title}
//               </h1>
//               <span
//                 className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                   taskDetails.priority === "critical"
//                     ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
//                     : taskDetails.priority === "high"
//                     ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
//                     : taskDetails.priority === "medium"
//                     ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
//                     : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
//                 }`}
//               >
//                 {taskDetails.priority}
//               </span>
//             </div>
//             <p className="text-gray-600 dark:text-gray-400">
//               Created by {taskDetails.createdBy.name} •{" "}
//               {formatDate(taskDetails.createdAt)}
//             </p>
//           </div>
//           <div className="mt-4 md:mt-0">
//             <span
//               className={`px-4 py-2 rounded-lg text-sm font-semibold ${
//                 taskDetails.status === "completed"
//                   ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
//                   : taskDetails.status === "in-progress"
//                   ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
//                   : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
//               }`}
//             >
//               {taskDetails.status}
//             </span>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Left Column */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Description Card */}
//             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
//               <div className="p-6">
//                 <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
//                   <svg
//                     className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
//                     ></path>
//                   </svg>
//                   Description
//                 </h2>
//                 <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg border border-gray-200 dark:border-gray-600 overflow-auto max-h-96">
//                   {renderDescriptionWithLinks(taskDetails.description)}
//                 </div>
//               </div>
//             </div>

//             {/* Comments Section */}
//             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
//               <div className="p-6">
//                 <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
//                   <svg
//                     className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
//                     ></path>
//                   </svg>
//                   Discussion ({comments.length})
//                 </h2>

//                 <div className="space-y-6 mb-6">
//                   {comments.map((comment) => (
//                     <div key={comment.id} className="flex">
//                       <div className="flex-shrink-0 mr-4">
//                         <img
//                           className="h-10 w-10 rounded-full object-cover"
//                           src={comment.user.avatar}
//                           alt={comment.user.name}
//                         />
//                       </div>
//                       <div className="flex-1">
//                         <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
//                           <div className="flex items-center justify-between">
//                             <h4 className="text-sm font-medium text-gray-900 dark:text-white">
//                               {comment.user.name}
//                             </h4>
//                             <span className="text-xs text-gray-500 dark:text-gray-400">
//                               {formatDate(comment.time)}
//                             </span>
//                           </div>
//                           <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
//                             {renderDescriptionWithLinks(comment.text)}
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="mt-6">
//                   <div className="flex items-start space-x-4">
//                     <div className="flex-shrink-0">
//                       <img
//                         className="h-10 w-10 rounded-full object-cover"
//                         src="https://ui-avatars.com/api/?name=You&background=random"
//                         alt="Your avatar"
//                       />
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <div className="border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
//                         <label htmlFor="comment" className="sr-only">
//                           Add your comment
//                         </label>
//                         <textarea
//                           rows={3}
//                           name="comment"
//                           id="comment"
//                           className="block w-full py-3 px-4 resize-none border-0 focus:ring-0 sm:text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500"
//                           placeholder="Add your comment..."
//                           value={newComment}
//                           onChange={(e) => setNewComment(e.target.value)}
//                         />
//                         <div className="py-2 px-4 bg-gray-50 dark:bg-gray-700 flex justify-end">
//                           <button
//                             type="button"
//                             onClick={handleAddComment}
//                             className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                           >
//                             Post Comment
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Right Column */}
//           <div className="space-y-6">
//             {/* Task Meta Card */}
//             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
//               <div className="p-6">
//                 <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
//                   <svg
//                     className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                     ></path>
//                   </svg>
//                   Task Details
//                 </h2>

//                 <div className="space-y-4">
//                   {/* Status */}
//                   <div>
//                     <div className="flex justify-between items-center">
//                       <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
//                         Status
//                       </h3>
//                       <button
//                         onClick={() => setEditingStatus(!editingStatus)}
//                         className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
//                       >
//                         {editingStatus ? "Cancel" : "Edit"}
//                       </button>
//                     </div>
//                     {editingStatus ? (
//                       <div className="mt-2 flex space-x-2">
//                         {["pending", "in-progress", "completed"].map(
//                           (status) => (
//                             <button
//                               key={status}
//                               onClick={() => handleStatusUpdate(status)}
//                               className={`px-3 py-1 rounded-md text-xs font-medium ${
//                                 status === "completed"
//                                   ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800"
//                                   : status === "in-progress"
//                                   ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800"
//                                   : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800"
//                               }`}
//                             >
//                               {status}
//                             </button>
//                           )
//                         )}
//                       </div>
//                     ) : (
//                       <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white capitalize">
//                         {taskDetails.status}
//                       </p>
//                     )}
//                   </div>

//                   {/* Priority */}
//                   <div>
//                     <div className="flex justify-between items-center">
//                       <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
//                         Priority
//                       </h3>
//                       <button
//                         onClick={() => setEditingPriority(!editingPriority)}
//                         className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
//                       >
//                         {editingPriority ? "Cancel" : "Edit"}
//                       </button>
//                     </div>
//                     {editingPriority ? (
//                       <div className="mt-2 flex space-x-2">
//                         {["low", "medium", "high", "critical"].map(
//                           (priority) => (
//                             <button
//                               key={priority}
//                               onClick={() => handlePriorityUpdate(priority)}
//                               className={`px-3 py-1 rounded-md text-xs font-medium ${
//                                 priority === "critical"
//                                   ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800"
//                                   : priority === "high"
//                                   ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 hover:bg-orange-200 dark:hover:bg-orange-800"
//                                   : priority === "medium"
//                                   ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800"
//                                   : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800"
//                               }`}
//                             >
//                               {priority}
//                             </button>
//                           )
//                         )}
//                       </div>
//                     ) : (
//                       <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white capitalize">
//                         {taskDetails.priority}
//                       </p>
//                     )}
//                   </div>

//                   {/* Due Date */}
//                   <div>
//                     <div className="flex justify-between items-center">
//                       <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
//                         Due Date
//                       </h3>
//                       <button
//                         onClick={() => setEditingDueDate(!editingDueDate)}
//                         className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
//                       >
//                         {editingDueDate ? "Cancel" : "Edit"}
//                       </button>
//                     </div>
//                     {editingDueDate ? (
//                       <form
//                         onSubmit={handleDueDateUpdate}
//                         className="mt-2 flex"
//                       >
//                         <input
//                           type="datetime-local"
//                           name="dueDate"
//                           defaultValue={new Date(taskDetails.dueDate)
//                             .toISOString()
//                             .slice(0, 16)}
//                           className="flex-1 min-w-0 block w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
//                         />
//                         <button
//                           type="submit"
//                           className="ml-2 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                         >
//                           Save
//                         </button>
//                       </form>
//                     ) : (
//                       <p
//                         className={`mt-1 text-sm font-medium ${
//                           isOverdue
//                             ? "text-red-600 dark:text-red-400"
//                             : "text-gray-900 dark:text-white"
//                         }`}
//                       >
//                         {formatDate(taskDetails.dueDate)}
//                         {isOverdue && (
//                           <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
//                             Overdue
//                           </span>
//                         )}
//                       </p>
//                     )}
//                   </div>

//                   {/* Progress */}
//                   <div>
//                     <div className="flex justify-between items-center">
//                       <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
//                         Progress
//                       </h3>
//                       <button
//                         onClick={() => setEditingProgress(!editingProgress)}
//                         className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
//                       >
//                         {editingProgress ? "Cancel" : "Edit"}
//                       </button>
//                     </div>
//                     {editingProgress ? (
//                       <div className="mt-2">
//                         <input
//                           type="range"
//                           min="0"
//                           max="100"
//                           value={tempProgress}
//                           onChange={(e) =>
//                             setTempProgress(parseInt(e.target.value))
//                           }
//                           className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
//                         />
//                         <div className="flex justify-between mt-2">
//                           <span className="text-sm text-gray-500 dark:text-gray-400">
//                             0%
//                           </span>
//                           <span className="text-sm font-medium text-gray-900 dark:text-white">
//                             {tempProgress}%
//                           </span>
//                           <span className="text-sm text-gray-500 dark:text-gray-400">
//                             100%
//                           </span>
//                         </div>
//                         <button
//                           onClick={handleProgressUpdate}
//                           className="mt-2 w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                         >
//                           Update Progress
//                         </button>
//                       </div>
//                     ) : (
//                       <div className="mt-2">
//                         <div className="flex items-center">
//                           <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
//                             <div
//                               className={`h-2.5 rounded-full ${
//                                 taskDetails.progress < 30
//                                   ? "bg-red-500"
//                                   : taskDetails.progress < 70
//                                   ? "bg-yellow-500"
//                                   : "bg-green-500"
//                               }`}
//                               style={{ width: `${taskDetails.progress}%` }}
//                             ></div>
//                           </div>
//                           <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
//                             {taskDetails.progress}%
//                           </span>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   {/* Assignees */}
//                   <div>
//                     <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
//                       Assignees
//                     </h3>
//                     <div className="mt-2 flex flex-wrap gap-2">
//                       {taskDetails.assignedTo.map((user) => (
//                         <div key={user._id} className="flex items-center">
//                           <img
//                             className="h-8 w-8 rounded-full object-cover"
//                             src={
//                               user.avatar ||
//                               `https://ui-avatars.com/api/?name=${user.name}&background=random`
//                             }
//                             alt={user.name}
//                           />
//                           <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
//                             {user.name}
//                           </span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Attachments */}
//             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
//               <div className="p-6">
//                 <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
//                   <svg
//                     className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
//                     ></path>
//                   </svg>
//                   Attachments ({attachments.length})
//                 </h2>

//                 <div className="space-y-4">
//                   {attachments.map((file) => (
//                     <div
//                       key={file.id}
//                       className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
//                     >
//                       <div className="flex-shrink-0">
//                         {getFileIcon(file.type)}
//                       </div>
//                       <div className="ml-4 flex-1 min-w-0">
//                         <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
//                           {file.name}
//                         </p>
//                         <p className="text-xs text-gray-500 dark:text-gray-400">
//                           {file.size} • Uploaded by {file.uploadedBy} •{" "}
//                           {formatDate(file.time)}
//                         </p>
//                       </div>
//                       <div className="ml-4 flex-shrink-0">
//                         <a
//                           href={file.url}
//                           target="_blank"
//                           rel="noopener noreferrer"
//                           className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
//                         >
//                           <svg
//                             className="w-5 h-5"
//                             fill="none"
//                             stroke="currentColor"
//                             viewBox="0 0 24 24"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth="2"
//                               d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
//                             ></path>
//                           </svg>
//                         </a>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="mt-6">
//                   <label className="cursor-pointer">
//                     <div className="mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
//                       <div className="space-y-1 text-center">
//                         <svg
//                           className="mx-auto h-12 w-12 text-gray-400"
//                           stroke="currentColor"
//                           fill="none"
//                           viewBox="0 0 48 48"
//                           aria-hidden="true"
//                         >
//                           <path
//                             d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
//                             strokeWidth={2}
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                           />
//                         </svg>
//                         <div className="flex text-sm text-gray-600 dark:text-gray-400">
//                           <label
//                             htmlFor="file-upload"
//                             className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 focus-within:outline-none"
//                           >
//                             <span>Upload a file</span>
//                             <input
//                               id="file-upload"
//                               name="file-upload"
//                               type="file"
//                               className="sr-only"
//                               onChange={handleFileUpload}
//                             />
//                           </label>
//                           <p className="pl-1">or drag and drop</p>
//                         </div>
//                         <p className="text-xs text-gray-500 dark:text-gray-400">
//                           PDF, DOC, JPG, PNG up to 10MB
//                         </p>
//                       </div>
//                     </div>
//                   </label>
//                 </div>
//               </div>
//             </div>

//             {/* Activity Log */}
//             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
//               <div className="p-6">
//                 <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
//                   <svg
//                     className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                     ></path>
//                   </svg>
//                   Activity Log
//                 </h2>

//                 <div className="space-y-6">
//                   {activities.map((activity) => (
//                     <div key={activity.id} className="flex">
//                       <div className="flex-shrink-0 mr-4">
//                         <img
//                           className="h-10 w-10 rounded-full object-cover"
//                           src={activity.user.avatar}
//                           alt={activity.user.name}
//                         />
//                       </div>
//                       <div className="flex-1">
//                         <div className="flex items-center justify-between">
//                           <h4 className="text-sm font-medium text-gray-900 dark:text-white">
//                             {activity.user.name} {activity.message}
//                           </h4>
//                           <span className="text-xs text-gray-500 dark:text-gray-400">
//                             {formatDate(activity.time)}
//                           </span>
//                         </div>
//                         {activity.type === "comment" && (
//                           <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-2 rounded">
//                             {activity.text}
//                           </p>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TasksDetail;



import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { FiClock, FiFile, FiMessageSquare, FiInfo, FiPaperclip, FiUsers, FiCheckCircle, FiAlertCircle, FiFlag, FiCalendar, FiPercent, FiEdit2, FiX, FiDownload, FiUpload, FiPlus, FiChevronDown, FiChevronUp, FiSend, FiMessageCircle } from "react-icons/fi";
import { useSelector } from "react-redux";

const TasksDetail = () => {
  const { id } = useParams();
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { user } = useSelector((state) => state.auth);

  const [taskDetails, setTaskDetails] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState([]);
  const [editingProgress, setEditingProgress] = useState(false);
  const [tempProgress, setTempProgress] = useState(0);
  const [editingStatus, setEditingStatus] = useState(false);
  const [editingPriority, setEditingPriority] = useState(false);
  const [editingDueDate, setEditingDueDate] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [newAttachment, setNewAttachment] = useState(null);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [showDescription, setShowDescription] = useState(true);
  const [showComments, setShowComments] = useState(true);
  const [showDetails, setShowDetails] = useState(true);
  const [showAttachments, setShowAttachments] = useState(true);
  const [showActivity, setShowActivity] = useState(true);
  const [isSubtaskOpen, setIsSubtaskOpen] = useState(true);
  const [newSubtask, setNewSubtask] = useState("");
  const [subTasks, setSubTasks] = useState([]);
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");

  // Mock activity data - replace with actual API calls
  const [activities, setActivities] = useState([
    {
      id: 1,
      type: "creation",
      user: {
        name: "Bhumika Akotkar",
        avatar:
          "https://res.cloudinary.com/dnhw0bvc5/image/upload/v1750186398/devplex-uploads/1750186394389-bhuma%20pic.jpg",
      },
      message: "created this task",
      time: "2025-06-29T07:30:24.609Z",
    },
    {
      id: 2,
      type: "assignment",
      user: {
        name: "Bhumika Akotkar",
        avatar:
          "https://res.cloudinary.com/dnhw0bvc5/image/upload/v1750186398/devplex-uploads/1750186394389-bhuma%20pic.jpg",
      },
      message: "assigned 3 team members",
      time: "2025-06-29T07:35:24.609Z",
    },
    {
      id: 3,
      type: "comment",
      user: {
        name: "Alex Johnson",
        avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      },
      message: "added a comment",
      time: "2025-06-29T09:45:24.609Z",
      text: "Can we get more details about the API requirements?",
    },
    {
      id: 4,
      type: "status",
      user: {
        name: "Sarah Miller",
        avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      },
      message: "changed status to in-progress",
      time: "2025-06-29T10:15:24.609Z",
    },
  ]);

  const fetchTaskDetails = async () => {
    try {
      const response = await axios.get(`${apiURL}/api/task/fetch-task/${id}`);
      setTaskDetails(response.data);
      setTempProgress(response.data.progress);

      // Mock data - replace with actual API calls
      setComments(response.data.comments);

      setAttachments([
        {
          id: 1,
          name: "Design_Specs.pdf",
          type: "pdf",
          size: "2.4 MB",
          url: "#",
          uploadedBy: "Bhumika Akotkar",
          time: "2025-06-29T09:15:00.000Z",
        },
        {
          id: 2,
          name: "Wireframes.png",
          type: "png",
          size: "1.8 MB",
          url: "#",
          uploadedBy: "Alex Johnson",
          time: "2025-06-29T14:30:00.000Z",
        },
      ]);

      setSubTasks(response.data.subTasks);

      setTags(response.data.tags);
    } catch (error) {
      console.error("Error fetching task details:", error);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  const handleAddComment = () => {
    if (newComment.trim()) {
      const comment = {
        id: comments.length + 1,
        user: {
          name: "You",
          avatar: "https://ui-avatars.com/api/?name=You&background=random",
        },
        text: newComment,
        time: new Date().toISOString(),
      };
      setComments([...comments, comment]);

      // Add to activity log
      setActivities([
        ...activities,
        {
          id: activities.length + 1,
          type: "comment",
          user: comment.user,
          message: "added a comment",
          time: comment.time,
          text: newComment,
        },
      ]);

      setNewComment("");
    }
  };

  const handleProgressUpdate = async () => {
    try {
      await axios.put(`${apiURL}/api/task/update-progress/${id}`, {
        progress: tempProgress,
      });
      setTaskDetails({ ...taskDetails, progress: tempProgress });
      setEditingProgress(false);

      // Add to activity log
      setActivities([
        ...activities,
        {
          id: activities.length + 1,
          type: "progress",
          user: {
            name: "You",
            avatar: "https://ui-avatars.com/api/?name=You&background=random",
          },
          message: `updated progress to ${tempProgress}%`,
          time: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Error updating progress:", error);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await axios.put(`${apiURL}/api/task/update-status/${id}`, {
        status: newStatus,
      });
      setTaskDetails({ ...taskDetails, status: newStatus });
      setEditingStatus(false);

      // Add to activity log
      setActivities([
        ...activities,
        {
          id: activities.length + 1,
          type: "status",
          user: {
            name: "You",
            avatar: "https://ui-avatars.com/api/?name=You&background=random",
          },
          message: `changed status to ${newStatus}`,
          time: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handlePriorityUpdate = async (newPriority) => {
    try {
      await axios.put(`${apiURL}/api/task/update-priority/${id}`, {
        priority: newPriority,
      });
      setTaskDetails({ ...taskDetails, priority: newPriority });
      setEditingPriority(false);

      // Add to activity log
      setActivities([
        ...activities,
        {
          id: activities.length + 1,
          type: "priority",
          user: {
            name: "You",
            avatar: "https://ui-avatars.com/api/?name=You&background=random",
          },
          message: `changed priority to ${newPriority}`,
          time: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Error updating priority:", error);
    }
  };

  const handleDueDateUpdate = async (e) => {
    e.preventDefault();
    const newDueDate = e.target.dueDate.value;
    try {
      await axios.put(`${apiURL}/api/task/update-due-date/${id}`, {
        dueDate: newDueDate,
      });
      setTaskDetails({ ...taskDetails, dueDate: newDueDate });
      setEditingDueDate(false);

      // Add to activity log
      setActivities([
        ...activities,
        {
          id: activities.length + 1,
          type: "due_date",
          user: {
            name: "You",
            avatar: "https://ui-avatars.com/api/?name=You&background=random",
          },
          message: `updated due date to ${formatDate(newDueDate)}`,
          time: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Error updating due date:", error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // In a real app, you would upload to your server here
    const newAttachment = {
      id: attachments.length + 1,
      name: file.name,
      type: file.type.split("/")[1] || "file",
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
      uploadedBy: "You",
      time: new Date().toISOString(),
    };

    setAttachments([...attachments, newAttachment]);
    setNewAttachment(null);

    // Add to activity log
    setActivities([
      ...activities,
      {
        id: activities.length + 1,
        type: "attachment",
        user: {
          name: "You",
          avatar: "https://ui-avatars.com/api/?name=You&background=random",
        },
        message: `uploaded ${file.name}`,
        time: new Date().toISOString(),
      },
    ]);
  };

 

  const toggleSubtask = (id) => {
    const updatedSubtasks = subTasks.map((subTask) =>
      subTask._id === id
        ? { ...subTask, completed: !subTask.completed }
        : subTask
    );
    setSubTasks(updatedSubtasks);

    const toggledSubtask = subTasks.find((subTask) => subTask.id === id);
    if (toggledSubtask) {
      setActivities([
        ...activities,
        {
          id: activities.length + 1,
          type: "subtask",
          user: {
            name: "You",
            avatar: "https://ui-avatars.com/api/?name=You&background=random",
          },
          message: `marked subtask as ${
            toggledSubtask.completed ? "incomplete" : "complete"
          }: ${toggledSubtask.text}`,
          time: new Date().toISOString(),
        },
      ]);
    }
  };

 

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)}d ago`;

    return formatDate(dateString);
  };

  const renderDescriptionWithLinks = (text) => {
    if (!text) return null;

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  const getFileIcon = (type) => {
    const iconClass = "w-6 h-6 text-gray-500 dark:text-gray-400";

    switch (type) {
      case "pdf":
        return <FiFile className={`${iconClass} text-red-500`} />;
      case "png":
      case "jpg":
      case "jpeg":
      case "gif":
        return <FiFile className={`${iconClass} text-blue-500`} />;
      case "doc":
      case "docx":
        return <FiFile className={`${iconClass} text-blue-600`} />;
      case "xls":
      case "xlsx":
        return <FiFile className={`${iconClass} text-green-600`} />;
      case "zip":
      case "rar":
        return <FiFile className={`${iconClass} text-yellow-600`} />;
      default:
        return <FiFile className={iconClass} />;
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case "critical":
        return <FiAlertCircle className="text-red-500" />;
      case "high":
        return <FiFlag className="text-orange-500" />;
      case "medium":
        return <FiFlag className="text-yellow-500" />;
      default:
        return <FiFlag className="text-green-500" />;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <FiCheckCircle className="text-green-500" />;
      case "in-progress":
        return <FiClock className="text-blue-500" />;
      default:
        return <FiClock className="text-yellow-500" />;
    }
  };

  if (!taskDetails) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200">
            Loading Task Details
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Please wait while we fetch the information
          </p>
        </div>
      </div>
    );
  }

  const capitalizeFirstLetter = (string) => {
    if (!string) return "";
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  const isOverdue = new Date(taskDetails.dueDate) < new Date();
  const completedSubtasks = subTasks.filter(
    (subTask) => subTask.completed
  ).length;
  const progressPercentage =
    subTasks.length > 0
      ? Math.round((completedSubtasks / subTasks.length) * 100)
      : taskDetails.progress;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Task Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white truncate">
                {capitalizeFirstLetter(taskDetails.title)}
              </h1>
              <div className="flex-shrink-0 flex items-center">
                <span
                  className={`px-2 py-1 rounded-md text-sm font-semibold ${
                    taskDetails.priority === "critical"
                      ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      : taskDetails.priority === "high"
                      ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                      : taskDetails.priority === "medium"
                      ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                      : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  }`}
                >
                  {capitalizeFirstLetter(taskDetails.priority)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center">
                <span
                  className={`px-3 py-1 rounded-md capitalize text-xs font-medium flex items-center ${
                    taskDetails.status === "completed"
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800"
                      : taskDetails.status === "in-progress"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800"
                  }`}
                >
                  <span className="mr-1">
                    {getStatusIcon(taskDetails.status)}
                  </span>
                  {taskDetails.status}
                </span>
              </div>
              <span>•</span>
              <span>Created by {taskDetails.createdBy.name}</span>
              <span>•</span>
              <span>{formatDate(taskDetails.createdAt)}</span>
            </div>

            {/* Tags */}
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                >
                  {capitalizeFirstLetter(tag)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 md:mt-0 flex items-center space-x-3">
            <button className="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              <FiEdit2 className="mr-1.5 h-4 w-4" />
              Edit Task
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-5">
                <div
                  className="flex justify-between items-center cursor-pointer"
                  onClick={() => setShowDescription(!showDescription)}
                >
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <FiInfo className="mr-2 text-gray-500 dark:text-gray-400" />
                    Description
                  </h2>
                  {showDescription ? <FiChevronUp /> : <FiChevronDown />}
                </div>

                {showDescription && (
                  <div className="mt-4">
                    <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg border border-gray-200 dark:border-gray-600 overflow-auto max-h-96">
                      {renderDescriptionWithLinks(taskDetails.description) || (
                        <p className="text-gray-500 dark:text-gray-400 italic">
                          No description provided
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Subtasks */}
            {subTasks && subTasks.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-5">
                <div
                  className="flex justify-between items-center cursor-pointer"
                  onClick={() => setIsSubtaskOpen(!isSubtaskOpen)}
                >
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <FiCheckCircle className="mr-2 text-gray-500 dark:text-gray-400" />
                    Subtasks ({completedSubtasks}/{subTasks.length})
                  </h2>
                  {isSubtaskOpen ? <FiChevronUp /> : <FiChevronDown />}
                </div>

                {isSubtaskOpen && (
                  <div className="mt-4">
                    {/* Progress bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>{progressPercentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                        <div
                          className={`h-2.5 rounded-full ${
                            progressPercentage < 30
                              ? "bg-red-500"
                              : progressPercentage < 70
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          }`}
                          style={{ width: `${progressPercentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Subtask list */}
                    <ul className="space-y-2">
                      {subTasks.map((subtask) => (
                        <li key={subtask.id} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={subtask.completed}
                            onChange={() => toggleSubtask(subtask._id)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-600 rounded"
                          />
                          <span
                            className={`ml-3 text-sm ${
                              subtask.completed
                                ? "line-through text-gray-500 dark:text-gray-400"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {capitalizeFirstLetter(subtask.title)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            )}
            

            {/* Comments Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-200 hover:shadow-xl">
              <div className="p-6">
                <div
                  className="flex justify-between items-center cursor-pointer group"
                  onClick={() => setShowComments(!showComments)}
                >
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                    <FiMessageSquare className="mr-3 text-gray-500 dark:text-gray-400 group-hover:text-indigo-500 transition-colors duration-200" />
                    Discussion ({comments.length})
                  </h2>
                  <div className="transition-transform duration-200 group-hover:scale-110">
                    {showComments ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>

                {showComments && (
                  <div className="mt-6">
                    <div className="space-y-6">
                      {comments.length === 0 ? (
                        <div className="text-center py-8">
                          <FiMessageCircle className="mx-auto h-12 w-12 text-gray-400" />
                          <p className="mt-4 text-gray-500 dark:text-gray-400">No comments yet</p>
                          <p className="text-sm text-gray-400 dark:text-gray-500">Be the first to start the discussion</p>
                        </div>
                      ) : (
                        comments.map((comment) => (
                          <div key={comment.id} className="flex animate-fadeIn">
                            <div className="flex-shrink-0 mr-4">
                              <img
                                className="h-10 w-10 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-600"
                                src={comment.user.avatar}
                                alt={comment.user.name}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="bg-gray-50 dark:bg-gray-700/50 backdrop-blur-sm rounded-xl p-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {comment.user.name}
                                  </h4>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {formatRelativeTime(comment.time)}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                  {renderDescriptionWithLinks(comment.text)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-8">
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          <img
                            className="h-10 w-10 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-600"
                            src={user.avatar}
                            alt="Your avatar"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl shadow-sm overflow-hidden transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
                            <label htmlFor="comment" className="sr-only">
                              Add your comment
                            </label>
                            <textarea
                              rows={3}
                              name="comment"
                              id="comment"
                              className="block w-full py-3 px-4 resize-none border-0 focus:ring-0 sm:text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500"
                              placeholder="Share your thoughts..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                            />
                            <div className="py-3 px-4 bg-gray-50 dark:bg-gray-700 flex justify-between items-center">
                              <div className="text-xs text-gray-500">
                                {newComment.length > 0 && `${newComment.length} characters`}
                              </div>
                              <button
                                type="button"
                                onClick={handleAddComment}
                                disabled={!newComment.trim()}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                              >
                                <FiSend className="mr-2 h-4 w-4" />
                                Post Comment
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Task Meta Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-5">
                <div
                  className="flex justify-between items-center cursor-pointer"
                  onClick={() => setShowDetails(!showDetails)}
                >
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <FiInfo className="mr-2 text-gray-500 dark:text-gray-400" />
                    Task Details
                  </h2>
                  {showDetails ? <FiChevronUp /> : <FiChevronDown />}
                </div>

                {showDetails && (
                  <div className="mt-4 space-y-4">
                    {/* Status */}
                    <div>
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center">
                          <FiClock className="mr-1" />
                          Status
                        </h3>
                        <button
                          onClick={() => setEditingStatus(!editingStatus)}
                          className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
                        >
                          {editingStatus ? "Cancel" : "Edit"}
                        </button>
                      </div>
                      {editingStatus ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {["pending", "in-progress", "completed"].map(
                            (status) => (
                              <button
                                key={status}
                                onClick={() => handleStatusUpdate(status)}
                                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center ${
                                  status === "completed"
                                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800"
                                    : status === "in-progress"
                                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800"
                                    : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800"
                                }`}
                              >
                                {status === "completed" && (
                                  <FiCheckCircle className="mr-1" />
                                )}
                                {status === "in-progress" && (
                                  <FiClock className="mr-1" />
                                )}
                                {status === "pending" && (
                                  <FiClock className="mr-1" />
                                )}
                                {status}
                              </button>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white capitalize flex items-center">
                          {getStatusIcon(taskDetails.status)}
                          <span className="ml-1">{taskDetails.status}</span>
                        </p>
                      )}
                    </div>

                    {/* Priority */}
                    <div>
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center">
                          <FiFlag className="mr-1" />
                          Priority
                        </h3>
                        <button
                          onClick={() => setEditingPriority(!editingPriority)}
                          className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
                        >
                          {editingPriority ? "Cancel" : "Edit"}
                        </button>
                      </div>
                      {editingPriority ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {["low", "medium", "high", "critical"].map(
                            (priority) => (
                              <button
                                key={priority}
                                onClick={() => handlePriorityUpdate(priority)}
                                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center ${
                                  priority === "critical"
                                    ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800"
                                    : priority === "high"
                                    ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 hover:bg-orange-200 dark:hover:bg-orange-800"
                                    : priority === "medium"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800"
                                    : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800"
                                }`}
                              >
                                {getPriorityIcon(priority)}
                                <span className="ml-1">{priority}</span>
                              </button>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white capitalize flex items-center">
                          {getPriorityIcon(taskDetails.priority)}
                          <span className="ml-1">{taskDetails.priority}</span>
                        </p>
                      )}
                    </div>

                    {/* Progress */}
                    <div>
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center">
                          <FiPercent className="mr-1" />
                          Progress
                        </h3>
                        <button
                          onClick={() => setEditingProgress(!editingProgress)}
                          className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
                        >
                          {editingProgress ? "Cancel" : "Edit"}
                        </button>
                      </div>
                      {editingProgress ? (
                        <div className="mt-2">
                          <div className="flex items-center space-x-3">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={tempProgress}
                              onChange={(e) =>
                                setTempProgress(parseInt(e.target.value))
                              }
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                            />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-12">
                              {tempProgress}%
                            </span>
                          </div>
                          <div className="mt-2 flex justify-end">
                            <button
                              onClick={handleProgressUpdate}
                              className="px-3 py-1 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              {taskDetails.progress}% complete
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1 dark:bg-gray-700">
                            <div
                              className={`h-2 rounded-full ${
                                taskDetails.progress < 30
                                  ? "bg-red-500"
                                  : taskDetails.progress < 70
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                              }`}
                              style={{ width: `${taskDetails.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Due Date */}
                    <div>
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center">
                          <FiCalendar className="mr-1" />
                          Due Date
                        </h3>
                        <button
                          onClick={() => setEditingDueDate(!editingDueDate)}
                          className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
                        >
                          {editingDueDate ? "Cancel" : "Edit"}
                        </button>
                      </div>
                      {editingDueDate ? (
                        <form onSubmit={handleDueDateUpdate} className="mt-2">
                          <div className="flex items-center space-x-2">
                            <input
                              type="datetime-local"
                              name="dueDate"
                              defaultValue={taskDetails.dueDate.split(".")[0]}
                              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <p
                          className={`mt-1 text-sm font-medium ${
                            isOverdue
                              ? "text-red-600 dark:text-red-400"
                              : "text-gray-900 dark:text-white"
                          }`}
                        >
                          {formatDate(taskDetails.dueDate)}
                          {isOverdue && (
                            <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded dark:bg-red-900 dark:text-red-200">
                              Overdue
                            </span>
                          )}
                        </p>
                      )}
                    </div>

                    {/* Assignees */}
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center">
                        <FiUsers className="mr-1" />
                        Assignees
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {taskDetails.assignedTo &&
                          taskDetails.assignedTo.map((assignee) => (
                            <div
                              key={assignee._id}
                              className="flex items-center p-2 bg-blue-500  rounded-lg shadow-sm border border-gray-400"
                            >
                              <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white dark:border-gray-800 cursor-pointer">
                                {assignee.avatar ? (
                                  <img
                                    src={assignee.avatar}
                                    alt={assignee.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium">
                                    {assignee.name ? (
                                      <>
                                        {assignee.name?.charAt(0).toUpperCase()}{" "}
                                      </>
                                    ) : (
                                      <>
                                        {" "}
                                        {assignee.email
                                          ?.charAt(0)
                                          .toUpperCase()}
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="ml-2 text-sm text-white  dark:text-gray-300">
                                {assignee.name ? (
                                  <>{assignee.name}</>
                                ) : (
                                  <>{assignee.email}</>
                                )}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Attachments */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-5">
                <div
                  className="flex justify-between items-center cursor-pointer"
                  onClick={() => setShowAttachments(!showAttachments)}
                >
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <FiPaperclip className="mr-2 text-gray-500 dark:text-gray-400" />
                    Attachments ({attachments.length})
                  </h2>
                  {showAttachments ? <FiChevronUp /> : <FiChevronDown />}
                </div>

                {showAttachments && (
                  <div className="mt-4">
                    <div className="space-y-3">
                      {attachments.map((attachment) => (
                        <div
                          key={attachment.id}
                          className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                        >
                          <div className="flex items-center">
                            <div className="p-2 rounded-md bg-gray-200 dark:bg-gray-600">
                              {getFileIcon(attachment.type)}
                            </div>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">
                                {attachment.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {attachment.size} •{" "}
                                {formatRelativeTime(attachment.time)}
                              </p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setPreviewAttachment(attachment)}
                              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300"
                            >
                              <FiDownload className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4">
                      <label className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer">
                        <FiUpload className="mr-2 h-4 w-4" />
                        Upload File
                        <input
                          type="file"
                          className="sr-only"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Activity Log */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-5">
                <div
                  className="flex justify-between items-center cursor-pointer"
                  onClick={() => setShowActivity(!showActivity)}
                >
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    <FiClock className="mr-2 text-gray-500 dark:text-gray-400" />
                    Activity Log
                  </h2>
                  {showActivity ? <FiChevronUp /> : <FiChevronDown />}
                </div>

                {showActivity && (
                  <div className="mt-4">
                    <div className="flow-root">
                      <ul className="-mb-8">
                        {activities.map((activity, activityIdx) => (
                          <li key={activity.id}>
                            <div className="relative pb-8">
                              {activityIdx !== activities.length - 1 ? (
                                <span
                                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-600"
                                  aria-hidden="true"
                                />
                              ) : null}
                              <div className="relative flex space-x-3">
                                <div>
                                  <span
                                    className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-gray-800 ${
                                      activity.type === "creation"
                                        ? "bg-green-500"
                                        : activity.type === "comment"
                                        ? "bg-blue-500"
                                        : activity.type === "status"
                                        ? "bg-yellow-500"
                                        : activity.type === "attachment"
                                        ? "bg-purple-500"
                                        : "bg-gray-500"
                                    }`}
                                  >
                                    <img
                                      className="h-7 w-7 rounded-full"
                                      src={activity.user.avatar}
                                      alt={activity.user.name}
                                    />
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                  <div>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                      <span className="font-medium text-gray-900 dark:text-white">
                                        {activity.user.name}
                                      </span>{" "}
                                      {activity.message}
                                      {activity.text && (
                                        <span className="block mt-1 text-sm text-gray-500 dark:text-gray-400 italic">
                                          "{activity.text}"
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                  <div className="text-right text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
                                    <time dateTime={activity.time}>
                                      {formatRelativeTime(activity.time)}
                                    </time>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity"
              aria-hidden="true"
            >
              <div
                className="absolute inset-0 bg-gray-500 dark:bg-gray-900 opacity-75"
                onClick={() => setPreviewAttachment(null)}
              ></div>
            </div>
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                      {previewAttachment.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {previewAttachment.size} • Uploaded by{" "}
                      {previewAttachment.uploadedBy}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="bg-white dark:bg-gray-800 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 focus:outline-none"
                    onClick={() => setPreviewAttachment(null)}
                  >
                    <span className="sr-only">Close</span>
                    <FiX className="h-6 w-6" />
                  </button>
                </div>
                <div className="mt-4">
                  {previewAttachment.type === "pdf" ? (
                    <div className="h-96 w-full bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center">
                      <FiFile className="h-16 w-16 text-gray-400" />
                      <p className="ml-2 text-gray-500 dark:text-gray-400">
                        PDF preview not available
                      </p>
                    </div>
                  ) : previewAttachment.type === "png" ||
                    previewAttachment.type === "jpg" ||
                    previewAttachment.type === "jpeg" ? (
                    <img
                      src={previewAttachment.url}
                      alt={previewAttachment.name}
                      className="max-h-96 w-full object-contain rounded-md"
                    />
                  ) : (
                    <div className="h-96 w-full bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center">
                      <FiFile className="h-16 w-16 text-gray-400" />
                      <p className="ml-2 text-gray-500 dark:text-gray-400">
                        Preview not available
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <a
                  href={previewAttachment.url}
                  download={previewAttachment.name}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
                >
                  <FiDownload className="mr-2 h-5 w-5" />
                  Download
                </a>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                  onClick={() => setPreviewAttachment(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksDetail;