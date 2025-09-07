
// import React from "react";


// import { motion } from "framer-motion";
// import { Code, Sparkles, Wand2, Rocket, BrainCircuit } from "lucide-react";

// const steps = [
//   {
//     title: "Describe Your Vision",
//     description:
//       "Simply tell us what you want to build in plain English. Our AI understands natural language and transforms your ideas into technical requirements.",
//     icon: Sparkles,
//     color: "from-blue-500 to-cyan-400",
//     features: [
//       "No technical knowledge required",
//       "Describe features, design preferences, and functionality",
//       "AI clarifies ambiguous requirements",
//     ],
//     visual: "idea",
//   },
//   {
//     title: "Instant AI Prototyping",
//     description:
//       "Watch as our AI generates a complete working prototype in seconds. The system selects optimal technologies and architecture for your project.",
//     icon: Wand2,
//     color: "from-purple-500 to-pink-500",
//     features: [
//       "Full-stack code generation",
//       "Automatic dependency management",
//       "Built-in best practices",
//     ],
//     visual: "ai",
//   },
//   {
//     title: "Interactive Refinement",
//     description:
//       "Collaborate with AI to refine every aspect. Make changes through conversation or directly edit the code with AI assistance.",
//     icon: BrainCircuit,
//     color: "from-emerald-500 to-teal-400",
//     features: [
//       "Real-time preview of changes",
//       "AI explains technical decisions",
//       "Automated testing and debugging",
//     ],
//     visual: "chat",
//   },
//   {
//     title: "Deploy & Collaborate",
//     description:
//       "One-click deployment to global infrastructure. Share your project with team members or the world with granular access controls.",
//     icon: Rocket,
//     color: "from-amber-500 to-orange-400",
//     features: [
//       "Instant cloud deployment",
//       "Team collaboration tools",
//       "Performance monitoring",
//     ],
//     visual: "deploy",
//   },
// ];



// const renderVisual = (step) => {
//   if (step.visual === "chat") {
//     return (
//       <motion.div
//         className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-gray-900 p-3 border border-gray-700"
//         initial={{ opacity: 0, y: 10 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//       >
//         {/* Header */}
//         <motion.div
//           className="flex items-center mb-3 pb-2 border-b border-gray-800"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.2 }}
//         >
//           <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
//           <div className="ml-2">
//             <div className="h-2 w-20 bg-gray-700 rounded mb-1" />
//             <div className="h-1 w-16 bg-gray-800 rounded" />
//           </div>
//           <div className="ml-auto flex space-x-2">
//             <div className="w-2 h-2 rounded-full bg-gray-700" />
//             <div className="w-2 h-2 rounded-full bg-gray-700" />
//             <div className="w-2 h-2 rounded-full bg-gray-700" />
//           </div>
//         </motion.div>

//         {/* Chat bubbles */}
//         <div className="space-y-3">
//           <motion.div
//             initial={{ opacity: 0, x: -20, scale: 0.9 }}
//             animate={{ opacity: 1, x: 0, scale: 1 }}
//             transition={{ type: "spring", stiffness: 500, damping: 30 }}
//             className="w-3/4 p-3 rounded-xl rounded-bl-none bg-gray-800/80 backdrop-blur-sm"
//           >
//             <div className="h-2 w-full bg-gray-600 rounded mb-1.5" />
//             <div className="h-2 w-2/3 bg-gray-600 rounded" />
//           </motion.div>

//           <motion.div
//             initial={{ opacity: 0, x: 20, scale: 0.9 }}
//             animate={{ opacity: 1, x: 0, scale: 1 }}
//             transition={{
//               type: "spring",
//               stiffness: 500,
//               damping: 30,
//               delay: 0.3,
//             }}
//             className="ml-auto w-3/4 p-3 rounded-xl rounded-br-none bg-gradient-to-r from-blue-600 to-cyan-500 shadow-md shadow-blue-500/20"
//           >
//             <div className="h-2 w-full bg-white/90 rounded mb-1.5" />
//             <div className="h-2 w-1/2 bg-white/90 rounded" />
//           </motion.div>

//           <motion.div
//             initial={{ opacity: 0, x: -20, scale: 0.9 }}
//             animate={{ opacity: 1, x: 0, scale: 1 }}
//             transition={{
//               type: "spring",
//               stiffness: 500,
//               damping: 30,
//               delay: 0.6,
//             }}
//             className="w-1/2 p-2 rounded-xl rounded-bl-none bg-gray-800/80 backdrop-blur-sm"
//           >
//             <div className="h-1.5 w-3/4 bg-gray-600 rounded" />
//           </motion.div>
//         </div>

