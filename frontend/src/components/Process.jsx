
// import React from "react";
// import { motion } from "framer-motion";
// import { MessageSquareCode, Palette, Zap, Send } from "lucide-react";

// const steps = [
//   {
//     title: "Describe your idea in simple words",
//     description:
//       "Tell us what you want to build using natural language—no technical skills needed.",
//     icon: Palette,
//     color: "bg-blue-100 text-blue-600",
//     image:
//       "/assets/idea1.png",
//   },
//   {
//     title: "AI generates your first version instantly",
//     description:
//       "See your idea take shape as our AI builds a working prototype in seconds.",
//     icon: Zap,
//     color: "bg-purple-100 text-purple-600",
//     image:
//       "/assets/aiDev1.png",
//   },
//   {
//     title: "Refine and customize with AI assistance",
//     description:
//       "Interact with the editor to tweak designs, add features, and perfect your project.",
//     icon: MessageSquareCode,
//     color: "bg-green-100 text-green-600",
//     image:
//       "/assets/update1.png",
//   },
//   {
//     title: "Launch and share with the world",
//     description:
//       "Deploy your project instantly and collaborate with others effortlessly.",
//     icon: Send,
//     color: "bg-orange-100 text-orange-600",
//     image:
//       "/assets/deploy1.png",
//   },
// ];

// function Process() {
//   return (
//     <div className="min-h-screen overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black py-16 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-6xl mx-auto">
//         <h2 className=" text-3xl sm:text-3xl md:text-4xl lg:text-5xl text-center font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
//           How Devplex Works
//         </h2>
//         <p className="text-gray-400 mb-8 md:mb-16 text-sm md:text-base text-center ">
//           Devplex crafts your product from concept to code in four bold steps.
//         </p>

//         <div className="space-y-12 md:space-y-24">
//           {steps.map((step, index) => (
//             <motion.div
//               key={index}
//               initial={{ opacity: 0, y: 40 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               viewport={{ once: true }}
//               transition={{ duration: 0.6, delay: index * 0.2 }}
//               className="relative"
//             >
//               <div
//                 className={`flex flex-col md:flex-row items-center ${
//                   index % 2 !== 0 ? "md:flex-row-reverse" : ""
//                 } gap-6 md:gap-12`}
//               >
//                 {/* Text Content */}
//                 <div className="w-full md:w-1/2">
//                   <div className="flex  gap-2 md:gap-0 items-center mb-4 w-full">
//                     <div
//                       className={`w-12 h-12 rounded-full ${step.color} flex items-center justify-center shadow-lg`}
//                     >
//                       <step.icon className="w-6 h-6" />
//                     </div>
//                     <h3 className="text-xl md:text-2xl w-[75%] md:w-full font-semibold text-white ml-2 md:ml-4">
//                       {step.title}
//                     </h3>
//                   </div>
//                   <p className="text-gray-300 text-sm  md:text-lg leading-relaxed">
//                     {step.description}
//                   </p>
//                 </div>

//                 {/* Image Content */}
//                 <motion.div
//                   className="md:w-1/2"
//                   initial={{ opacity: 0, x: index % 2 === 0 ? 40 : -40 }}
//                   whileInView={{ opacity: 1, x: 0 }}
//                   transition={{ duration: 0.6, delay: 0.3 }}
//                 >
//                   <div className="relative rounded-xl overflow-hidden shadow-2xl">
//                     <img
//                       src={step.image}
//                       alt={step.title}
//                       className="w-full h-72 object-contain bg-white"
//                     />
//                   </div>
//                 </motion.div>
//               </div>

//               {index < steps.length - 1 && (
//                 <div className="absolute left-1/2 transform -translate-x-1/2 mt-16 h-16 w-px bg-gray-700" />
//               )}
//             </motion.div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Process;
// import React from "react";
// import { motion } from "framer-motion";
// import { MessageSquareCode, Palette, Zap, Send } from "lucide-react";

// const steps = [
//   {
//     title: "Describe your idea",
//     description:
//       "Tell us what you want to build using natural language—no technical skills needed.",
//     icon: Palette,
//     color: "bg-gradient-to-br from-blue-500 to-cyan-400",
//     borderColor: "border-blue-400",
//     image: "/assets/idea1.png",
//   },
//   {
//     title: "AI generates instantly",
//     description:
//       "See your idea take shape as our AI builds a working prototype in seconds.",
//     icon: Zap,
//     color: "bg-gradient-to-br from-purple-500 to-pink-500",
//     borderColor: "border-purple-400",
//     image: "/assets/aiDev1.png",
//   },
//   {
//     title: "Refine with AI",
//     description:
//       "Interact with the editor to tweak designs, add features, and perfect your project.",
//     icon: MessageSquareCode,
//     color: "bg-gradient-to-br from-emerald-500 to-teal-400",
//     borderColor: "border-emerald-400",
//     image: "/assets/update1.png",
//   },
//   {
//     title: "Launch & share",
//     description:
//       "Deploy your project instantly and collaborate with others effortlessly.",
//     icon: Send,
//     color: "bg-gradient-to-br from-amber-500 to-orange-400",
//     borderColor: "border-amber-400",
//     image: "/assets/deploy1.png",
//   },
// ];

