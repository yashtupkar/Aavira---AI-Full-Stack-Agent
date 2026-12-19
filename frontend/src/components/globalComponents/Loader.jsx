// components/Loader.jsx
import React from "react";
import {motion} from 'framer-motion'

const Loader = ({ text = "Loading...", subtext = "" }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <motion.div
        className="text-center"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        <div className="relative mb-2">
          
         
          <motion.div
            className="w-20 h-20 mx-auto rounded-full overflow-hidden flex items-center justify-center animate-pulse"
      
          >
            
            <img
              src="/assets/logo3d.png" // Replace with your actual logo path
              alt="Logo"
              className="w-36 h-36 object-contain rounded-full border border-gray-600"
            />
          </motion.div>
        </div>

        {text && (
          <motion.h3
            className="text-white text-xl font-semibold mt-4 mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {text}
          </motion.h3>
        )}
      
        {subtext && (
          <motion.p
            className="text-gray-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            {subtext}
          </motion.p>
        )}
      </motion.div>
    </div>
  );
};

export default Loader;
