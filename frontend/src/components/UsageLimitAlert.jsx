import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const UsageLimitAlert = () => {
  const [visible, setVisible] = useState(true);
  const navigate = useNavigate();
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed inset-x-0 bottom-6 right-0 flex justify-end px-4 z-50"
        >
          <div className="relative max-w-md w-full">
            {/* Glass background */}
            <div className="absolute inset-0 bg-white/5 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl"></div>

            {/* Content */}
            <div className="relative p-5 flex items-start">
              {/* Icon */}
              <div className="flex-shrink-0 p-2 rounded-lg bg-gradient-to-br from-yellow-500/20 to-indigo-500/20">
                <svg
                  className="w-5 h-5 text-yellow-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
              </div>

              {/* Text */}
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-white">
                  Usage limit exceeded
                </h3>
                <p className="mt-1 text-xs text-white/70">
                  Your free tier limit has been reached. Upgrade to continue.
                </p>
              </div>

              {/* Actions */}
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => setVisible(false)}
                  className="text-xs px-3 py-1.5 rounded-lg text-white/70 cursor-pointer hover:text-white transition-colors"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => navigate('/pricing')}
                  className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r cursor-pointer from-green-400/80 to-indigo-500/80 text-white hover:from-green-500 hover:to-indigo-500 transition-all shadow-lg hover:shadow-indigo-500/20"
                >
                  Upgrade
                </button>
              </div>
            </div>

            {/* Progress indicator */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 10, ease: "linear" }}
              className="absolute bottom-1 left-0 mx-3 right-0 h-0.5 bg-gradient-to-r from-green-400 to-indigo-400 origin-left"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UsageLimitAlert;
