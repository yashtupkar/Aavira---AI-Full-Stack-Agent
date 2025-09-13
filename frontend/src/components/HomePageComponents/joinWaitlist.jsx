// import React, { useState } from "react";
// import { AnimatePresence, motion } from "framer-motion";
// import { ChevronRight, Sparkles, Code, Zap, X, Mail } from "lucide-react";
// import axios from "axios";

// export default function JoinWaitlist() {
//   const [email, setEmail] = useState("");
//   const [isSubmitted, setIsSubmitted] = useState(false);
//   const [showPopup, setShowPopup] = useState(false);
  
//     const apiURL = import.meta.env.VITE_BASE_URL;

//   const handleSubmit = async(e) => {
//     e.preventDefault();

//     try {
//       const response = await axios.post(`${apiURL}/api/join-waiting-list/add-new`, { email });
//       if (response.data.success) {
//            setIsSubmitted(true);
//         setShowPopup(true);
//           setTimeout(() => {
//             setIsSubmitted(false), setShowPopup(false);
//             setEmail("");
//           }, 3000);
       
//       } else {
//         throw new Error(response.data.message || "Failed to join the waitlist");
//       }


//     } catch (error) {
      
//       console.error("Error joining waitlist:", error);
//     }

   
    
//   };

//     const closePopup = () => {
//       setShowPopup(false);
//       setTimeout(() => setIsSubmitted(false), 3000);
//     };

//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         duration: 0.6,
//         staggerChildren: 0.2,
//       },
//     },
//   };

//   const itemVariants = {
//     hidden: { opacity: 0, y: 30 },
//     visible: {
//       opacity: 1,
//       y: 0,
//       transition: {
//         duration: 0.6,
//         ease: "easeOut",
//       },
//     },
//   };

//   const floatingIcons = [
//     { Icon: Code, delay: 0, x: -20, y: -30 },
//     { Icon: Zap, delay: 1, x: 30, y: -20 },
//     { Icon: Sparkles, delay: 2, x: -30, y: 20 },
//   ];

//   return (
//     <div className="min-h-screen bg-white dark:bg-black relative overflow-hidden">
//       {/* Full-screen popup */}
//       <AnimatePresence>
//         {showPopup && (
//           <motion.div
//             className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             transition={{ duration: 0.5 }}
//           >
//             <motion.div
//               className="relative bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl"
//               initial={{ scale: 0.8, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.8, opacity: 0 }}
//               transition={{ type: "spring", damping: 15, stiffness: 100 }}
//             >
//               <button
//                 onClick={closePopup}
//                 className="absolute cursor-pointer top-4 right-4 text-white/70 hover:text-white transition-colors"
//               >
//                 <X size={24} />
//               </button>

//               <div className="text-center mb-6">
//                 <motion.div
//                   className="text-6xl mb-4"
//                   initial={{ scale: 0 }}
//                   animate={{ scale: 1 }}
//                   transition={{ delay: 0.2, type: "spring" }}
//                 >
//                   🎉
//                 </motion.div>
//                 <h2 className="text-2xl  text-white mb-2">
//                   We've added you to our <br /> waiting list!
//                 </h2>
//                 <p className="text-sm text-purple-200">
//                   We'll let you know when Devplex is ready.
//                 </p>
//               </div>

//               <div className=" flex items-center rounded-md  gap-2 mb-6 p-2 bg-white/10  border border-white/20 text-white">
//                 <Mail size={18}/> <p>{email}</p>
//               </div>

//               <motion.button
//                 onClick={closePopup}
//                 className="w-full bg-white cursor-pointer text-purple-900 font-bold py-3 rounded-xl hover:bg-gray-100 transition-colors"
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//               >
//                 Continue Exploring
//               </motion.button>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Main Content */}
//       <motion.div
//         className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8"
//         variants={containerVariants}
//         initial="hidden"
//         animate="visible"
//       >
//         <div className="max-w-4xl mx-auto text-center">
//           {/* Fire Icon with Animation */}
//           <motion.div
//             className="flex justify-center mb-8"
//             variants={itemVariants}
//           >
//             <motion.div
//               animate={{
//                 scale: [1, 1.1, 1],
//                 rotate: [0, 5, -5, 0],
//               }}
//               transition={{
//                 duration: 3,
//                 repeat: Infinity,
//                 ease: "easeInOut",
//               }}
//             >
//               🔥
//             </motion.div>
//             <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
//               Get Early Access to DevPlex!
//             </motion.span>
//           </motion.div>

