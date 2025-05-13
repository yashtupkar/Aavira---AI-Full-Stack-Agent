import { useState, useEffect } from "react";
import { Code, Sparkles, MessagesSquare, Sun, Moon, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DevplexChatUI() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [animationPlaying, setAnimationPlaying] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Auto-scroll through slides
  useEffect(() => {
    if (!animationPlaying) return;

    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev === 3 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [animationPlaying]);

  const handleDotClick = (index) => {
    setActiveSlide(index);
    setAnimationPlaying(false);
    setTimeout(() => setAnimationPlaying(true), 10000);
  };

  const conversations = [
    {
      prompt:
        "Create a responsive landing page with a hero section and testimonials.",
      response:
        "All set. Here's your responsive landing page with modern aesthetics.",
          previewImage: "/assets/website1.png",
     
      accentColor: "bg-blue-500",
    },
    {
      prompt: "Develop a Website For SAAS Platform",
      response: "Done! here is the SAAS platform.",
      previewImage: "/assets/website2.png",
      accentColor: "bg-purple-500",
    },
    {
      prompt: "Create a Login Page with visual Apealing ui.",
      response:
        "Here's your interactive Login page with responsiveness.",
      previewImage: "/assets/loginui.png",
      accentColor: "bg-emerald-500",
    },
    {
      prompt: "Develope a Online Flappy Bird Game website.",
      response:
        "Here's your interactive Flappy Bird Game",
      previewImage: "/assets/flappygame.png",
      accentColor: "bg-emerald-500",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  const bubbleVariants = {
    hidden: { scale: 0.9, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        damping: 10,
      },
    },
  };

  return (
    <div
      className={`w-full  bg-[url('/assets/signup-bg.jpg')] bg-cover bg-no-repeat p-8 flex flex-col items-center justify-center overflow-hidden rounded-2xl shadow-xl transition-colors duration-500`}
    >
      <motion.div
        className="w-full max-w-2xl"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="relative h-[70vh] bg-transparent w-full rounded-2xl overflow-hidden"
          variants={itemVariants}
        >
          <div
            className={`absolute inset-0 bg-transparent shadow-lg rounded-2xl overflow-hidden border ${
              darkMode ? "border-gray-800" : "border-gray-200"
            }`}
          >
            {/* Prompt bubble */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`prompt-${activeSlide}`}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 20, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`absolute top-6 left-6 max-w-md bg-gray-100
                 rounded-2xl p-4 shadow-md`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10">
                    <div
                      className={`rounded-full w-10 h-10 ${conversations[activeSlide].accentColor} w-8 h-8 flex items-center justify-center shadow-sm`}
                    >
                      <User className="text-white h-4 w-4" />
                    </div>
                  </div>
                  <p
                    className={`${
                      darkMode ? "text-gray-200" : "text-gray-700"
                    } font-medium`}
                  >
                    {conversations[activeSlide].prompt}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Response bubble */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`response-${activeSlide}`}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className={`absolute top-32 right-6 max-w-md bg-gray-100
                rounded-2xl p-4 shadow-md`}
                          >
                              
                <p
                  className={`${
                    darkMode ? "text-white" : "text-gray-800"
                  } font-medium mb-3`}
                >
                  {conversations[activeSlide].response}
                </p>

                {/* Code preview */}
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className={`relative h-68 w-full rounded-lg overflow-hidden border ${
                    darkMode
                      ? "bg-gray-900 border-gray-700"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 w-full h-6 ${
                      darkMode ? "bg-gray-800" : "bg-gray-200"
                    } flex items-center px-3`}
                  >
                    <div className="flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    </div>
                  </div>

                  <div className="p-2 mt-6">
                    <motion.img
                      src={conversations[activeSlide].previewImage}
                      alt="Preview"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className="w-full h-52 object-contain rounded-md"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-br from-transparent ${
                        darkMode ? "to-purple-500/10" : "to-blue-500/5"
                      }`}
                    ></div>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Slide indicators */}
            <motion.div
              className="absolute bottom-4 left-0 right-0 flex justify-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              {[0, 1, 2, 3].map((index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    activeSlide === index
                      ? `${conversations[index].accentColor} w-4`
                      : darkMode
                      ? "bg-gray-600"
                      : "bg-gray-400"
                  }`}
                  onClick={() => handleDotClick(index)}
                  aria-label={`Slide ${index + 1}`}
                />
              ))}
            </motion.div>

            {/* Animated background elements */}
            <motion.div
              animate={{
                x: [0, 20, 0],
                y: [0, -10, 0],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
              className={`absolute -bottom-20 -right-20 w-64 h-64 ${
                darkMode ? "bg-blue-500/10" : "bg-blue-500/5"
              } rounded-full blur-3xl`}
            />
            <motion.div
              animate={{
                x: [0, -20, 0],
                y: [0, 10, 0],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
              className={`absolute -top-20 -left-20 w-64 h-64 ${
                darkMode ? "bg-purple-500/10" : "bg-purple-500/5"
              } rounded-full blur-3xl`}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Subtle animated border */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          border: `2px solid ${
            darkMode ? "rgba(99, 102, 241, 0.1)" : "rgba(59, 130, 246, 0.1)"
          }`,
        }}
        animate={{
          borderWidth: ["2px", "3px", "2px"],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />
    </div>
  );
}
