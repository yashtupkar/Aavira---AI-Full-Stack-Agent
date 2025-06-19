import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const WhatsNewPopup = ({ onClose }) => {
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = () => {
    setIsVisible(false);
    if (dontShowAgain) {
      // Store preference in localStorage
      localStorage.setItem('hidePopup', 'true');
    }
  };

  useEffect(() => {
    // Check if user previously chose to hide the popup
    const hidePopup = localStorage.getItem('hidePopup') === 'true';
    if (hidePopup) {
      setIsVisible(false);
    }
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden w-full max-w-md"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <motion.h1 
                className="text-2xl font-bold"
                initial={{ x: -10 }}
                animate={{ x: 0 }}
                transition={{ delay: 0.1 }}
              >
                What's New
              </motion.h1>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Writer Section */}
              <motion.section 
                className="space-y-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Writer</h2>
                <div className="pl-4 border-l-4 border-blue-400 space-y-2">
                  <motion.div 
                    className="flex items-center"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Gatherership</span>
                  </motion.div>
                  <motion.div 
                    className="pl-6 italic text-purple-600 dark:text-purple-400 font-medium"
                    whileHover={{ scale: 1.02 }}
                  >
                    SERVICIOUSLY
                  </motion.div>
                </div>
              </motion.section>

              <motion.div 
                className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent dark:via-gray-600"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.3 }}
              />

              {/* Templates Section */}
              <motion.section 
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Templates</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Use templates to generate with hand-crafted designs guaranteed to impress.
                </p>
                
                <motion.div 
                  className="flex items-center gap-3 cursor-pointer"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDontShowAgain(!dontShowAgain)}
                >
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors 
                    ${dontShowAgain ? 'bg-blue-500 border-blue-500' : 'border-gray-400 dark:border-gray-500'}`}>
                    {dontShowAgain && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Don't show this again</span>
                </motion.div>
              </motion.section>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 flex justify-end">
              <motion.button
                onClick={handleClose}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Got it!
              </motion.button>
            </div>

            {/* Close button */}
            <motion.button
              onClick={handleClose}
              className="absolute top-3 right-3 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              whileHover={{ rotate: 90 }}
            >
              <svg className="w-6 h-6 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default WhatsNewPopup;