//           {/* Main Heading */}
//           <motion.h1
//             className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent"
//             variants={itemVariants}
//           >
//             Join The Waitlist for
//             <br />
//             <motion.span
//               className="inline-block"
//               animate={{
//                 backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
//               }}
//               transition={{
//                 duration: 3,
//                 repeat: Infinity,
//                 ease: "easeInOut",
//               }}
//               style={{
//                 background:
//                   "linear-gradient(-45deg, #8b5cf6, #ec4899, #3b82f6, #8b5cf6)",
//                 backgroundSize: "400% 400%",
//                 WebkitBackgroundClip: "text",
//                 backgroundClip: "text",
//                 WebkitTextFillColor: "transparent",
//               }}
//             >
//               DevPlex Today!
//             </motion.span>
//           </motion.h1>

//           {/* Description */}
//           <motion.p
//             className="text-sm sm:text-lg md:text-xl  text-gray-500 dark:text-slate-300 mb-6 md:mb-12 max-w-3xl mx-auto leading-relaxed px-4"
//             variants={itemVariants}
//           >
//             Discover an Array of Incredible Developer Templates and Be Prepared
//             for an Exciting Wave of New Resources on the Horizon. Sign up to Our
//             Waitlist to be notified when we launch!
//           </motion.p>

//           {/* Email Form */}
//           <motion.div className="max-w-xl mx-auto" variants={itemVariants}>
//             <div className=" flex items-center gap-2">
//               <motion.div
//                 className="relative group w-full"
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//               >
//                 <input
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="Your Email Address"
//                   className="w-full text-sm md:text-base p-2 md:px-6 md:py-4 bg-gray-100 dark:bg-slate-800/50 backdrop-blur-lg border border-slate-600/50 rounded-lg md:rounded-2xl dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 dark:group-hover:bg-slate-700/50"
//                 />
//                 <motion.div
//                   className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 -z-10 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"
//                   layoutId="input-glow"
//                 />
//               </motion.div>

//               <motion.button
//                 onClick={handleSubmit}
//                 className="w-1/3 cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600  text-white font-semibold p-2 md:py-4 md:px-8 rounded-lg md:rounded-2xl transition-all duration-300 flex items-center justify-center  group relative overflow-hidden"
//                 whileHover={{
//                   scale: 1.05,
//                   boxShadow: "0 20px 40px rgba(139, 92, 246, 0.3)",
//                 }}
//                 whileTap={{ scale: 0.95 }}
//                 disabled={isSubmitted}
//               >
//                 <motion.div
//                   className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
//                   layoutId="button-bg"
//                 />
//                 <span className="relative z-10 text-sm md:text-base">
//                   {isSubmitted ? "Welcome 🎉" : "Join"}
//                 </span>
//                 {!isSubmitted && (
//                   <motion.div
//                     animate={{ x: [0, 5, 0] }}
//                     transition={{ duration: 1.5, repeat: Infinity }}
//                     className="relative z-10"
//                   >
//                     <ChevronRight className="w-5 h-5" />
//                   </motion.div>
//                 )}
//               </motion.button>
//             </div>

//             {isSubmitted && (
//               <motion.div
//                 initial={{ opacity: 0, scale: 0.8, y: 20 }}
//                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                 exit={{ opacity: 0, scale: 0.8, y: -20 }}
//                 className="mt-6 p-4 bg-green-500/20 backdrop-blur-lg border border-green-500/30 rounded-2xl text-green-300 text-center"
//               >
//                 Thank you for joining! We'll notify you when DevPlex launches.
//               </motion.div>
//             )}
//           </motion.div>
//         </div>
//       </motion.div>
//     </div>
//   );
// }


import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Sparkles, Code, Zap, X, Mail } from "lucide-react";
import axios from "axios";