// function Process() {
//   return (
//     <div className="relative min-h-screen overflow-hidden bg-gray-950 py-20 px-4 sm:px-6 lg:px-8">
//       {/* Floating gradient dots */}
//       <div className="absolute inset-0 overflow-hidden opacity-15">
//         {[...Array(30)].map((_, i) => (
//           <motion.div
//             key={i}
//             animate={{
//               x: [0, Math.random() * 100 - 50],
//               y: [0, Math.random() * 100 - 50],
//             }}
//             transition={{
//               duration: 10 + Math.random() * 20,
//               repeat: Infinity,
//               repeatType: "reverse",
//               ease: "easeInOut",
//             }}
//             className="absolute rounded-full"
//             style={{
//               background: `radial-gradient(circle, ${
//                 ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"][i % 4]
//               }, transparent)`,
//               width: `${Math.random() * 300 + 100}px`,
//               height: `${Math.random() * 300 + 100}px`,
//               left: `${Math.random() * 100}%`,
//               top: `${Math.random() * 100}%`,
//               filter: "blur(40px)",
//             }}
//           />
//         ))}
//       </div>

//       <div className="relative max-w-7xl mx-auto">
//         {/* Header */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.8 }}
//           viewport={{ once: true, margin: "-100px" }}
//           className="text-center mb-20"
//         >
//           <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-gray-800/50 border border-gray-700 mb-6">
//             <span className="text-sm font-medium text-cyan-400">Process</span>
//           </div>
//           <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
//             How Devplex Works
//           </h2>
//           <p className="text-lg text-gray-400 max-w-2xl mx-auto">
//             From concept to code in four simple, powerful steps.
//           </p>
//         </motion.div>

//         {/* Steps */}
//         <div className="relative grid gap-16 md:gap-24">
//           {/* Vertical connecting line */}
        

//           {steps.map((step, index) => (
//             <motion.div
//               key={index}
//               initial={{ opacity: 0, y: 40 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               viewport={{ once: true, margin: "-100px" }}
//               transition={{ duration: 0.6, delay: index * 0.15 }}
//               className="relative group"
//             >
//               <div
//                 className={`flex flex-col md:flex-row items-center ${
//                   index % 2 !== 0 ? "md:flex-row-reverse" : ""
//                 } gap-8 md:gap-12`}
//               >
//                 {/* Text Content */}
//                 <div className="w-full md:w-full  relative z-10">
//                   <motion.div
//                     initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
//                     whileInView={{ opacity: 1, x: 0 }}
//                     transition={{ duration: 0.5, delay: 0.3 }}
//                     viewport={{ once: true }}
//                     className="flex flex-col items-center"
//                   >
//                     {/* Step indicator */}
//                     <div className="flex items-center mb-6">
//                       <div
//                         className={`flex items-center justify-center w-32 h-32 rounded-3xl ${step.color} shadow-lg`}
//                       >
//                         <span className="text-white font-extrabold text-8xl ">
//                           {index + 1}
//                         </span>
//                       </div>
                     
//                     </div>

//                     {/* Content */}
//                     <motion.h3
//                       initial={{ opacity: 0, y: 10 }}
//                       whileInView={{ opacity: 1, y: 0 }}
//                       transition={{ duration: 0.5, delay: 0.2 }}
//                       viewport={{ once: true }}
//                       className="text-2xl md:text-3xl font-bold text-white mb-3"
//                     >
//                       {step.title}
//                     </motion.h3>
//                     <motion.p
//                       initial={{ opacity: 0 }}
//                       whileInView={{ opacity: 1 }}
//                       transition={{ duration: 0.5, delay: 0.4 }}
//                       viewport={{ once: true }}
//                       className="text-gray-400 text-lg text-center leading-relaxed mb-6"
//                     >
//                       {step.description}
//                     </motion.p>
//                     <motion.div
//                       initial={{ opacity: 0 }}
//                       whileInView={{ opacity: 1 }}
//                       transition={{ duration: 0.5, delay: 0.6 }}
//                       viewport={{ once: true }}
//                       className="flex"
//                     >
                     
//                     </motion.div>
//                   </motion.div>
//                 </div>

