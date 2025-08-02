import { motion } from "framer-motion";
import {
  FiTrendingUp,
  FiFileText,
  FiCpu,
  FiGlobe,
  FiUsers,
  FiDatabase,
  FiBarChart2,
  FiCalendar,
  FiDownload,
  FiRefreshCw,
  FiSettings,
  FiMail,
  FiBell,
  FiHelpCircle,
  FiSearch,
} from "react-icons/fi";
import StatCard from "../../components/AdminComponents/StatCard";
import { Bar, Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { useSelector } from "react-redux";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {

  const { user } = useSelector((state) => state.auth);
  // Sample data for charts
  const trafficData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    datasets: [
      {
        label: "Visitors",
        data: [6500, 5900, 8000, 8100, 8600, 12500, 10100],
        borderColor: "rgba(99, 102, 241, 1)",
        backgroundColor: "rgba(99, 102, 241, 0.2)",
        tension: 0.3,
        fill: true,
      },
      {
        label: "Page Views",
        data: [12000, 11000, 15000, 14500, 16000, 21000, 19000],
        borderColor: "rgba(236, 72, 153, 1)",
        backgroundColor: "rgba(236, 72, 153, 0.2)",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const projectStatusData = {
    labels: ["Completed", "In Progress", "On Hold", "Pending"],
    datasets: [
      {
        label: "Projects",
        data: [12, 8, 3, 1],
        backgroundColor: [
          "rgba(16, 185, 129, 0.8)",
          "rgba(59, 130, 246, 0.8)",
          "rgba(245, 158, 11, 0.8)",
          "rgba(239, 68, 68, 0.8)",
        ],
        borderColor: [
          "rgba(16, 185, 129, 1)",
          "rgba(59, 130, 246, 1)",
          "rgba(245, 158, 11, 1)",
          "rgba(239, 68, 68, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const userDeviceData = {
    labels: ["Desktop", "Mobile", "Tablet"],
    datasets: [
      {
        data: [65, 30, 5],
        backgroundColor: [
          "rgba(99, 102, 241, 0.8)",
          "rgba(236, 72, 153, 0.8)",
          "rgba(16, 185, 129, 0.8)",
        ],
        borderColor: [
          "rgba(99, 102, 241, 1)",
          "rgba(236, 72, 153, 1)",
          "rgba(16, 185, 129, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const recentActivities = [
    {
      id: 1,
      action: "New project created",
      time: "2 mins ago",
      user: "John Doe",
      icon: <FiFileText />,
    },
    {
      id: 2,
      action: "Site published",
      time: "15 mins ago",
      user: "Jane Smith",
      icon: <FiGlobe />,
    },
    {
      id: 3,
      action: "AI credits purchased",
      time: "1 hour ago",
      user: "Alex Johnson",
      icon: <FiCpu />,
    },
    {
      id: 4,
      action: "User registered",
      time: "3 hours ago",
      user: "Sam Wilson",
      icon: <FiUsers />,
    },
    {
      id: 5,
      action: "Database backup",
      time: "5 hours ago",
      user: "System",
      icon: <FiDatabase />,
    },
  ];

  const upcomingTasks = [
    {
      id: 1,
      task: "Monthly report generation",
      due: "Tomorrow",
      priority: "Medium",
    },
    { id: 2, task: "Server maintenance", due: "In 2 days", priority: "High" },
    { id: 3, task: "Team meeting", due: "Friday", priority: "Low" },
    {
      id: 4,
      task: "Update documentation",
      due: "Next week",
      priority: "Medium",
    },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header with Welcome Message */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <motion.h1
            className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            Welcome back,{" "}
            <span className="text-indigo-600 dark:text-indigo-400">{ user?.name}</span>!
          </motion.h1>
          <motion.p
            className="text-gray-600 dark:text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Here's what's happening with your platform today.
          </motion.p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:focus:ring-indigo-600 dark:focus:border-indigo-600"
            />
          </div>
          <button className="p-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 relative">
            <FiBell />
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
          </button>
          <button className="p-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
            <FiMail />
          </button>
          <button className="p-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
            <FiSettings />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <StatCard
          icon={<FiTrendingUp className="text-green-500" />}
          title="Total Visits"
          value="12,345"
          change="+12%"
          isPositive={true}
        />
        <StatCard
          icon={<FiFileText className="text-blue-500" />}
          title="Projects"
          value="24"
          change="+3"
          isPositive={true}
        />
        <StatCard
          icon={<FiCpu className="text-purple-500" />}
          title="AI Credits"
          value="1,250"
          change="-320"
          isPositive={false}
        />
        <StatCard
          icon={<FiUsers className="text-orange-500" />}
          title="Active Users"
          value="48"
          change="+5"
          isPositive={true}
        />
      </motion.div>

      {/* Main Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Chart */}
        <motion.div
          className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Traffic Overview
            </h2>
            <div className="flex space-x-2">
              <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded-md">
                Week
              </button>
              <button className="px-3 py-1 text-xs bg-indigo-600 text-white rounded-md">
                Month
              </button>
              <button className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded-md">
                Year
              </button>
            </div>
          </div>
          <div className="h-80">
            <Line
              data={trafficData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                    labels: {
                      color: "#6B7280",
                    },
                  },
                },
                scales: {
                  x: {
                    grid: {
                      color: "rgba(229, 231, 235, 0.2)",
                    },
                    ticks: {
                      color: "#6B7280",
                    },
                  },
                  y: {
                    grid: {
                      color: "rgba(229, 231, 235, 0.2)",
                    },
                    ticks: {
                      color: "#6B7280",
                    },
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Project Status */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Project Status
            </h2>
            <FiBarChart2 className="text-gray-400" />
          </div>
          <div className="h-80">
            <Bar
              data={projectStatusData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  x: {
                    grid: {
                      display: false,
                    },
                    ticks: {
                      color: "#6B7280",
                    },
                  },
                  y: {
                    grid: {
                      color: "rgba(229, 231, 235, 0.2)",
                    },
                    ticks: {
                      color: "#6B7280",
                    },
                  },
                },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Secondary Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* User Devices */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            User Devices
          </h2>
          <div className="h-64">
            <Pie
              data={userDeviceData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "right",
                    labels: {
                      color: "#6B7280",
                    },
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Recent Activities
            </h2>
            <button className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0"
              >
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-300 mr-3">
                  {activity.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {activity.action}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {activity.user}
                  </p>
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap ml-2">
                  {activity.time}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Tasks */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Upcoming Tasks
            </h2>
            <button className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {upcomingTasks.map((task) => (
              <div
                key={task.id}
                className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {task.task}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Due: {task.due}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      task.priority === "High"
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        : task.priority === "Medium"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                        : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          <button className="flex flex-col items-center justify-center p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
            <FiUsers className="mb-2 text-xl" />
            <span className="text-sm">Add User</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
            <FiFileText className="mb-2 text-xl" />
            <span className="text-sm">New Project</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-green-50 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors">
            <FiDatabase className="mb-2 text-xl" />
            <span className="text-sm">Backup</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors">
            <FiGlobe className="mb-2 text-xl" />
            <span className="text-sm">Publish</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-orange-50 dark:bg-orange-900/30 rounded-lg text-orange-600 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-colors">
            <FiSettings className="mb-2 text-xl" />
            <span className="text-sm">Settings</span>
          </button>
        </div>
      </motion.div>

      {/* Help Section */}
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0 }}
      >
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Need help?
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Check our documentation or contact support
            </p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
              <FiHelpCircle />
              <span>Documentation</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              <FiMail />
              <span>Contact Support</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