//         {/* Input area */}
//         <motion.div
//           className="absolute bottom-3 left-3 right-3 p-2 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50"
//           initial={{ opacity: 0, y: 10 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.9 }}
//         >
//           <div className="flex items-center">
//             <div className="flex-1 h-8 bg-gray-700/50 rounded-lg border border-gray-700/50" />
//             <motion.div
//               className="ml-2 w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 flex items-center justify-center shadow-md shadow-blue-500/30"
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.95 }}
//             >
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 className="h-4 w-4 text-white"
//                 fill="none"
//                 viewBox="0 0 24 24"
//                 stroke="currentColor"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
//                 />
//               </svg>
//             </motion.div>
//           </div>
//         </motion.div>
//       </motion.div>
//     );
//   } else if (step.visual === "deploy") {
//     return (
//       <motion.div
//         className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-gray-900/90 border border-gray-800 flex items-center justify-center"
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ duration: 0.5 }}
//       >
//         <div className="text-center w-full p-6">
//           <motion.div
//             animate={{ rotate: 360 }}
//             transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
//             className="w-16 h-16 mx-auto mb-6 border-4 border-gray-800 border-t-blue-500 border-r-cyan-400 rounded-full"
//           />

//           <div className="relative h-3 w-full bg-gray-800 rounded-full overflow-hidden mb-4">
//             <motion.div
//               initial={{ width: 0 }}
//               animate={{ width: ["0%", "90%", "100%"] }}
//               transition={{ duration: 3, repeat: Infinity, repeatDelay: 0.5 }}
//               className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600"
//             />
//             <motion.div
//               className="absolute top-0 right-0 h-3 w-3 bg-cyan-400 rounded-full"
//               animate={{ opacity: [0, 1, 0] }}
//               transition={{ duration: 3, repeat: Infinity }}
//             />
//           </div>

//           <motion.div
//             className="flex justify-center space-x-2 mb-4"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.5 }}
//           >
//             {["US", "EU", "ASIA"].map((region, i) => (
//               <motion.div
//                 key={region}
//                 className="px-3 py-1 bg-gray-800 rounded-full text-xs text-cyan-400 flex items-center"
//                 initial={{ scale: 0 }}
//                 animate={{ scale: 1 }}
//                 transition={{ delay: 0.7 + i * 0.1, type: "spring" }}
//               >
//                 <div className="w-2 h-2 rounded-full bg-green-500 mr-1.5" />
//                 {region}
//               </motion.div>
//             ))}
//           </motion.div>

//           <motion.p
//             className="text-gray-400 text-sm"
//             animate={{ opacity: [0.6, 1, 0.6] }}
//             transition={{ duration: 3, repeat: Infinity }}
//           >
//             Deploying to global infrastructure...
//           </motion.p>
//         </div>

//         {/* Glow effect */}
//         <motion.div
//           className="absolute inset-0 pointer-events-none"
//           animate={{ opacity: [0.1, 0.15, 0.1] }}
//           transition={{ duration: 4, repeat: Infinity }}
//           style={{
//             background:
//               "radial-gradient(circle at center, rgba(56, 182, 255, 0.3) 0%, transparent 70%)",
//           }}
//         />
//       </motion.div>
//     );
//   } else if (step.visual === "ai") {
//     return (
//       <motion.div
//         className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-gray-900 border border-gray-800"
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ duration: 0.5 }}
//       >
//         {/* Terminal header */}
//         <div className="flex items-center px-4 py-2 bg-gray-800 border-b border-gray-800">
//           <div className="flex space-x-2">
//             <div className="w-3 h-3 rounded-full bg-red-500" />
//             <div className="w-3 h-3 rounded-full bg-yellow-500" />
//             <div className="w-3 h-3 rounded-full bg-green-500" />
//           </div>
//           <div className="mx-auto text-xs text-gray-400 font-medium">
//             AI Generator
//           </div>
//         </div>

