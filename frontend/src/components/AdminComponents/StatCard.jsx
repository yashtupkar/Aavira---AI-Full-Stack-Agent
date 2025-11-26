import { motion } from "framer-motion";

const StatCard = ({ icon, title, value, change, isPositive, iconClassName }) => {
  return (
    <motion.div
      className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800 hover:shadow-lg transition-shadow duration-300"
      whileHover={{ y: -2 }}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2.5 rounded-lg ${iconClassName || "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"}`}>
          {icon}
        </div>
        {change && (
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              isPositive 
                ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400" 
                : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
            }`}
          >
            {change}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
      </div>
    </motion.div>
  );
};

export default StatCard;