//                 {/* Image Content */}
//                 <motion.div
//                   className="w-full md:w-1/3 relative"
//                   initial={{ opacity: 0, x: index % 2 === 0 ? 40 : -40 }}
//                   whileInView={{ opacity: 1, x: 0 }}
//                   transition={{ duration: 0.6, delay: 0.3 }}
//                   viewport={{ once: true }}
//                 >
//                   <div className="relative">
//                     {/* Glow effect */}
//                     <div
//                       className={`absolute -inset-4 rounded-3xl ${step.color.replace(
//                         "bg-",
//                         "bg-"
//                       )} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`}
//                     />
//                     {/* Image container */}
//                     <div
//                       className={`relative rounded-2xl overflow-hidden border ${step.borderColor} border-opacity-30 bg-white   transition-all duration-500 group-hover:shadow-lg group-hover:shadow-cyan-500/10`}
//                     >
//                       <img
//                         src={step.image}
//                         alt={step.title}
//                         className="w-full h-80 object-contain relative z-0 transition-transform duration-500 group-hover:scale-[1.02]"
//                       />
//                     </div>
//                   </div>
//                 </motion.div>
//               </div>
//             </motion.div>
//           ))}
//         </div>

      
//       </div>
//     </div>
//   );
// }

// export default Process;


import React from "react";
import { motion } from "framer-motion";
import { MessageSquareCode, Palette, Zap, Send } from "lucide-react";

const steps = [
  {
    title: "Describe your idea",
    description:
      "Tell us what you want to build using natural language—no technical skills needed.",
    icon: Palette,
    color: "bg-gradient-to-br from-blue-500 to-cyan-400",
    borderColor: "border-blue-400",
    image: "/assets/idea1.png",
  },
  {
    title: "AI generates instantly",
    description:
      "See your idea take shape as our AI builds a working prototype in seconds.",
    icon: Zap,
    color: "bg-gradient-to-br from-purple-500 to-pink-500",
    borderColor: "border-purple-400",
    image: "/assets/aiDev1.png",
  },
  {
    title: "Refine with AI",
    description:
      "Interact with the editor to tweak designs, add features, and perfect your project.",
    icon: MessageSquareCode,
    color: "bg-gradient-to-br from-emerald-500 to-teal-400",
    borderColor: "border-emerald-400",
    image: "/assets/update1.png",
  },
  {
    title: "Launch & share",
    description:
      "Deploy your project instantly and collaborate with others effortlessly.",
    icon: Send,
    color: "bg-gradient-to-br from-amber-500 to-orange-400",
    borderColor: "border-amber-400",
    image: "/assets/deploy1.png",
  },
];

function Process() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 py-20 px-4 sm:px-6 lg:px-8">
      {/* Floating gradient dots */}
      <div className="absolute inset-0 overflow-hidden opacity-15 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              x: [0, Math.random() * 100 - 50],
              y: [0, Math.random() * 100 - 50],
            }}
            transition={{
              duration: 10 + Math.random() * 20,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}
            className="absolute rounded-full"
            style={{
              background: `radial-gradient(circle, ${
                ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"][i % 4]
              }, transparent)`,
              width: `${Math.random() * 300 + 100}px`,
              height: `${Math.random() * 300 + 100}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              filter: "blur(40px)",
            }}
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, margin: "-100px" }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-gray-700 mb-6 backdrop-blur-sm">
            <span className="text-sm font-medium text-cyan-400">Process</span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent tracking-tight">
            How Devplex Works
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            From concept to code in four simple, powerful steps.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative grid gap-20 md:gap-24">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="relative group"
            >
              <div
                className={`flex flex-col md:flex-row items-center ${
                  index % 2 !== 0 ? "md:flex-row-reverse" : ""
                } gap-10 md:gap-16`}
              >
                {/* Text Content */}
                <div className="w-full md:w-1/2 relative z-10">
                  <motion.div
                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    viewport={{ once: true }}
                    className="flex flex-col items-center md:items-start"
                  >
                    {/* Step indicator */}
                    <div className="flex items-center mb-6">
                      <div
                        className={`flex items-center justify-center md:w-32 w-16 h-16 md:h-32 rounded-3xl ${step.color} shadow-xl border border-white/20 backdrop-blur-md bg-white/10`}
                      >
                        <span className="text-white font-extrabold text-2xl md:text-5xl">
                          {index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <motion.h3
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                      viewport={{ once: true }}
                      className="text-3xl md:text-4xl font-semibold text-white mb-3 tracking-tight"
                    >
                      {step.title}
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                      viewport={{ once: true }}
                      className="text-gray-300 text-lg text-center md:text-start leading-relaxed max-w-xl"
                    >
                      {step.description}
                    </motion.p>
                  </motion.div>
                </div>

                {/* Image Content */}
                <motion.div
                  className="w-full md:w-1/2 relative"
                  initial={{ opacity: 0, x: index % 2 === 0 ? 40 : -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  viewport={{ once: true }}
                >
                  <div className="relative">
                    {/* Glow effect */}
                    <div
                      className={`absolute -inset-4 rounded-3xl ${step.color.replace(
                        "bg-",
                        "bg-"
                      )} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`}
                    />
                    {/* Image container */}
                    <div
                      className={`relative rounded-2xl overflow-hidden border bg-white border-opacity-20  backdrop-blur-md transition-all duration-500 group-hover:shadow-xl group-hover:shadow-cyan-400/20`}
                    >
                      <img
                        src={step.image}
                        alt={step.title}
                        className="w-full h-80 object-contain relative z-0 transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Process;
