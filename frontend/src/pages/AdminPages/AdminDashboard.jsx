import { motion } from "framer-motion";
import {
  TrendingUp,
  FileText,
  Cpu,
  Globe,
  Users,
  Database,
  BarChart2,
  Calendar,
  Download,
  RefreshCw,
  Settings,
  Mail,
  Bell,
  HelpCircle,
  Search,
  ArrowUpRight,
  Clock
} from "lucide-react";
import StatCard from "../../components/AdminComponents/StatCard";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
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
        borderColor: "#6366f1", // Indigo 500
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#6366f1",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 4,
      },
      {
        label: "Page Views",
        data: [12000, 11000, 15000, 14500, 16000, 21000, 19000],
        borderColor: "#ec4899", // Pink 500
        backgroundColor: "rgba(236, 72, 153, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#ec4899",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 4,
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
          "#10b981", // Emerald 500
          "#3b82f6", // Blue 500
          "#f59e0b", // Amber 500
          "#ef4444", // Red 500
        ],
        borderRadius: 6,
        borderWidth: 0,
      },
    ],
  };

  const userDeviceData = {
    labels: ["Desktop", "Mobile", "Tablet"],
    datasets: [
      {
        data: [65, 30, 5],
        backgroundColor: [
          "#6366f1", // Indigo 500
          "#ec4899", // Pink 500
          "#10b981", // Emerald 500
        ],
        borderWidth: 0,
      },
    ],
  };

  const recentActivities = [
    {
      id: 1,
      action: "New project created",
      time: "2 mins ago",
      user: "John Doe",
      icon: <FileText size={16} />,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-500/10",
    },
    {
      id: 2,
      action: "Site published",
      time: "15 mins ago",
      user: "Jane Smith",
      icon: <Globe size={16} />,
      color: "text-green-500 bg-green-50 dark:bg-green-500/10",
    },
    {
      id: 3,
      action: "AI credits purchased",
      time: "1 hour ago",
      user: "Alex Johnson",
      icon: <Cpu size={16} />,
      color: "text-purple-500 bg-purple-50 dark:bg-purple-500/10",
    },
    {
      id: 4,
      action: "User registered",
      time: "3 hours ago",
      user: "Sam Wilson",
      icon: <Users size={16} />,
      color: "text-orange-500 bg-orange-50 dark:bg-orange-500/10",
    },
    {
      id: 5,
      action: "Database backup",
      time: "5 hours ago",
      user: "System",
      icon: <Database size={16} />,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10",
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

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            family: "'Inter', sans-serif",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        padding: 12,
        titleFont: {
          size: 13,
          family: "'Inter', sans-serif",
        },
        bodyFont: {
          size: 12,
          family: "'Inter', sans-serif",
        },
        cornerRadius: 8,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 11,
            family: "'Inter', sans-serif",
          },
        },
      },
      y: {
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 11,
            family: "'Inter', sans-serif",
          },
          padding: 10,
        },
      },
    },
  };

  return (
    <AdminPageLayout
      title={`Welcome back, ${user?.name || 'Admin'}!`}
      subtitle="Here's what's happening with your platform today."
      actions={
        <div className="flex gap-3">
           <button className="p-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shadow-sm">
              <RefreshCw size={18} />
           </button>
           <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm font-medium shadow-sm shadow-indigo-200 dark:shadow-none">
              <Download size={18} />
              <span>Export Report</span>
           </button>
        </div>
      }
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<TrendingUp size={24} />}
          title="Total Visits"
          value="12,345"
          change="+12%"
          isPositive={true}
        />
        <StatCard
          icon={<FileText size={24} />}
          title="Projects"
          value="24"
          change="+3"
          isPositive={true}
        />
        <StatCard
          icon={<Cpu size={24} />}
          title="AI Credits"
          value="1,250"
          change="-320"
          isPositive={false}
        />
        <StatCard
          icon={<Users size={24} />}
          title="Active Users"
          value="48"
          change="+5"
          isPositive={true}
        />
      </div>

      {/* Main Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Traffic Chart */}
        <motion.div
          className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Traffic Overview
            </h2>
            <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
              <button className="px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-md transition-colors">
                Week
              </button>
              <button className="px-3 py-1 text-xs font-medium bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm rounded-md transition-colors">
                Month
              </button>
              <button className="px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-md transition-colors">
                Year
              </button>
            </div>
          </div>
          <div className="h-80 w-full">
            <Line data={trafficData} options={chartOptions} />
          </div>
        </motion.div>

        {/* Project Status */}
        <motion.div
          className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Project Status
            </h2>
            <BarChart2 className="text-gray-400" size={20} />
          </div>
          <div className="h-80 w-full">
            <Bar
              data={projectStatusData}
              options={{
                ...chartOptions,
                scales: {
                  x: { display: false },
                  y: { display: false },
                },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Secondary Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {/* User Devices */}
        <motion.div
          className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            User Devices
          </h2>
          <div className="h-64 flex justify-center">
            <Pie
              data={userDeviceData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "right",
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                      font: { size: 12 },
                    },
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Activities
            </h2>
            <button className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
              View All
            </button>
          </div>
          <div className="space-y-6">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4">
                <div className={`p-2 rounded-lg ${activity.color}`}>
                  {activity.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {activity.action}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {activity.user}
                  </p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {activity.time}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Tasks */}
        <motion.div
          className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upcoming Tasks
            </h2>
            <button className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {upcomingTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-lg border border-gray-100 dark:border-zinc-800"
              >
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    {task.task}
                  </p>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full ${
                      task.priority === "High"
                        ? "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                        : task.priority === "Medium"
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400"
                        : "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <Clock size={12} className="mr-1.5" />
                  Due: {task.due}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 shadow-sm mt-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[
            { icon: Users, label: "Add User", color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-400" },
            { icon: FileText, label: "New Project", color: "text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400" },
            { icon: Database, label: "Backup", color: "text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400" },
            { icon: Globe, label: "Publish", color: "text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400" },
            { icon: Settings, label: "Settings", color: "text-orange-600 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-400" },
          ].map((action, index) => (
            <button
              key={index}
              className="flex flex-col items-center justify-center p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all group border border-transparent hover:border-gray-200 dark:hover:border-zinc-700"
            >
              <div className={`p-3 rounded-full mb-3 transition-transform group-hover:scale-110 ${action.color}`}>
                <action.icon size={20} />
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </AdminPageLayout>
  );
};

export default AdminDashboard;
