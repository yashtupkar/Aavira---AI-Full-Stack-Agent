import React, { useState } from "react";
import { format } from "date-fns";
import {
  MoreVertical,
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertTriangle,
  Trash2,
  PenSquare,
  Eye,
  Calendar,
  Flag,
  MessageSquare,
  Paperclip,
  ChevronDown,
  User,
} from "lucide-react";
import {useNavigate} from "react-router-dom"

const priorityColors = {
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  medium:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

const statusIcons = {
  pending: <Clock className="w-4 h-4" />,
  "in-progress": <RefreshCw className="w-4 h-4" />,
  completed: <CheckCircle2 className="w-4 h-4" />,
  overdue: <AlertTriangle className="w-4 h-4" />,
};

const statusColors = {
  pending: "bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300",
  "in-progress":
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  completed:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  overdue: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const TaskCard = ({
  task,
  onStatusChange,
  onViewDetails,
  onEdit,
  onDelete,
  onAddComment,
  onAddAttachment,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAllTags, setShowAllTags] = useState(false);
  const navigate = useNavigate();

  const handleStatusChange = (e) => {
    onStatusChange(task._id, e.target.value);
  };

  const isOverdue =
    new Date(task.deadline) < new Date() && task.status !== "completed";

  return (
    <div
      className={`relative rounded-xl p-5 mb-4 transition-all duration-200
        border border-gray-200 dark:border-gray-700
        hover:border-blue-300 dark:hover:border-blue-700
        bg-white dark:bg-gray-800/70 backdrop-blur-sm
        shadow-sm hover:shadow-md
        ${isOverdue ? "ring-1 ring-red-500/30" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Task header with title and menu */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          {task.createdBy && (
            <div className="w-8 h-8 rounded-lg overflow-hidden">
              {task.createdBy.avatar ? (
                <img
                  src={task.createdBy.avatar}
                  alt={task.createdBy.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium">
                  {task.createdBy.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          )}
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-1">
            {task.title}
          </h3>
        </div>

        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`p-1 rounded-full transition-colors ${
              isMenuOpen || isHovered
                ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                : "text-gray-400 dark:text-gray-500"
            }`}
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-1 w-48 rounded-md shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 z-10">
              <div className="py-1">
                <button
                  onClick={() => {
                    navigate(`/admin/task-details/${task._id}`);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </button>
                <button
                  onClick={() => {
                    onEdit(task._id);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <PenSquare className="w-4 h-4 mr-2" />
                  Edit Task
                </button>
                <button
                  onClick={() => {
                    onAddComment(task._id);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Add Comment
                </button>
                <button
                  onClick={() => {
                    onAddAttachment(task._id);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Paperclip className="w-4 h-4 mr-2" />
                  Add Attachment
                </button>
                <button
                  onClick={() => {
                    onDelete(task._id);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Task
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Task description */}
      <p className="text-sm mb-4 text-gray-600 dark:text-gray-400 line-clamp-2">
        {task.description}
      </p>

      {/* Task metadata */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            priorityColors[task.priority]
          }`}
        >
          <Flag className="w-3 h-3 mr-1" />
          {task.priority}
        </span>

        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isOverdue ? statusColors.overdue : statusColors[task.status]
          }`}
        >
          {statusIcons[isOverdue ? "overdue" : task.status]}
          <span className="ml-1 capitalize">
            {isOverdue ? "Overdue" : task.status.replace("-", " ")}
          </span>
        </span>

        {task.tags?.length > 0 && (
          <>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
              {task.tags[0]}
              {task.tags.length > 1 && (
                <button
                  onClick={() => setShowAllTags(!showAllTags)}
                  className="ml-1"
                >
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${
                      showAllTags ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </span>

            {showAllTags && task.tags.length > 1 && (
              <div className="w-full flex flex-wrap gap-2 mt-2">
                {task.tags.slice(1).map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Assignees section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Assigned to:
          </span>
          {task.assignedTo?.length > 3 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {task.assignedTo.length} people
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {task.assignedTo?.slice(0, 3).map((user, index) => (
              <div key={user._id || index} className="relative">
                <div
                  className="w-8 h-8 rounded-full overflow-hidden border-2 border-white dark:border-gray-800 cursor-pointer"
                  onClick={() => setSelectedUser(user)}
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {selectedUser?._id === user._id && (
                  <div className="absolute z-10 top-10 left-0 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700 min-w-[200px]">
                    <div className="flex items-center gap-2 mb-2">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h4 className="font-medium text-sm text-gray-900 dark:text-white">
                          {user.name}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {task.assignedTo?.length > 3 && (
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300 border-2 border-white dark:border-gray-800">
              +{task.assignedTo.length - 3}
            </div>
          )}

          {(!task.assignedTo || task.assignedTo.length === 0) && (
            <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
              <User className="w-3 h-3" />
              Unassigned
            </div>
          )}
        </div>
      </div>

      {/* Footer with deadline and comments */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
          <Calendar className="w-4 h-4 mr-1.5" />
          <span
            className={
              isOverdue ? "text-red-500 dark:text-red-400 font-medium" : ""
            }
          >
            {format(new Date(task.dueDate), "MMM dd, yyyy")}
            {isOverdue && " • Overdue"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {task.comments?.length > 0 && (
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
              <MessageSquare className="w-4 h-4 mr-1" />
              <span>{task.comments.length}</span>
            </div>
          )}

          {task.attachments?.length > 0 && (
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
              <Paperclip className="w-4 h-4 mr-1" />
              <span>{task.attachments.length}</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions (shown on hover) */}
      {isHovered && (
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2 bg-white dark:bg-gray-800 p-1.5 rounded-full shadow-md border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => onStatusChange(task._id, "pending")}
            className={`p-1.5 rounded-full ${
              task.status === "pending"
                ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
            title="Mark as Pending"
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            onClick={() => onStatusChange(task._id, "in-progress")}
            className={`p-1.5 rounded-full ${
              task.status === "in-progress"
                ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
            title="Mark as In Progress"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => onStatusChange(task._id, "completed")}
            className={`p-1.5 rounded-full ${
              task.status === "completed"
                ? "bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
            title="Mark as Completed"
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskCard;



