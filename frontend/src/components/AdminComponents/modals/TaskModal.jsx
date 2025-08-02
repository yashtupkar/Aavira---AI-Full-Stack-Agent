import React, { useState } from "react";
import { format } from "date-fns";


const TaskModal = ({
  task,
  users,
  onClose,
  onSave,
  onStatusChange,
  onAddComment,
}) => {

  const [comment, setComment] = useState("");
  const [editedTask, setEditedTask] = useState({ ...task });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      onAddComment(task._id, comment);
      setComment("");
    }
  };

  const handleStatusChange = (e) => {
    onStatusChange(task._id, e.target.value);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-50 dark:bg-black dark:bg-opacity-70">
      <div className="relative rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 text-gray-800 dark:text-white">
        {/* Modal content */}
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">{task.title}</h2>

          {/* Form fields with dark mode classes */}
          <textarea className="w-full p-2 rounded border bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600" />

          <select className="w-full p-2 rounded border bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600">
            {/* options */}
          </select>

          {/* Buttons with dark mode classes */}
          <button className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
            Cancel
          </button>

          <button className="px-4 py-2 rounded bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white">
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
