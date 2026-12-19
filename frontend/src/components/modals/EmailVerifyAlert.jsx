import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { useSelector } from "react-redux";

const EmailVerifyAlert = () => {
  const [visible, setVisible] = useState(true);

  const navigate = useNavigate();
  const apiURL = import.meta.env.VITE_BASE_URL;

  // const fetchUser = async () => {
  //   try {
  //     const userId = localStorage.getItem("userId");

  //     if (!userId) return;

  //     const { data } = await axios.post(`${apiURL}/auth/user`, { userId });

  //     if (data) {
  //       setUser(data.user);
  //     } else {
  //       console.log("Error");
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  // useEffect(() => {
  //   fetchUser();
  // }, []);

  const { user } = useSelector((state) => state.auth);
  const handleVerification = async (req, res) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const userId = user?._id;

      if (!userId) {
        toast.error("User not found. Please login again.");
        return;
      }

      const { data } = await axios.post(
        `${apiURL}/auth/send-verification-otp`,
        { userId }
      );

      if (data.success) {
        toast.success("OTP sent on registered Email.");
        navigate("/verify-account");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem("email-verify-popup-dismissed", "true");
  };

  const isPopupDismissed = localStorage.getItem("email-verify-popup-dismissed");

 return (
  <>
    {user && !user.isAccountVerified && !isPopupDismissed && (
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-4 right-4  flex justify-center px-4 z-50 pointer-events-none"
          >
            <div className="relative max-w-lg w-full pointer-events-auto bg-white/90 dark:bg-zinc-800 backdrop-blur-2xl rounded-2xl border border-gray-200 dark:border-zinc-900 shadow-lg dark:shadow-2xl p-5 flex items-start">
              {/* Icon */}
              <div className="flex-shrink-0 p-2 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-500/20 dark:to-indigo-500/20">
                <svg
                  className="w-5 h-5 text-blue-500 dark:text-blue-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M16 12H8m8 0a4 4 0 10-8 0 4 4 0 008 0zM4 6h16M4 6a2 2 0 012-2h12a2 2 0 012 2m-2 12H6a2 2 0 01-2-2V6"
                  />
                </svg>
              </div>

              {/* Text */}
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                  Verify your email
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-white/70">
                  Please verify your email address to continue using all
                  features.
                </p>
              </div>

              {/* Actions */}
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => handleDismiss()}
                  className="text-xs px-3 py-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:text-white/70 dark:hover:text-white transition-colors"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => handleVerification()}
                  className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-400 to-indigo-500 dark:from-blue-400/80 dark:to-indigo-500/80 text-white hover:from-blue-500 hover:to-indigo-600 dark:hover:from-blue-500 dark:hover:to-indigo-500 transition-all shadow-md hover:shadow-lg shadow-blue-200 dark:shadow-indigo-500/20"
                >
                  Verify Email
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    )}
  </>
);
};

export default EmailVerifyAlert;