//         {/* Code */}
//         <div className="absolute top-10 left-0 w-full h-[calc(100%-2.5rem)] p-4 font-mono text-sm overflow-hidden">
//           {Array.from({ length: 12 }).map((_, i) => (
//             <motion.div
//               key={i}
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               transition={{ delay: i * 0.08, duration: 0.3 }}
//               className="flex"
//             >
//               <span className="text-gray-600 w-8 inline-block">{i + 1}</span>
//               <span
//                 className={`${
//                   i % 4 === 0
//                     ? "text-blue-400"
//                     : i % 3 === 0
//                     ? "text-purple-400"
//                     : i % 2 === 0
//                     ? "text-cyan-400"
//                     : "text-gray-300"
//                 }`}
//               >
//                 {i % 4 === 0
//                   ? "function generateComponent() {"
//                   : i % 3 === 0
//                   ? `  return <div className="ai-generated">${
//                       i % 2 === 0 ? "Content" : "UI"
//                     }</div>`
//                   : i % 2 === 0
//                   ? "  // AI-powered magic happening here"
//                   : "}"}
//               </span>
//             </motion.div>
//           ))}

//           {/* Cursor */}
//           <motion.div
//             className="absolute left-12 bottom-4 w-2 h-5 bg-cyan-400"
//             animate={{ opacity: [0, 1, 0] }}
//             transition={{ duration: 1.5, repeat: Infinity }}
//           />
//         </div>

//         {/* Status bar */}
//         <motion.div
//           className="absolute bottom-0 left-0 right-0 h-6 bg-gray-800 border-t border-gray-800 flex items-center px-3 text-xs text-gray-500"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 1 }}
//         >
//           <div className="flex items-center">
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               className="h-3 w-3 text-green-500 mr-1"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M5 12h14"
//               />
//             </svg>
//             AI Thinking...
//           </div>
//           <div className="ml-auto">TypeScript</div>
//         </motion.div>

//         {/* Glow effect */}
//         <div className="absolute inset-0 pointer-events-none overflow-hidden">
//           <motion.div
//             className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-blue-500/10 blur-xl"
//             animate={{ scale: [1, 1.2, 1] }}
//             transition={{ duration: 5, repeat: Infinity }}
//           />
//         </div>
//       </motion.div>
//     );
//   } else {
//     return (
//       <motion.div
//         className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-gray-900 border border-gray-800"
//         initial={{ opacity: 0, scale: 0.95 }}
//         animate={{ opacity: 1, scale: 1 }}
//         whileHover={{ scale: 1.02 }}
//         transition={{ type: "spring", stiffness: 400, damping: 20 }}
//       >
//         <div className="absolute inset-0 flex items-center justify-center">
//           <div className="text-center p-4">
//             <motion.div
//               className="w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20"
//               animate={{
//                 rotate: [0, 5, -5, 0],
//                 y: [0, -5, 0],
//               }}
//               transition={{
//                 duration: 4,
//                 repeat: Infinity,
//                 repeatDelay: 2,
//               }}
//             />
//             <motion.div
//               className="h-4 w-32 mx-auto mb-2 bg-gray-800 rounded"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.2 }}
//             />
//             <motion.div
//               className="h-3 w-24 mx-auto mb-6 bg-gray-800 rounded"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.4 }}
//             />
//             <motion.div
//               className="flex justify-center gap-3"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.6 }}
//             >
//               <motion.button
//                 className="w-20 h-8 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-md text-xs font-medium text-white shadow-md shadow-blue-500/30"
//                 whileHover={{ scale: 1.05 }}
//                 whileTap={{ scale: 0.95 }}
//               >
//                 Action
//               </motion.button>
//               <motion.button
//                 className="w-20 h-8 bg-gray-800 rounded-md text-xs font-medium text-gray-300 border border-gray-700"
//                 whileHover={{ scale: 1.05 }}
//                 whileTap={{ scale: 0.95 }}
//               >
//                 Cancel
//               </motion.button>
//             </motion.div>
//           </div>
//         </div>

//         {/* Animated border */}
//         <motion.div
//           className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600"
//           initial={{ width: 0 }}
//           animate={{ width: "100%" }}
//           transition={{
//             duration: 1.5,
//             repeat: Infinity,
//             repeatType: "reverse",
//           }}
//         />

//         {/* Floating dots */}
//         {[10, 30, 70, 90].map((left) => (
//           <motion.div
//             key={left}
//             className="absolute top-8 w-1 h-1 rounded-full bg-blue-500/30"
//             style={{ left: `${left}%` }}
//             animate={{
//               y: [0, -10, 0],
//               opacity: [0.3, 0.8, 0.3],
//             }}
//             transition={{
//               duration: 3 + Math.random() * 2,
//               repeat: Infinity,
//               delay: Math.random(),
//             }}
//           />
//         ))}
//       </motion.div>
//     );
//   }
// };

