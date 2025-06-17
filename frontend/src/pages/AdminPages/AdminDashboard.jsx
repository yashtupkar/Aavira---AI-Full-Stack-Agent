import { motion } from "framer-motion";

import { FiTrendingUp, FiFileText, FiCpu, FiGlobe } from "react-icons/fi";
import StatCard from "../../components/AdminComponents/StatCard";

const AdminDashboard = () => {

  return (
    <div className="space-y-6">
      <motion.h1
        className="text-2xl font-bold"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        Dashboard
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
          icon={<FiGlobe className="text-orange-500" />}
          title="Published Sites"
          value="15"
          change="+2"
          isPositive={true}
        />
      </div>

      <motion.div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-semibold mb-4">Traffic Overview</h2>
        <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
          <p className="text-gray-400">Chart will be displayed here</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