export default function JoinWaitlist() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [alreadyExists, setAlreadyExists] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const apiURL = import.meta.env.VITE_BASE_URL;

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  

    // Validate email
    if (!email) {
      setError("Please enter your email address");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(
        `${apiURL}/api/join-waiting-list/add-new`,
        { email },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
       
       
          if (response.data.alreadyExists) {
          setAlreadyExists(true);
          } else {
             setIsSubmitted(true);
             setShowPopup(true);
             setTimeout(() => {
               setIsSubmitted(false), setShowPopup(false);
               setEmail(""); setAlreadyExists(false);
             }, 4000);
          }
      }
    } catch (error) {
      console.error("Error joining waitlist:", error);

      // Handle specific error cases
      if (error.response?.status === 400) {
        // Email already exists in waitlist
        setError(
          error.response.data.message || "This email is already on our waitlist"
        );
      } else if (error.response?.data?.message) {
        // Other server errors with specific messages
        setError(error.response.data.message);
      } else if (error.code === "ERR_NETWORK") {
        // Network error
        setError("Network error. Please check your connection and try again.");
      } else {
        // Generic error
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    setTimeout(() => setIsSubmitted(false), 300);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  return (
    <div
      id="waitlist"
      className="min-h-screen bg-white dark:bg-black relative overflow-hidden"
    >
      {/* Full-screen popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="relative bg-gradient-to-br from-purple-900 to-indigo-900 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 15, stiffness: 100 }}
            >
              <button
                onClick={closePopup}
                className="absolute cursor-pointer top-4 right-4 text-white/70 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="text-center mb-6">
                <motion.div
                  className="text-6xl mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                >
                  🎉
                </motion.div>
                <h2 className="text-2xl  text-white mb-2">
                  We've added you to our <br /> waiting list!
                </h2>
                <p className="text-sm text-purple-200">
                  We'll let you know when Devplex is ready.
                </p>
              </div>

              <div className=" flex items-center rounded-md  gap-2 mb-6 p-2 bg-white/10  border border-white/20 text-white">
                <Mail size={18} /> <p>{email}</p>
              </div>

              <motion.button
                onClick={closePopup}
                className="w-full bg-white cursor-pointer text-purple-900 font-bold py-3 rounded-xl hover:bg-gray-100 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Continue Exploring
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <motion.div
        className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-4xl mx-auto text-center">
          {/* Fire Icon with Animation */}
          <motion.div
            className="flex justify-center mb-8"
            variants={itemVariants}
          >
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              🔥
            </motion.div>
            <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
              Get Early Access to DevPlex!
            </motion.span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent"
            variants={itemVariants}
          >
            Join The Waitlist for
            <br />
            <motion.span
              className="inline-block"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                background:
                  "linear-gradient(-45deg, #8b5cf6, #ec4899, #3b82f6, #8b5cf6)",
                backgroundSize: "400% 400%",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Devplex Today!
            </motion.span>
          </motion.h1>

          {/* Description */}
          <motion.p
            className="text-sm sm:text-lg md:text-xl  text-gray-500 dark:text-slate-300 mb-6 md:mb-12 max-w-3xl mx-auto leading-relaxed px-4"
            variants={itemVariants}
          >
            Discover an Array of Incredible Developer Templates and Be Prepared
            for an Exciting Wave of New Resources on the Horizon. Sign up to Our
            Waitlist to be notified when we launch!
          </motion.p>

          {/* Email Form */}
          <motion.div className="max-w-xl mx-auto" variants={itemVariants}>
            <div className="flex items-center gap-2">
              <motion.div
                className="relative group w-full"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(""); // Clear error when user types
                  }}
                  placeholder="Your Email Address"
                  className="w-full text-sm md:text-base p-2 md:px-6 md:py-4 bg-gray-100 dark:bg-slate-800/50 backdrop-blur-lg border border-slate-600/50 rounded-lg md:rounded-2xl dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 dark:group-hover:bg-slate-700/50"
                />
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 -z-10 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  layoutId="input-glow"
                />
              </motion.div>

              <motion.button
                onClick={handleSubmit}
                className="w-1/3 cursor-pointer bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold p-2 md:py-4 md:px-8 rounded-lg md:rounded-2xl transition-all duration-300 flex items-center justify-center group relative overflow-hidden"
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 20px 40px rgba(139, 92, 246, 0.3)",
                }}
                whileTap={{ scale: 0.95 }}
                disabled={isSubmitted || isLoading}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  layoutId="button-bg"
                />
                <span className="relative z-10 text-sm md:text-base">
                  {isLoading
                    ? "Joining..."
                    : isSubmitted
                    ? "Welcome 🎉"
                    : "Join"}
                </span>
                {!isSubmitted && !isLoading && (
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="relative z-10"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </motion.div>
                )}
              </motion.button>
            </div>

            {/* Error Message */}
            {alreadyExists && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-green-500/20 backdrop-blur-lg border border-green-500/30 rounded-2xl text-green-300 text-center"
              >
                You're already on the waitlist! 😀
              </motion.div>
            )}

            {isSubmitted && !showPopup && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                className="mt-6 p-4 bg-green-500/20 backdrop-blur-lg border border-green-500/30 rounded-2xl text-green-300 text-center"
              >
                Thank you for joining! We'll notify you when DevPlex launches.
              </motion.div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}