// class ErrorBoundary extends React.Component {
//   state = { hasError: false };

//   static getDerivedStateFromError() {
//     return { hasError: true };
//   }

//   componentDidCatch(error, errorInfo) {
//     console.error("Error caught by boundary:", error, errorInfo);
//   }

//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-600">
//           Something went wrong. Please try again later.
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }

// const FeaturePill = ({ text, delay }) => (
//   <motion.li
//     initial={{ opacity: 0, x: -10 }}
//     whileInView={{ opacity: 1, x: 0 }}
//     transition={{ duration: 0.4, delay }}
//     viewport={{ once: true, margin: "-20px" }}
//     className="inline-block bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm text-white/80 mr-2 mb-2 backdrop-blur-sm"
//   >
//     {text}
//   </motion.li>
// );

// const ProcessStep = ({ step, index }) => {
//   const gradientColors = step.color?.split(" ") || [];
//   const fromColor = gradientColors[1]?.replace("from-", "") || "blue-500";
//   const toColor = gradientColors[3]?.replace("to-", "") || "cyan-400";

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 40 }}
//       whileInView={{ opacity: 1, y: 0 }}
//       viewport={{ once: true, margin: "-100px" }}
//       transition={{ duration: 0.6, delay: index * 0.15 }}
//       className="relative group"
//     >
//       <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-12">
//         {/* Step indicator */}
//         <motion.div
//           initial={{ opacity: 0, scale: 0.8 }}
//           whileInView={{ opacity: 1, scale: 1 }}
//           transition={{ duration: 0.6, type: "spring" }}
//           viewport={{ once: true }}
//           className="flex-shrink-0 relative"
//         >
//           <div
//             className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg border border-white/20`}
//           >
//             <step.icon className="w-8 h-8 text-white" />
//           </div>
//           <motion.div
//             initial={{ pathLength: 0 }}
//             whileInView={{ pathLength: 1 }}
//             transition={{ duration: 1.5, delay: 0.3 }}
//             viewport={{ once: true }}
//             className="absolute -bottom-8 left-1/2 transform -translate-x-1/2"
//           >
//             <svg width="4" height="40" viewBox="0 0 4 40" fill="none">
//               <motion.path
//                 d="M2 0V40"
//                 stroke="url(#pulse)"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//               />
//               <defs>
//                 <linearGradient id="pulse" x1="0%" y1="0%" x2="0%" y2="100%">
//                   <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
//                   <stop offset="30%" stopColor={`var(--${fromColor})`} />
//                   <stop offset="70%" stopColor={`var(--${toColor})`} />
//                   <stop
//                     offset="100%"
//                     stopColor="currentColor"
//                     stopOpacity="0"
//                   />
//                 </linearGradient>
//               </defs>
//             </svg>
//           </motion.div>
//         </motion.div>

//         {/* Content */}
//         <div className="flex-1">
//           <div className="flex flex-col sm:flex-row gap-6">
//             {/* Text content */}
//             <div className="flex-1">
//               <motion.div
//                 initial={{ opacity: 0, x: -20 }}
//                 whileInView={{ opacity: 1, x: 0 }}
//                 transition={{ duration: 0.5, delay: 0.2 }}
//                 viewport={{ once: true }}
//                 className="mb-2 flex items-center"
//               >
//                 <span className="text-sm font-mono font-medium text-cyan-400 mr-3">
//                   0{index + 1}
//                 </span>
//                 <div className="h-px w-8 bg-gradient-to-r from-cyan-400/50 to-transparent" />
//               </motion.div>
//               <motion.h3
//                 initial={{ opacity: 0, y: 10 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.5, delay: 0.3 }}
//                 viewport={{ once: true }}
//                 className="text-2xl md:text-3xl font-semibold text-white mb-3 tracking-tight"
//               >
//                 {step.title}
//               </motion.h3>
//               <motion.p
//                 initial={{ opacity: 0 }}
//                 whileInView={{ opacity: 1 }}
//                 transition={{ duration: 0.5, delay: 0.4 }}
//                 viewport={{ once: true }}
//                 className="text-gray-300 text-lg leading-relaxed mb-4"
//               >
//                 {step.description}
//               </motion.p>

