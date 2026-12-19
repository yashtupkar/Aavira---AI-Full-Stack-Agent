import { motion } from "framer-motion";

const StatCard = ({ icon, title, value, change, isPositive, iconClassName }) => {
  return (
    <motion.div
      className="bg-white min-w-50 dark:bg-zinc-900 rounded-xl p-4 border border-gray-200 dark:border-zinc-800 hover:shadow transition-shadow duration-300"
      whileHover={{ y: -2 }}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg ${
              iconClassName ||
              "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
            }`}
          >
            {icon}
          </div>
          <p className="text-xl  text-gray-900 dark:text-white mt-1">{value}</p>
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
        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {title}
        </h3>
      </div>
    </motion.div>
  );
};

export default StatCard;

// import { motion } from "framer-motion";

// const StatCard = ({
//   icon,
//   title,
//   value,
//   change,
//   isPositive,
//   iconClassName,
// }) => {
//   return (
//     <motion.div
//       className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-gray-200 dark:border-zinc-800 hover:shadow-sm transition-all duration-200"
//       whileHover={{ y: -1 }}
//     >
//       <div className="flex items-center justify-between mb-2.5">
//         <div
//           className={`p-2 rounded-lg ${
//             iconClassName ||
//             "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
//           }`}
//         >
//           {icon}
//         </div>

//         {change && (
//           <span
//             className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
//               isPositive
//                 ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400"
//                 : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
//             }`}
//           >
//             {change}
//           </span>
//         )}
//       </div>

//       <div>
//         <p className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
//           {value}
//         </p>
//         <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">
//           {title}
//         </h3>
//       </div>
//     </motion.div>
//   );
// };

// export default StatCard;