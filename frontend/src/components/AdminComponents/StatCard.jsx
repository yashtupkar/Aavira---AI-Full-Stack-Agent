import { motion } from "framer-motion";

const StatCard = ({ icon, title, value, change, isPositive }) => {
  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-opacity-20 bg-indigo-100 dark:bg-indigo-900/50">
          {icon}
        </div>
        <span
          className={`text-sm ${
            isPositive ? "text-green-500" : "text-red-500"
          }`}
        >
          {change}
        </span>
      </div>
      <h3 className="text-gray-500 dark:text-gray-400 text-sm mt-2">{title}</h3>
      <p className="text-2xl font-semibold mt-1">{value}</p>
    </motion.div>
  );
};

export default StatCard;