//               <motion.ul className="flex flex-wrap mt-4">
//                 {step.features.map((feature, i) => (
//                   <FeaturePill key={i} text={feature} delay={0.5 + i * 0.1} />
//                 ))}
//               </motion.ul>
//             </div>

//             {/* Interactive demo placeholder */}
//             {/* <motion.div
//               initial={{ opacity: 0, x: 20 }}
//               whileInView={{ opacity: 1, x: 0 }}
//               transition={{ duration: 0.5, delay: 0.3 }}
//               viewport={{ once: true }}
//               className="flex-1 max-w-md mt-6 sm:mt-0"
//             >
//               <div
//                 className={`relative rounded-xl overflow-hidden border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.01] p-0.5 backdrop-blur-sm`}
//               >
//                 <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
//                 <div className="relative bg-gray-900 rounded-[11px] p-4 h-full">
//                   <div className="flex space-x-2 mb-4">
//                     <div className="w-3 h-3 rounded-full bg-red-500" />
//                     <div className="w-3 h-3 rounded-full bg-amber-500" />
//                     <div className="w-3 h-3 rounded-full bg-green-500" />
//                   </div>

//                   <motion.div
//                     animate={{
//                       backgroundPosition: ["0% 0%", "100% 100%"],
//                     }}
//                     transition={{
//                       duration: 8,
//                       repeat: Infinity,
//                       repeatType: "reverse",
//                       ease: "linear",
//                     }}
//                     className="h-48 rounded-lg mb-4 overflow-hidden"
//                     style={{
//                       background: `linear-gradient(45deg, 
//                         var(--${fromColor}), 
//                         var(--${toColor}), 
//                         #111827)`,
//                       backgroundSize: "300% 300%",
//                     }}
//                   />

//                   <div className="space-y-3">
//                     <div className="h-3 w-full rounded-full bg-gray-800" />
//                     <div className="h-3 w-2/3 rounded-full bg-gray-800" />
//                     <div className="h-3 w-1/2 rounded-full bg-gray-800" />
//                   </div>
//                 </div>
//               </div>
//             </motion.div> */}
//             {renderVisual(step)}
//           </div>
//         </div>
//       </div>
//     </motion.div>
//   );
// };

// const Process = () => {
//   return (
//     <div className="relative overflow-hidden bg-gray-950 py-20 px-4 sm:px-6 lg:px-8">
//       {/* Animated background elements */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <motion.div
//           animate={{
//             rotate: 360,
//             scale: [1, 1.2, 1],
//           }}
//           transition={{
//             duration: 30,
//             repeat: Infinity,
//             ease: "linear",
//           }}
//           className="absolute -left-1/4 -top-1/4 w-[800px] h-[800px] opacity-5"
//           style={{
//             background: "radial-gradient(circle, #3b82f6, transparent 70%)",
//           }}
//         />
//         <motion.div
//           animate={{
//             rotate: -360,
//             scale: [1, 1.1, 1],
//           }}
//           transition={{
//             duration: 40,
//             repeat: Infinity,
//             ease: "linear",
//           }}
//           className="absolute -right-1/4 bottom-0 w-[600px] h-[600px] opacity-5"
//           style={{
//             background: "radial-gradient(circle, #8b5cf6, transparent 70%)",
//           }}
//         />
//       </div>

//       <div className="relative max-w-7xl mx-auto">
//         {/* Header */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.8 }}
//           viewport={{ once: true }}
//           className="text-center mb-20"
//         >
//           <motion.div
//             initial={{ scale: 0.9 }}
//             whileInView={{ scale: 1 }}
//             transition={{ duration: 0.5 }}
//             viewport={{ once: true }}
//             className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-sm"
//           >
//             <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
//               AI-Powered Development
//             </span>
//           </motion.div>
//           <motion.h2
//             initial={{ opacity: 0, y: 10 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6, delay: 0.2 }}
//             viewport={{ once: true }}
//             className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent tracking-tight"
//           >
//             The Future of Building Software
//           </motion.h2>
//           <motion.p
//             initial={{ opacity: 0 }}
//             whileInView={{ opacity: 1 }}
//             transition={{ duration: 0.6, delay: 0.4 }}
//             viewport={{ once: true }}
//             className="text-lg text-gray-400 max-w-2xl mx-auto"
//           >
//             Transform your ideas into production-ready applications with AI
//             assistance at every step.
//           </motion.p>
//         </motion.div>

