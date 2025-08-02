import React, { useState, useEffect } from "react";
import NotificationBell from "../../components/AdminComponents/TaskNotificationBell";
import TaskCard from "../../components/AdminComponents/TaskCard";
import TaskModal from "../../components/AdminComponents/modals/TaskModal";
import CreateTaskForm from "../../components/AdminComponents/CreateTaskForm";
import axios from "axios";
import toast from "react-hot-toast";

const TaskDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const apiURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        // const mockTasks = [
        //   {
        //     _id: "1",
        //     title: "Implement user authentication",
        //     description: "Create login and registration pages with JWT support",
        //     assignedTo: {
        //       _id: "u1",
        //       name: "John Doe",
        //       email: "john@example.com",
        //     },
        //     assignedBy: {
        //       _id: "u2",
        //       name: "Admin User",
        //       email: "admin@example.com",
        //     },
        //     status: "in-progress",
        //     priority: "high",
        //     deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        //     createdAt: new Date(),
        //     comments: [
        //       {
        //         user: { _id: "u1", name: "John Doe" },
        //         text: "Working on the frontend components",
        //         createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        //       },
        //     ],
        //   },
        //   {
        //     _id: "2",
        //     title: "Design database schema",
        //     description:
        //       "Create MongoDB models for users, tasks, and notifications",
        //     assignedTo: {
        //       _id: "u3",
        //       name: "Jane Smith",
        //       email: "jane@example.com",
        //     },
        //     assignedBy: {
        //       _id: "u2",
        //       name: "Admin User",
        //       email: "admin@example.com",
        //     },
        //     status: "pending",
        //     priority: "medium",
        //     deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        //     createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        //     comments: [],
        //   },
        // ];
        const response = await axios.get(`${apiURL}/api/task/fetch-all-tasks`);
        setTasks(response.data);
        console.log(response.data)
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    const fetchAdmins = async () => {
      try {
        const response = await axios.get(`${apiURL}/api/fetch-all-users`);
        // Filter users to only include those with admin role
          const adminUsers = response.data.data.filter(user => user.role === 'admin') || [];
        
        setAdmins(adminUsers);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    };

    fetchTasks();
    fetchAdmins();
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      setTasks(
        tasks.map((task) =>
          task._id === taskId ? { ...task, status: newStatus } : task
        )
      );
    } catch (err) {
      console.error("Failed to update task status:", err);
    }
  };

  const handleAddComment = async (taskId, commentText) => {
    try {
      const newComment = {
        user: { _id: "current-user-id", name: "Current User" },
        text: commentText,
        createdAt: new Date(),
      };
      setTasks(
        tasks.map((task) =>
          task._id === taskId
            ? { ...task, comments: [...task.comments, newComment] }
            : task
        )
      );
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  const handleCreateTask = async (newTask) => {
    try {
      const createdTask = {
        ...newTask,
        _id: `new-${Math.random().toString(36).substr(2, 9)}`,
        assignedTo: admins.find((u) => u._id === newTask.assignedTo),
        assignedBy: { _id: "current-user-id", name: "Current User" },
        status: "pending",
        createdAt: new Date(),
        comments: [],
      };
      toast.success("Task created successfully");
      setShowCreateForm(false);
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "assigned") return true;
    return task.status === filter;
  });

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="min-h-screen p-4 bg-gray-100 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold dark:text-white">Task Manager</h1>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 rounded bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white"
            >
              Create Task
            </button>
          </div>
        </div>

        <div className="p-4 rounded-lg mb-6 bg-white dark:bg-gray-800">
          <div className="flex flex-wrap gap-2 mb-4">
            {["all", "assigned", "pending", "in-progress", "completed"].map(
              (f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded ${
                    filter === f
                      ? "bg-blue-500 text-white dark:bg-blue-600"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  {f === "in-progress"
                    ? "In Progress"
                    : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onViewDetails={() => setSelectedTask(task)}
                />
              ))
            ) : (
              <div className="col-span-full p-4 text-center rounded-lg bg-gray-100 dark:bg-gray-700">
                No tasks found matching your criteria.
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          users={users}
          onClose={() => setSelectedTask(null)}
          onSave={(updatedTask) => {
            setTasks(
              tasks.map((t) => (t._id === updatedTask._id ? updatedTask : t))
            );
            setSelectedTask(null);
          }}
          onStatusChange={handleStatusChange}
          onAddComment={handleAddComment}
        />
      )}

      {showCreateForm && (
        <CreateTaskForm
          admins={admins}
          onClose={() => setShowCreateForm(false)}
          onSubmit={handleCreateTask}
        />
      )}
    </div>
  );
};

export default TaskDashboard;
