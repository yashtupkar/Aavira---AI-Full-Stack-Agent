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
  Clock,
  AlertTriangle,
  CreditCard
} from "lucide-react";
import StatCard from "../../components/AdminComponents/StatCard";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import { Bar, Line, Pie, Doughnut } from "react-chartjs-2";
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

import axios from "axios";
import ModelUsageGraph from "../../components/AdminComponents/ModelUsageGraph";
import React, { useState, useEffect } from "react";
import { format } from "date-fns";

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const token = localStorage.getItem("token");

  const [tokenStats, setTokenStats] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
        setLoading(true);
        const [tokenRes, dashboardRes] = await Promise.all([
            axios.get(`${apiURL}/api/admin/token-usage/stats`, {
                headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(`${apiURL}/api/admin/dashboard/stats`, {
                headers: { Authorization: `Bearer ${token}` },
            })
        ]);

        if (tokenRes.data.success) {
            setTokenStats(tokenRes.data.data);
        }
        if (dashboardRes.data.success) {
            setDashboardData(dashboardRes.data.data);
        }
    } catch (error) {
        console.error("Error fetching dashboard data:", error);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [apiURL, token]);


  // Prepare Traffic Data
  const trafficData = {
    labels: dashboardData?.charts?.traffic?.labels || [],
    datasets: [
      {
        label: "New User Registrations",
        data: dashboardData?.charts?.traffic?.data || [],
        borderColor: "#6366f1", // Indigo 500
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#6366f1",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };
  
  // Prepare Revenue Data
  const revenueData = {
    labels: dashboardData?.charts?.revenue?.labels || [],
    datasets: [
      {
        label: "Revenue (INR)",
        data: dashboardData?.charts?.revenue?.data || [],
        borderColor: "#10b981", // Emerald 500
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#10b981",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  // Prepare Subscription Data
  const subDataRaw = dashboardData?.charts?.subscriptions || { free: 0, starter: 0, business: 0, enterprise: 0 };
  const subscriptionData = {
      labels: Object.keys(subDataRaw).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
      datasets: [
          {
              data: Object.values(subDataRaw),
              backgroundColor: [
                  "#94a3b8", // Free - Gray
                  "#6366f1", // Starter - Indigo
                  "#f59e0b", // Business - Amber
                  "#ec4899", // Enterprise - Pink
              ],
              borderWidth: 0,
          }
      ]
  };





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
        titleFont: { size: 13, family: "'Inter', sans-serif" },
        bodyFont: { size: 12, family: "'Inter', sans-serif" },
        cornerRadius: 8,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { font: { size: 11, family: "'Inter', sans-serif" } },
      },
      y: {
        grid: { color: "rgba(0, 0, 0, 0.05)", drawBorder: false },
        ticks: { font: { size: 11, family: "'Inter', sans-serif" }, padding: 10 },
      },
    },
  };

  return (
    <AdminPageLayout
      title={`Welcome back, ${user?.name || "Admin"}!`}
      subtitle="Here's what's happening with your platform today."
      actions={
        <div className="flex gap-3">
          <button 
           onClick={fetchDashboardData}
           className="p-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shadow-sm">
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      }
    >
      {/* Stats Grid */}
      <div className="flex items-center flex-wrap gap-4">
        <StatCard
          icon={<Users size={24} />}
          title="Total Users"
          value={dashboardData?.cards?.totalUsers?.value?.toLocaleString() || "0"}
          change={`+${dashboardData?.cards?.totalUsers?.change || 0} this month`}
          isPositive={true}
        />
        <StatCard
          icon={<FileText size={24} />}
          title="Total Projects"
          value={dashboardData?.cards?.totalProjects?.value?.toLocaleString() || "0"}
          change={`+${dashboardData?.cards?.totalProjects?.change || 0} this month`}
          isPositive={true}
        />
        <StatCard
          icon={<Cpu size={24} />}
          title="Tokens Used (Today)"
          value={dashboardData?.cards?.tokensUsedToday?.value?.toLocaleString() || "0"}
          change="Daily Usage"
          isPositive={true} // Neutral/Informational
        />
        <StatCard
            icon={<Cpu size={24} />}
            title="Active Subscriptions"
            value={dashboardData?.cards?.subscriptions?.total?.toLocaleString() || "0"}
            change="Paid Users"
            isPositive={true}
        />
         <StatCard
          icon={<ActivityIcon value={dashboardData?.cards?.activeUsers?.value} />}
          title="Active Users (7d)"
          value={dashboardData?.cards?.activeUsers?.value?.toLocaleString() || "0"}
          change="Unique users"
          isPositive={true}
        />
      </div>
       {/* Quick Actions */}
      <motion.div
        className="rounded-xl p-4 mt-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h2 className="text-sm  text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="flex items-center  gap-4">
          {[
            {
              icon: CreditCard,
              label: "Refunds",
              link: "/admin/payments",
              color: "text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-400",
              badge: dashboardData?.cards?.pendingRefunds?.value
            },
            {
              icon: Users,
              label: "Add User",
              color:
                "text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-400",
            },
            {
              icon: FileText,
              label: "New Project",
              color:
                "text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400",
            },
            {
              icon: Database,
              label: "Backup",
              color:
                "text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400",
            },
            {
              icon: Settings,
              label: "Settings",
              color:
                "text-orange-600 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-400",
            },
          ].map((action, index) => (
            <button
              key={index}
              onClick={() => action.link && (window.location.href = action.link)}
              className="flex flex-col items-center justify-center py-2 px-4 rounded-lg bg-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-all group border border-transparent hover:border-gray-200 dark:hover:border-zinc-700 relative"
            >
              {action.badge > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-zinc-900">
                    {action.badge}
                  </span>
              )}
              
              <div className="flex items-center gap-2 justify-center">
              <action.icon size={14} />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {action.label}
              </span>
              </div>
            </button>
          ))}
        </div>
      </motion.div>



      {/* Main Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mt-4">

         {/* Model Usage Graph */}
        <motion.div
          className=" lg:col-span-2 "
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
             <ModelUsageGraph stats={tokenStats} loading={loading} />
        </motion.div>

        

        
        {/* Traffic/User Growth Chart */}
        <motion.div
          className=" bg-white h-fit dark:bg-zinc-900 rounded-xl p-4 border border-gray-200 dark:border-zinc-800 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              User Growth
            </h2>
          </div>
          <div className="h-64 w-full">
            <Line data={trafficData} options={chartOptions} />
          </div>
        </motion.div>

       
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          <motion.div
           className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-gray-200 dark:border-zinc-800 shadow-sm"
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.4 }}
         >
           <div className="flex justify-between items-center mb-4">
             <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
               Recent Admin Activities
             </h2>
           </div>
           <div className="space-y-4 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-zinc-700">
             {dashboardData?.recentActivities?.map((activity, index) => (
               <div key={index} className="flex items-start gap-4">
                 <div className={`p-2 rounded-lg 
                     ${activity.type === 'admin_action' ? 'text-orange-600 bg-orange-50 dark:bg-orange-500/10' : 'text-gray-600 bg-gray-50'}
                 `}>
                   {activity.type === 'admin_action' ? <Settings size={16} /> : <Users size={16} />}
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                     {activity.title}
                   </p>
                   <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                     {activity.description}
                   </p>
                 </div>
                 <span className="text-xs text-gray-400 whitespace-nowrap">
                    {format(new Date(activity.time), "MMM d, HH:mm")}
                 </span>
               </div>
             ))}
             {(!dashboardData?.recentActivities || dashboardData.recentActivities.length === 0) && (
                 <p className="text-sm text-gray-500 text-center py-4">No recent activities found.</p>
             )}
           </div>
         </motion.div>
      </div>




      


     
    </AdminPageLayout>
  );
};

const ActivityIcon = ({ value }) => {
    return <Users size={24} />
}

const IndianRupeeSymbol = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-indian-rupee"><path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5-10"/><path d="M6 13h3"/><path d="M9 13c6.627 0 12 5.373 12 12"/></svg>
);

export default AdminDashboard;