//         {/* Steps */}
//         <div className="relative mx-auto grid gap-16 max-w-5xl">
//           <ErrorBoundary>
//             {steps.map((step, index) => (
//               <ProcessStep key={index} step={step} index={index} />
//             ))}
//           </ErrorBoundary>
//         </div>

//         {/* CTA */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.8, delay: 0.2 }}
//           viewport={{ once: true }}
//           className="mt-24 text-center"
//         >
//           <motion.div
//             whileHover={{ scale: 1.02 }}
//             whileTap={{ scale: 0.98 }}
//             className="inline-block"
//           >
//             <button className="px-8 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300">
//               Start Building with AI
//               <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">
//                 &rarr;
//               </span>
//             </button>
//           </motion.div>
//           <p className="mt-4 text-gray-400 text-sm">
//             No credit card required. Get started in seconds.
//           </p>
//         </motion.div>
//       </div>
//     </div>
//   );
// };

// export default Process;

import React from "react";
import { motion } from "framer-motion";
import { Code, Sparkles, Wand2, Rocket, BrainCircuit } from "lucide-react";

const steps = [
  {
    title: "Describe Your Vision",
    description:
      "Simply tell us what you want to build in plain English. Our AI understands natural language and transforms your ideas into technical requirements.",
    icon: Sparkles,
    color: "from-blue-500 to-cyan-400",
    features: [
      "No technical knowledge required",
      "Describe features, design preferences, and functionality",
      "AI clarifies ambiguous requirements",
    ],
    visual: "idea",
  },
  {
    title: "Instant AI Prototyping",
    description:
      "Watch as our AI generates a complete working prototype in seconds. The system selects optimal technologies and architecture for your project.",
    icon: Wand2,
    color: "from-purple-500 to-pink-500",
    features: [
      "Full-stack code generation",
      "Automatic dependency management",
      "Built-in best practices",
    ],
    visual: "ai",
  },
  {
    title: "Interactive Refinement",
    description:
      "Collaborate with AI to refine every aspect. Make changes through conversation or directly edit the code with AI assistance.",
    icon: BrainCircuit,
    color: "from-emerald-500 to-teal-400",
    features: [
      "Real-time preview of changes",
      "AI explains technical decisions",
      "Automated testing and debugging",
    ],
    visual: "chat",
  },
  {
    title: "Deploy & Collaborate",
    description:
      "One-click deployment to global infrastructure. Share your project with team members or the world with granular access controls.",
    icon: Rocket,
    color: "from-amber-500 to-orange-400",
    features: [
      "Instant cloud deployment",
      "Team collaboration tools",
      "Performance monitoring",
    ],
    visual: "deploy",
  },
];

const renderVisual = (step) => {
  if (step.visual === "chat") {
    return (
      <motion.div
        className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-gray-50 dark:bg-gray-900 p-3 border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <motion.div
          className="flex items-center mb-3 pb-2 border-b border-gray-200 dark:border-gray-800"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
          <div className="ml-2">
            <div className="h-2 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-1" />
            <div className="h-1 w-16 bg-gray-300 dark:bg-gray-800 rounded" />
          </div>
          <div className="ml-auto flex space-x-2">
            <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-700" />
            <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-700" />
            <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-700" />
          </div>
        </motion.div>

        {/* Chat bubbles */}
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, x: -20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="w-3/4 p-3 rounded-xl rounded-bl-none bg-gray-100 dark:bg-gray-800/80 backdrop-blur-sm"
          >
            <div className="h-2 w-full bg-gray-300 dark:bg-gray-600 rounded mb-1.5" />
            <div className="h-2 w-2/3 bg-gray-300 dark:bg-gray-600 rounded" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 30,
              delay: 0.3,
            }}
            className="ml-auto w-3/4 p-3 rounded-xl rounded-br-none bg-gradient-to-r from-blue-600 to-cyan-500 shadow-md shadow-blue-500/20"
          >
            <div className="h-2 w-full bg-white/90 rounded mb-1.5" />
            <div className="h-2 w-1/2 bg-white/90 rounded" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 30,
              delay: 0.6,
            }}
            className="w-1/2 p-2 rounded-xl rounded-bl-none bg-gray-100 dark:bg-gray-800/80 backdrop-blur-sm"
          >
            <div className="h-1.5 w-3/4 bg-gray-300 dark:bg-gray-600 rounded" />
          </motion.div>
        </div>

        {/* Input area */}
        <motion.div
          className="absolute bottom-3 left-3 right-3 p-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700/50"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <div className="flex items-center">
            <div className="flex-1 h-8 bg-white/50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700/50" />
            <motion.div
              className="ml-2 w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 flex items-center justify-center shadow-md shadow-blue-500/30"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    );
  } else if (step.visual === "deploy") {
    return (
      <motion.div
        className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-white/90 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-800 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center w-full p-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-6 border-4 border-gray-200 dark:border-gray-800 border-t-blue-500 border-r-cyan-400 rounded-full"
          />

          <div className="relative h-3 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mb-4">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: ["0%", "90%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 0.5 }}
              className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600"
            />
            <motion.div
              className="absolute top-0 right-0 h-3 w-3 bg-cyan-400 rounded-full"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </div>

          <motion.div
            className="flex justify-center space-x-2 mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {["US", "EU", "ASIA"].map((region, i) => (
              <motion.div
                key={region}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs text-cyan-600 dark:text-cyan-400 flex items-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7 + i * 0.1, type: "spring" }}
              >
                <div className="w-2 h-2 rounded-full bg-green-500 mr-1.5" />
                {region}
              </motion.div>
            ))}
          </motion.div>

          <motion.p
            className="text-gray-500 dark:text-gray-400 text-sm"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            Deploying to global infrastructure...
          </motion.p>
        </div>

        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 4, repeat: Infinity }}
          style={{
            background:
              "radial-gradient(circle at center, rgba(56, 182, 255, 0.3) 0%, transparent 70%)",
          }}
        />
      </motion.div>
    );
  } else if (step.visual === "ai") {
    return (
      <motion.div
        className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Terminal header */}
        <div className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-800">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <div className="mx-auto text-xs text-gray-500 dark:text-gray-400 font-medium">
            AI Generator
          </div>
        </div>

        {/* Code */}
        <div className="absolute top-10 left-0 w-full h-[calc(100%-2.5rem)] p-4 font-mono text-sm overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08, duration: 0.3 }}
              className="flex"
            >
              <span className="text-gray-400 dark:text-gray-600 w-8 inline-block">{i + 1}</span>
              <span
                className={`${
                  i % 4 === 0
                    ? "text-blue-600 dark:text-blue-400"
                    : i % 3 === 0
                    ? "text-purple-600 dark:text-purple-400"
                    : i % 2 === 0
                    ? "text-cyan-600 dark:text-cyan-400"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                {i % 4 === 0
                  ? "function generateComponent() {"
                  : i % 3 === 0
                  ? `  return <div className="ai-generated">${
                      i % 2 === 0 ? "Content" : "UI"
                    }</div>`
                  : i % 2 === 0
                  ? "  // AI-powered magic happening here"
                  : "}"}
              </span>
            </motion.div>
          ))}

          {/* Cursor */}
          <motion.div
            className="absolute left-12 bottom-4 w-2 h-5 bg-cyan-500 dark:bg-cyan-400"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </div>

        {/* Status bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-6 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-800 flex items-center px-3 text-xs text-gray-500 dark:text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3 text-green-500 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 12h14"
              />
            </svg>
            AI Thinking...
          </div>
          <div className="ml-auto">TypeScript</div>
        </motion.div>

        {/* Glow effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-blue-500/10 dark:bg-blue-500/10 blur-xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 5, repeat: Infinity }}
          />
        </div>
      </motion.div>
    );
  } else {
    return (
      <motion.div
        className="relative h-60 w-full md:w-80 rounded-xl mb-4 overflow-hidden bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-4">
            <motion.div
              className="w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20"
              animate={{
                rotate: [0, 5, -5, 0],
                y: [0, -5, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                repeatDelay: 2,
              }}
            />
            <motion.div
              className="h-4 w-32 mx-auto mb-2 bg-gray-200 dark:bg-gray-800 rounded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            />
            <motion.div
              className="h-3 w-24 mx-auto mb-6 bg-gray-200 dark:bg-gray-800 rounded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            />
            <motion.div
              className="flex justify-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <motion.button
                className="w-20 h-8 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-md text-xs font-medium text-white shadow-md shadow-blue-500/30"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Action
              </motion.button>
              <motion.button
                className="w-20 h-8 bg-gray-100 dark:bg-gray-800 rounded-md text-xs font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Animated border */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600"
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        />

        {/* Floating dots */}
        {[10, 30, 70, 90].map((left) => (
          <motion.div
            key={left}
            className="absolute top-8 w-1 h-1 rounded-full bg-blue-500/30"
            style={{ left: `${left}%` }}
            animate={{
              y: [0, -10, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random(),
            }}
          />
        ))}
      </motion.div>
    );
  }
};

class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
          Something went wrong. Please try again later.
        </div>
      );
    }
    return this.props.children;
  }
}

const FeaturePill = ({ text, delay }) => (
  <motion.li
    initial={{ opacity: 0, x: -10 }}
    whileInView={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.4, delay }}
    viewport={{ once: true, margin: "-20px" }}
    className="inline-block bg-white/5 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full px-4 py-1.5 text-sm text-gray-700 dark:text-white/80 mr-2 mb-2 backdrop-blur-sm"
  >
    {text}
  </motion.li>
);

const ProcessStep = ({ step, index }) => {
  const gradientColors = step.color?.split(" ") || [];
  const fromColor = gradientColors[1]?.replace("from-", "") || "blue-500";
  const toColor = gradientColors[3]?.replace("to-", "") || "cyan-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      className="relative group"
    >
      <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-12">
        {/* Step indicator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          viewport={{ once: true }}
          className="flex-shrink-0 relative"
        >
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg border border-white/20`}
          >
            <step.icon className="w-8 h-8 text-white" />
          </div>
          <motion.div
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            transition={{ duration: 1.5, delay: 0.3 }}
            viewport={{ once: true }}
            className="absolute -bottom-8 left-1/2 transform -translate-x-1/2"
          >
            <svg width="4" height="40" viewBox="0 0 4 40" fill="none">
              <motion.path
                d="M2 0V40"
                stroke="url(#pulse)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="pulse" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                  <stop offset="30%" stopColor={`var(--${fromColor})`} />
                  <stop offset="70%" stopColor={`var(--${toColor})`} />
                  <stop
                    offset="100%"
                    stopColor="currentColor"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </motion.div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Text content */}
            <div className="flex-1">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                className="mb-2 flex items-center"
              >
                <span className="text-sm font-mono font-medium text-cyan-600 dark:text-cyan-400 mr-3">
                  0{index + 1}
                </span>
                <div className="h-px w-8 bg-gradient-to-r from-cyan-400/50 to-transparent" />
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                viewport={{ once: true }}
                className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-white mb-3 tracking-tight"
              >
                {step.title}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                viewport={{ once: true }}
                className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-4"
              >
                {step.description}
              </motion.p>

              <motion.ul className="flex flex-wrap mt-4">
                {step.features.map((feature, i) => (
                  <FeaturePill key={i} text={feature} delay={0.5 + i * 0.1} />
                ))}
              </motion.ul>
            </div>

            {renderVisual(step)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Process = () => {
  return (
    <div className="relative overflow-hidden bg-white dark:bg-gray-950 py-20 px-4 sm:px-6 lg:px-8">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -left-1/4 -top-1/4 w-[800px] h-[800px] opacity-5 dark:opacity-5"
          style={{
            background: "radial-gradient(circle, #3b82f6, transparent 70%)",
          }}
        />
        <motion.div
          animate={{
            rotate: -360,
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 40,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -right-1/4 bottom-0 w-[600px] h-[600px] opacity-5 dark:opacity-5"
          style={{
            background: "radial-gradient(circle, #8b5cf6, transparent 70%)",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 dark:bg-white/5 border border-gray-200 dark:border-white/10 mb-6 backdrop-blur-sm"
          >
            <span className="text-sm font-medium bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
              AI-Powered Development
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-gray-900 dark:from-white via-cyan-600 dark:via-cyan-200 to-gray-900 dark:to-white bg-clip-text text-transparent tracking-tight"
          >
            The Future of Building Software
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
          >
            Transform your ideas into production-ready applications with AI
            assistance at every step.
          </motion.p>
        </motion.div>

        {/* Steps */}
        <div className="relative mx-auto grid gap-16 max-w-5xl">
          <ErrorBoundary>
            {steps.map((step, index) => (
              <ProcessStep key={index} step={step} index={index} />
            ))}
          </ErrorBoundary>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mt-24 text-center"
        >
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-block"
          >
            {/* <button className="px-8 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300">
              Start Building with AI
              <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">
                &rarr;
              </span>
            </button> */}
          </motion.div>
          {/* <p className="mt-4 text-gray-500 dark:text-gray-400 text-sm">
            No credit card required. Get started in seconds.
          </p> */}
        </motion.div>
      </div>
    </div>
  );
};

export default Process;