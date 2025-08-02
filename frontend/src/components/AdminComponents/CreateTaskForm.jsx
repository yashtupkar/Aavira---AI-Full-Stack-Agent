// import React, { useState } from "react";
// import {
//   X,
//   CalendarDays,
//   User,
//   ChevronDown,
//   Plus,
//   Check,
//   Flag,
//   Tags,
//   AlertCircle,
//   Clock,
//   Zap,
//   AlertTriangle,
//   ArrowDownToLine,
// } from "lucide-react";
// import axios from "axios"
// import Avatar from "boring-avatars";

// const CreateTaskForm = ({ admins, onClose, onSubmit }) => {
//   console.log(admins)
//   const [newTask, setNewTask] = useState({
//     title: "",
//     description: "",
//     assignedTo: [],
//     priority: "medium",
//     dueDate: null, // Changed from deadline to dueDate
//     tags: [],
//   });
//   const [tagInput, setTagInput] = useState("");
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//   const currentUserId = localStorage.getItem("userId");

//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const priorityIcons = {
//     low: <Flag size={16} className="text-green-500" />,
//     medium: <AlertCircle size={16} className="text-yellow-500" />,
//     high: <Zap size={16} className="text-orange-500" />,
//     critical: <AlertTriangle size={16} className="text-red-500" />,
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setNewTask((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAssignUser = (userId) => {
//     setNewTask((prev) => ({
//       ...prev,
//       assignedTo: prev.assignedTo.includes(userId)
//         ? prev.assignedTo.filter((id) => id !== userId)
//         : [...prev.assignedTo, userId],
//     }));
//   };

//   const handleAddTag = () => {
//     if (tagInput.trim() && !newTask.tags.includes(tagInput.trim())) {
//       setNewTask((prev) => ({
//         ...prev,
//         tags: [...prev.tags, tagInput.trim()],
//       }));
//       setTagInput("");
//     }
//   };

//   const removeTag = (tagToRemove) => {
//     setNewTask((prev) => ({
//       ...prev,
//       tags: prev.tags.filter((tag) => tag !== tagToRemove),
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {

//       const payload = {
//         ...newTask,
//         userId: currentUserId,
//       };

//       // Only add dueDate to payload if it exists and is valid
//       if (newTask.dueDate) {
//         payload.dueDate = new Date(newTask.dueDate).toISOString();
//       }
  
//       const response = await axios.post(`${apiURL}/api/task/new-task`, payload);
//       onSubmit(response.data);
//     } catch (error) {
//       console.error("Error creating task:", error);
//       // Add error handling UI feedback here
//     }
//   };


//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
//       <div className="relative rounded-xl shadow-2xl w-full max-w-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
//         {/* Header */}
//         <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
//           <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
//             <ArrowDownToLine size={20} className="text-blue-500" />
//             Create New Task
//           </h2>
//           <button
//             onClick={onClose}
//             className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
//           >
//             <X size={20} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6 space-y-6">
//           <div className="space-y-4">
//             {/* Title */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
//                 <Clock size={16} />
//                 Task Title <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 name="title"
//                 value={newTask.title}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
//                 placeholder="Enter task title"
//                 required
//               />
//             </div>

//             {/* Description */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                 Description <span className="text-red-500">*</span>
//               </label>
//               <textarea
//                 name="description"
//                 value={newTask.description}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition min-h-[100px]"
//                 placeholder="Describe the task details"
//                 required
//               />
//             </div>

//             {/* Assign To */}
//             <div className="relative">
//               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
//                 <User size={16} />
//                 Assign To
//               </label>
//               <div
//                 className="flex items-center justify-between w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 cursor-pointer"
//                 onClick={() => setIsDropdownOpen(!isDropdownOpen)}
//               >
//                 <div className="flex items-center gap-2">
//                   <User size={16} className="text-gray-500" />
//                   <span className="text-gray-700 dark:text-gray-300">
//                     {newTask.assignedTo.length > 0
//                       ? `${newTask.assignedTo.length} selected`
//                       : "Select team members"}
//                   </span>
//                 </div>
//                 <ChevronDown
//                   size={16}
//                   className={`transition-transform ${
//                     isDropdownOpen ? "rotate-180" : ""
//                   }`}
//                 />
//               </div>

//               {isDropdownOpen && (
//                 <div className="absolute z-10 mt-1 w-full rounded-lg shadow-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 max-h-60 overflow-auto">
//                   {admins.map((user) => (
//                     <div
//                       key={user._id}
//                       className={`px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer flex items-center gap-3 ${
//                         newTask.assignedTo.includes(user._id)
//                           ? "bg-blue-50 dark:bg-blue-900/30"
//                           : ""
//                       }`}
//                       onClick={() => handleAssignUser(user._id)}
//                     >
//                       <div
//                         className={`p-1 rounded-full ${
//                           newTask.assignedTo.includes(user._id)
//                             ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50"
//                             : "border border-gray-300 dark:border-gray-500"
//                         }`}
//                       >
//                         {newTask.assignedTo.includes(user._id) ? (
//                           <Check size={12} className="text-current" />
//                         ) : null}
//                       </div>
//                       <div className="flex gap-2 items-center">
//                         {user.avatar ? (
//                           <img
//                             className="h-10 w-10 rounded-full"
//                             src={user.avatar}
//                             alt={user.name}
//                           />
//                         ) : (
//                           <Avatar name={user.name} size={40} />
//                         )}
//                         <div>
//                           <p className="text-sm font-medium text-gray-900 dark:text-white">
//                             {user.name}
//                           </p>
//                           <p className="text-xs text-gray-500 dark:text-gray-400">
//                             {user.email}
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* Priority & Deadline */}
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
//                   <Flag size={16} />
//                   Priority
//                 </label>
//                 <div className="relative">
//                   <select
//                     name="priority"
//                     value={newTask.priority}
//                     onChange={handleChange}
//                     className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none"
//                   >
//                     <option value="low">Low</option>
//                     <option value="medium">Medium</option>
//                     <option value="high">High</option>
//                     <option value="critical">Critical</option>
//                   </select>
//                   <div className="absolute left-3 top-3">
//                     {priorityIcons[newTask.priority]}
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
//                   <CalendarDays size={16} />
//                   Deadline <span className="text-red-500">*</span>
//                 </label>
//                 <div className="relative">
//                   <input
//                     type="datetime-local"
//                     name="dueDate"
//                     value={newTask.dueDate || ""}
//                     onChange={handleChange}
//                     className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none"
//                     required={false} // Make it optional if that fits your requirements
//                   />
//                   <CalendarDays
//                     size={16}
//                     className="absolute left-3 top-3 text-gray-500 pointer-events-none"
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Tags */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
//                 <Tags size={16} />
//                 Tags
//               </label>
//               <div className="flex">
//                 <input
//                   type="text"
//                   value={tagInput}
//                   onChange={(e) => setTagInput(e.target.value)}
//                   onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
//                   className="flex-1 px-4 py-2.5 rounded-l-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
//                   placeholder="Add tags (press Enter)"
//                 />
//                 <button
//                   type="button"
//                   onClick={handleAddTag}
//                   className="px-3 rounded-r-lg bg-blue-500 text-white hover:bg-blue-600 flex items-center justify-center"
//                 >
//                   <Plus size={16} />
//                 </button>
//               </div>
//               {newTask.tags.length > 0 && (
//                 <div className="flex flex-wrap gap-2 mt-2">
//                   {newTask.tags.map((tag) => (
//                     <span
//                       key={tag}
//                       className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
//                     >
//                       {tag}
//                       <button
//                         type="button"
//                         onClick={() => removeTag(tag)}
//                         className="ml-1.5 inline-flex items-center justify-center rounded-full text-blue-400 hover:text-blue-600"
//                       >
//                         <X size={12} />
//                       </button>
//                     </span>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Footer Buttons */}
//           <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition flex items-center gap-2"
//             >
//               <X size={16} />
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition flex items-center justify-center gap-2"
//             >
//               <Check size={16} />
//               Create Task
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default CreateTaskForm;
import React, { useState, useRef } from "react";
import {
  X,
  CalendarDays,
  User,
  ChevronDown,
  Plus,
  Check,
  Flag,
  Tags,
  AlertCircle,
  Clock,
  Zap,
  AlertTriangle,
  ArrowDownToLine,
  Paperclip,
  ListChecks,
} from "lucide-react";
import axios from "axios";
import Avatar from "boring-avatars";

const CreateTaskForm = ({ admins, onClose, onSubmit }) => {
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assignedTo: [],
    priority: "medium",
    dueDate: null,
    tags: [],
    subTasks: [],
    attachments: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [subtaskInput, setSubtaskInput] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const currentUserId = localStorage.getItem("userId");

  const apiURL = import.meta.env.VITE_BASE_URL;

  const priorityIcons = {
    low: <Flag size={16} className="text-green-500" />,
    medium: <AlertCircle size={16} className="text-yellow-500" />,
    high: <Zap size={16} className="text-orange-500" />,
    critical: <AlertTriangle size={16} className="text-red-500" />,
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleAssignUser = (userId) => {
    setNewTask((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(userId)
        ? prev.assignedTo.filter((id) => id !== userId)
        : [...prev.assignedTo, userId],
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !newTask.tags.includes(tagInput.trim())) {
      setNewTask((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    setNewTask((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleAddSubtask = () => {
    if (subtaskInput.trim()) {
      setNewTask((prev) => ({
        ...prev,
        subTasks: [
          ...prev.subTasks,
          { title: subtaskInput.trim(), completed: false },
        ],
      }));
      setSubtaskInput("");
    }
  };

  const removeSubtask = (index) => {
    setNewTask((prev) => ({
      ...prev,
      subTasks: prev.subTasks.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);

    try {
      // In a real app, you would upload files to your server here
      // This is a mock implementation
      const uploadedFiles = await Promise.all(
        files.map(async (file) => {
          // Simulate upload delay
          await new Promise((resolve) => setTimeout(resolve, 500));
          return {
            name: file.name,
            size: file.size,
            type: file.type,
            url: URL.createObjectURL(file), // In real app, this would be server URL
          };
        })
      );

      setNewTask((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...uploadedFiles],
      }));
    } catch (error) {
      console.error("Error uploading files:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const removeAttachment = (index) => {
    setNewTask((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newTask,
        userId: currentUserId,
      };

      if (newTask.dueDate) {
        payload.dueDate = new Date(newTask.dueDate).toISOString();
      }

      const response = await axios.post(`${apiURL}/api/task/new-task`, payload);
      onSubmit(response.data);
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center  justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative rounded-xl h-[80vh] shadow-2xl w-full max-w-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <ArrowDownToLine size={20} className="text-blue-500" />
            Create New Task
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-scroll h-[70vh]">
          <form onSubmit={handleSubmit} className="p-6 space-y-4 ">
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                  <Clock size={16} className="text-gray-500" />
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={newTask.title}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="Enter task title"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={newTask.description}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition min-h-[100px]"
                  placeholder="Describe the task details"
                  required
                />
              </div>

              {/* Subtasks */}
              <div className="flex items-center gap-4">
                <div>
                  <label className="block text-sm w-1/2  font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                    <ListChecks size={16} className="text-gray-500" />
                    Sub Tasks
                  </label>
                  <div className="space-y-2">
                    {newTask.subTasks.map((subtask, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={subtask.completed}
                          onChange={(e) => {
                            const updatedSubtasks = [...newTask.subTasks];
                            updatedSubtasks[index].completed = e.target.checked;
                            setNewTask((prev) => ({
                              ...prev,
                              subTasks: updatedSubtasks,
                            }));
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span
                          className={`flex-1 ${
                            subtask.completed
                              ? "line-through text-gray-400"
                              : ""
                          }`}
                        >
                          {subtask.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSubtask(index)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                    <div className="flex mt-2">
                      <input
                        type="text"
                        value={subtaskInput}
                        onChange={(e) => setSubtaskInput(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleAddSubtask()
                        }
                        className="flex-1 px-4 py-2.5 rounded-l-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        placeholder="Add a subtask (press Enter)"
                      />
                      <button
                        type="button"
                        onClick={handleAddSubtask}
                        className="px-3 rounded-r-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Assign To */}
                <div className="relative w-1/2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                    <User size={16} className="text-gray-500" />
                    Assign To
                  </label>
                  <div
                    className="flex items-center justify-between w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 cursor-pointer"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <div className="flex items-center gap-2">
                      {newTask.assignedTo.length > 0 ? (
                        <div className="flex -space-x-2">
                          {newTask.assignedTo.slice(0, 3).map((userId) => {
                            const user = admins.find((u) => u._id === userId);
                            return user ? (
                              <div key={userId} className="relative">
                                {user.avatar ? (
                                  <img
                                    className="h-8 w-8 rounded-full border-2 border-white dark:border-gray-700"
                                    src={user.avatar}
                                    alt={user.name}
                                  />
                                ) : (
                                  <Avatar
                                    name={user.name}
                                    size={32}
                                    variant="beam"
                                    colors={[
                                      "#92A1C6",
                                      "#146A7C",
                                      "#F0AB3D",
                                      "#C271B4",
                                      "#C20D90",
                                    ]}
                                  />
                                )}
                              </div>
                            ) : null;
                          })}
                          {newTask.assignedTo.length > 3 && (
                            <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-600 border-2 border-white dark:border-gray-700 flex items-center justify-center text-xs font-medium">
                              +{newTask.assignedTo.length - 3}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-500">
                          Select team members
                        </span>
                      )}
                    </div>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  {isDropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full rounded-lg shadow-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 max-h-60 overflow-auto">
                      {admins.map((user) => (
                        <div
                          key={user._id}
                          className={`px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer flex items-center gap-3 ${
                            newTask.assignedTo.includes(user._id)
                              ? "bg-blue-50 dark:bg-blue-900/30"
                              : ""
                          }`}
                          onClick={() => handleAssignUser(user._id)}
                        >
                          <div
                            className={`p-1 rounded-full ${
                              newTask.assignedTo.includes(user._id)
                                ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50"
                                : "border border-gray-300 dark:border-gray-500"
                            }`}
                          >
                            {newTask.assignedTo.includes(user._id) ? (
                              <Check size={12} className="text-current" />
                            ) : null}
                          </div>
                          <div className="flex gap-2 items-center">
                            {user.avatar ? (
                              <img
                                className="h-10 w-10 rounded-full"
                                src={user.avatar}
                                alt={user.name}
                              />
                            ) : (
                              <Avatar
                                name={user.name}
                                size={40}
                                variant="beam"
                                colors={[
                                  "#92A1C6",
                                  "#146A7C",
                                  "#F0AB3D",
                                  "#C271B4",
                                  "#C20D90",
                                ]}
                              />
                            )}
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Priority & Deadline */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                    {priorityIcons[newTask.priority]}
                    Priority
                  </label>
                  <div className="relative">
                    <select
                      name="priority"
                      value={newTask.priority}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                    <div className="absolute left-3 top-3">
                      {priorityIcons[newTask.priority]}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                    <CalendarDays size={16} className="text-gray-500" />
                    Due Date
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      name="dueDate"
                      value={newTask.dueDate || ""}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none"
                    />
                    <CalendarDays
                      size={16}
                      className="absolute left-3 top-3 text-gray-500 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                  <Tags size={16} className="text-gray-500" />
                  Tags
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                    className="flex-1 px-4 py-2.5 rounded-l-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Add tags (press Enter)"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 rounded-r-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                {newTask.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {newTask.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-1.5 inline-flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Attachments */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                  <Paperclip size={16} className="text-gray-500" />
                  Attachments
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  multiple
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="w-full px-4 py-2.5 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50 transition flex items-center justify-center gap-2 text-gray-500"
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Paperclip size={16} />
                      Click to upload files or drag and drop
                    </>
                  )}
                </button>
                {newTask.attachments.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {newTask.attachments.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Paperclip
                            size={16}
                            className="flex-shrink-0 text-gray-500"
                          />
                          <span className="truncate text-sm">{file.name}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
                            {(file.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition flex items-center gap-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition flex items-center justify-center gap-2"
              >
                <Check size={16} />
                Create Task
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTaskForm;