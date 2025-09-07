// import React from "react";
// import { motion } from "framer-motion";
// import {
//   Zap,
//   DollarSign,
//   Clock,
//   Lightbulb,
//   Shield,
//   HeadsetIcon,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";


// function Feature() {
//   const navigate = useNavigate();
//   return (
//     <div className="min-h-screen bg-black px-4 py-12 md:py-20 text-white">
//       <div className="max-w-6xl mx-auto">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           className="text-center mb-12"
//         >
//           {" "}
//           <motion.div
//             initial={{ scale: 0.9 }}
//             whileInView={{ scale: 1 }}
//             transition={{ duration: 0.5 }}
//             viewport={{ once: true }}
//             className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-sm"
//           >
//             <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
//               Our Features
//             </span>
//           </motion.div>
//           <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent tracking-tight">
//             Supercharge Your Workflow
//           </h1>
//           <p className="text-gray-400 text-sm sm:text-lg  max-w-3xl mx-auto mb-6">
//             Devplex AI helps you design, develop, and deploy web apps at
//             lightning speed using powerful AI-driven tools and automation.
//           </p>
//           <p className="text-gray-400 text-sm sm:text-lg  max-w-3xl mx-auto mb-12">
//             Reduce time-to-market by 90% with our expert workflows, smart
//             templates, and 24/7 AI co-pilot built for modern developers and
//             teams.
//           </p>
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
//             {[
//               {
//                 icon: <Zap className="w-6 h-6 text-indigo-400" />,
//                 title: "90% Faster",
//                 subtitle:
//                   "Launch your product 90% faster with AI-driven workflows.",
//                 bgColor: "bg-indigo-900/40",
//               },
//               {
//                 icon: <DollarSign className="w-6 h-6 text-green-400" />,
//                 title: "50% Cheaper",
//                 subtitle: "Cut development costs by over half.",
//                 bgColor: "bg-green-900/40",
//               },
//               {
//                 icon: <Clock className="w-6 h-6 text-yellow-400" />,
//                 title: "Instant Start",
//                 subtitle: "Go from idea to build in minutes.",
//                 bgColor: "bg-yellow-900/40 from-purple-500/30 to-gray-900/60",
//               },
//             ].map((feature, index) => (
//               <motion.div
//                 key={index}
//                 whileHover={{ scale: 1.02 }}
//                 transition={{ type: "spring", stiffness: 300 }}
//                 className="bg-gradient-to-br  backdrop-blur-md border-gray-800 rounded-2xl  flex flex-col items-center p-6 shadow-lg"
//               >
//                 <div
//                   className={`${feature.bgColor} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}
//                 >
//                   {feature.icon}
//                 </div>
//                 <div className="flex flex-col items-center">
//                   <h3 className="text-xl font-bold  text-white">
//                     {feature.title}
//                   </h3>
//                   <p className="text-gray-400">{feature.subtitle}</p>
//                 </div>
//               </motion.div>
//             ))}
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
//             {[
//               {
//                 icon: <Lightbulb className="w-6 h-6 text-blue-400" />,
//                 title: "AI-Powered Coding",
//                 subtitle:
//                   "Code smarter, not harder, with intelligent AI agents.",
//               },
//               {
//                 icon: <Shield className="w-6 h-6 text-purple-400" />,
//                 title: "Enterprise Security",
//                 subtitle: " Built-in protection that scales with you.",
//               },
//               {
//                 icon: <HeadsetIcon className="w-6 h-6 text-red-400" />,
//                 title: "Dev Support",
//                 subtitle: "assisted help when you need it most.",
//               },
//             ].map((feature, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 whileHover={{ scale: 1.02 }}
//                 transition={{ type: "spring", stiffness: 300 }}
//                 className="bg-gray-900 border hover:bg-gray-800 border-gray-800 rounded-2xl flex flex-col items-center p-6 shadow-lg hover:shadow-xl transition-shadow"
//               >
//                 <div
//                   className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
//                     feature.icon.props.className?.includes("blue")
//                       ? "bg-blue-900/40"
//                       : feature.icon.props.className?.includes("purple")
//                       ? "bg-purple-900/40"
//                       : "bg-red-900/40"
//                   }`}
//                 >
//                   {feature.icon}
//                 </div>
//                 <div className="flex flex-col items-center">
//                   <h3 className="text-xl font-bold  text-white">
//                     {feature.title}
//                   </h3>
//                   <p className="text-gray-400">{feature.subtitle}</p>
//                 </div>
//               </motion.div>
//             ))}
//           </div>
//           <div className="flex flex-col md:flex-row items-center justify-center gap-4">
//             <motion.a
//               whileHover={{ scale: 1.02 }}
//               whileTap={{ scale: 0.98 }}
//               href="#"
//               className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
//             >
//               Start Now
//             </motion.a>
//             <motion.button
//               whileHover={{ scale: 1.02 }}
//               whileTap={{ scale: 0.98 }}
//               onClick={() => {
//                 navigate("/pricing");
//               }}
//               className="bg-white/10 text-white px-8 py-3 rounded-lg font-medium hover:bg-white/20 transition-colors border border-white/20"
//             >
//               Upgrade
//             </motion.button>
//           </div>
//           <motion.p
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.6 }}
//             className="text-gray-500 mt-8"
//           >
//             Free forever for solo devs • No credit card needed • Built to scale
//             with you
//           </motion.p>
//         </motion.div>
//       </div>
//     </div>
//   );
// }

// export default Feature;
import React from "react";
import { motion } from "framer-motion";
import {
  Zap,
  DollarSign,
  Clock,
  Lightbulb,
  Shield,
  HeadsetIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function Feature() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-white dark:bg-black px-4 py-12 md:py-20 text-gray-900 dark:text-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 dark:bg-white/5 border border-gray-200 dark:border-white/10 mb-6 backdrop-blur-sm"
          >
            <span className="text-sm font-medium bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
              Our Features
            </span>
          </motion.div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-gray-900 dark:from-white via-cyan-600 dark:via-cyan-200 to-gray-900 dark:to-white bg-clip-text text-transparent tracking-tight">
            Supercharge Your Workflow
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-lg max-w-3xl mx-auto mb-6">
            Devplex AI helps you design, develop, and deploy web apps at
            lightning speed using powerful AI-driven tools and automation.
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-lg max-w-3xl mx-auto mb-12">
            Reduce time-to-market by 90% with our expert workflows, smart
            templates, and 24/7 AI co-pilot built for modern developers and
            teams.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[
              {
                icon: <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
                title: "90% Faster",
                subtitle:
                  "Launch your product 90% faster with AI-driven workflows.",
                bgColor: "bg-indigo-100 dark:bg-indigo-900/40",
              },
              {
                icon: <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />,
                title: "50% Cheaper",
                subtitle: "Cut development costs by over half.",
                bgColor: "bg-green-100 dark:bg-green-900/40",
              },
              {
                icon: <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />,
                title: "Instant Start",
                subtitle: "Go from idea to build in minutes.",
                bgColor: "bg-yellow-100 dark:bg-yellow-900/40",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-gradient-to-br from-white/50 dark:from-purple-500/30 to-white/80 dark:to-gray-900/60 backdrop-blur-md border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col items-center p-6 shadow-lg"
              >
                <div
                  className={`${feature.bgColor} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}
                >
                  {feature.icon}
                </div>
                <div className="flex flex-col items-center">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{feature.subtitle}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: <Lightbulb className="w-6 h-6 text-blue-600 dark:text-blue-400" />,
                title: "AI-Powered Coding",
                subtitle:
                  "Code smarter, not harder, with intelligent AI agents.",
              },
              {
                icon: <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />,
                title: "Enterprise Security",
                subtitle: " Built-in protection that scales with you.",
              },
              {
                icon: <HeadsetIcon className="w-6 h-6 text-red-600 dark:text-red-400" />,
                title: "Dev Support",
                subtitle: "assisted help when you need it most.",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col items-center p-6 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                    feature.icon.props.className?.includes("blue")
                      ? "bg-blue-100 dark:bg-blue-900/40"
                      : feature.icon.props.className?.includes("purple")
                      ? "bg-purple-100 dark:bg-purple-900/40"
                      : "bg-red-100 dark:bg-red-900/40"
                  }`}
                >
                  {feature.icon}
                </div>
                <div className="flex flex-col items-center">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{feature.subtitle}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            {/* <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href="#"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Start Now
            </motion.a> */}
            {/* <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                navigate("/pricing");
              }}
              className="bg-white/10 dark:bg-white/10 hover:bg-white/20 dark:hover:bg-white/20 text-gray-900 dark:text-white px-8 py-3 rounded-lg font-medium transition-colors border border-gray-300 dark:border-white/20"
            >
              Upgrade
            </motion.button> */}
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-500 dark:text-gray-500 mt-8"
          >
            Free forever for solo devs • No credit card needed • Built to scale
            with you
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

export default Feature;