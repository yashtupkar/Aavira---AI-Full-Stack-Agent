

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, AlertCircle, Zap, Clock } from "lucide-react";

const WaitingScreen = ({
  isOpen,
  progress = "75",
  status = "loading",
  onClose,
}) => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const loadingMessages = [
    "Generating project files...",
    "Setting up configurations...",
    "Installing dependencies...",
    "Almost there...",
  ];

  // Handle minimize/maximize with proper state management
  const handleMinimize = useCallback(() => {
    if (isAnimating) return; // Prevent multiple clicks during animation

    setIsAnimating(true);

    // Use requestAnimationFrame for better timing
    requestAnimationFrame(() => {
      setTimeout(() => {
        setIsMinimized(true);
        setIsAnimating(false);
      }, 600); // Match animation duration
    });
  }, [isAnimating]);

  const handleMaximize = useCallback(() => {
    if (isAnimating) return;

    setIsAnimating(true);

    requestAnimationFrame(() => {
      setTimeout(() => {
        setIsMinimized(false);
        setIsAnimating(false);
      }, 600);
    });
  }, [isAnimating]);

  const handleClose = useCallback(() => {
    if (status === "loading" && !isMinimized && !isAnimating) {
      handleMinimize();
    } else if (!isAnimating) {
      onClose();
    }
  }, [status, isMinimized, isAnimating, handleMinimize, onClose]);

  // Reset states when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setIsMinimized(false);
      setIsAnimating(false);
      setTimeElapsed(0);
      setMessageIndex(0);
    }
  }, [isOpen]);

  // Rotate loading messages
  useEffect(() => {
    if (status === "loading" && isOpen) {
      const timer = setInterval(() => {
        setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [status, isOpen, loadingMessages.length]);

  // Time elapsed counter
  useEffect(() => {
    if (status === "loading" && isOpen) {
      const timer = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [status, isOpen]);

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!isOpen) return null;

  // Animation variants for smoother transitions
  const containerVariants = {
    modal: {
      position: "fixed",
      top: "50%",
      left: "50%",
      x: "-50%",
      y: "-50%",
      width: "100%",
      maxWidth: "28rem",
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 300,
        duration: 0.6,
      },
    },
    minimized: {
      position: "fixed",
      top: "auto",
      left: "auto",
      bottom: "1.5rem",
      right: "1.5rem",
      x: 0,
      y: 0,
      width: "16rem",
      maxWidth: "16rem",
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 300,
        duration: 0.6,
      },
    },
  };

return (
  <>
    {/* Backdrop */}
    <AnimatePresence>
      {!isMinimized && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 bg-black/8 backdrop-blur-xs"
        />
      )}
    </AnimatePresence>

    {/* Main Container */}
    <motion.div
      key="waiting-screen"
      layout
      variants={containerVariants}
      initial="modal"
      animate={isMinimized ? "minimized" : "modal"}
      className="z-50"
      style={{
        position: isMinimized ? "fixed" : "fixed",
        pointerEvents: isAnimating ? "none" : "auto",
      }}
    >
      <motion.div
        layout
        className={`
            relative bg-zinc-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden
            ${isMinimized ? "cursor-pointer" : ""}
            ${
              isMinimized
                ? "shadow-lg shadow-gray-500/10"
                : "shadow-xl shadow-gray-500/20"
            }
          `}
        onClick={isMinimized ? handleMaximize : undefined}
        whileHover={
          isMinimized && !isAnimating
            ? {
                scale: 1.03,
                y: -3,
                boxShadow: "0 10px 25px -5px rgba(168, 85, 247, 0.1)",
                transition: { duration: 0.2 },
              }
            : {}
        }
        whileTap={
          isMinimized && !isAnimating
            ? {
                scale: 0.98,
                transition: { duration: 0.1 },
              }
            : {}
        }
      >
        <AnimatePresence mode="wait">
          {isMinimized ? (
            // Minimized View
            <motion.div
              key="minimized-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="p-3 flex items-center space-x-3 bg-black"
            >
              <div className="relative flex-shrink-0">
                <motion.div
                  className="w-fit mx-auto rounded-full overflow-hidden flex items-center justify-center"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <div className="p-0.5 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500">
                    <img
                      src="/assets/logo.png"
                      alt="Logo"
                      className="w-10 h-10 object-contain rounded-full border border-gray-700 bg-gray-800"
                    />
                  </div>
                </motion.div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  Project generating
                </p>
                <p className="text-xs text-gray-400">
                  {formatTime(timeElapsed)} elapsed
                </p>
              </div>
            </motion.div>
          ) : (
            // Full Modal View
            <motion.div
              key="full-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-black"
            >
              {/* Close Button */}
              <button
                onClick={handleClose}
                disabled={isAnimating}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-gray-700/50 transition-all duration-200 z-10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={18} />
              </button>

              {/* Content */}
              <div className="relative p-8 text-center">
                {/* Status Icon */}
                <motion.div
                  className="flex justify-center mb-6"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                >
                  {status === "loading" ? (
                    <motion.div
                      className="w-18 h-18 mx-auto rounded-full overflow-hidden flex items-center justify-center p-1 bg-gradient-to-tr from-purple-600 to-blue-500"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <img
                        src="/assets/logo.png"
                        alt="Logo"
                        className="w-full h-full object-contain rounded-full border-2 border-gray-800 bg-gray-900"
                      />
                    </motion.div>
                  ) : status === "success" ? (
                    <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                      <CheckCircle className="w-9 h-9 text-white" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-500/20">
                      <AlertCircle className="w-9 h-9 text-white" />
                    </div>
                  )}
                </motion.div>

                {/* Title */}
                <motion.h2
                  className="text-2xl font-bold mb-3 text-white"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                >
                  {status === "loading"
                    ? "Generating Project"
                    : status === "success"
                    ? "Project Ready!"
                    : "Generation Failed"}
                </motion.h2>

                {/* Subtitle */}
                <motion.p
                  className="text-gray-400 mb-8 max-w-md mx-auto"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 }}
                >
                  {status === "loading"
                    ? loadingMessages[messageIndex]
                    : status === "success"
                    ? "Your project has been successfully generated and is ready to use"
                    : "We encountered an issue while generating your project"}
                </motion.p>

                {/* Loading State Content */}
                {status === "loading" && (
                  <motion.div
                    className="mt-8"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                  >
                    <div className="flex justify-between text-sm text-gray-400 mb-2">
                      <span>Progress</span>
                      <span>{formatTime(timeElapsed)} elapsed</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5 overflow-hidden">
                      <motion.div
                     // update this key when you want to reset
                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full"
                        initial={{ width: "25%" }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      It may take up to 5 minutes to complete!
                    </p>
                  </motion.div>
                )}

                {/* Success State */}
                {status === "success" && (
                  <motion.div
                    className="space-y-5 max-w-sm mx-auto"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                  >
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 text-sm text-emerald-400 flex items-center justify-center space-x-2">
                      <CheckCircle size={16} />
                      <span>
                        Project generated in {formatTime(timeElapsed)}
                      </span>
                    </div>
                    <button
                      onClick={onClose}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white font-medium py-3 px-6 rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-200 transform hover:scale-[1.02] active:scale-95"
                    >
                      Open Project
                    </button>
                  </motion.div>
                )}

                {/* Error State */}
                {status === "error" && (
                  <motion.div
                    className="space-y-5 max-w-sm mx-auto"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                  >
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 text-sm text-rose-400 flex items-center justify-center space-x-2">
                      <AlertCircle size={16} />
                      <span>Failed after {formatTime(timeElapsed)}</span>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={onClose}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-blue-500 text-white font-medium py-3 px-6 rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-200 transform hover:scale-[1.02] active:scale-95"
                      >
                        Retry
                      </button>
                      <button
                        onClick={handleClose}
                        className="flex-1 bg-gray-700 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-all duration-200 transform hover:scale-[1.02] active:scale-95"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  </>
);
};

export default WaitingScreen;