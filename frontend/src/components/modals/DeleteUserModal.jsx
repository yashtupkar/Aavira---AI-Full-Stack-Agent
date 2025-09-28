import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, AlertTriangle, Loader2, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom"; // Add this import
import { logout } from "../../../redux/authSlice";

const DeleteUserPopup = ({ isOpen, onClose }) => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate(); // Add this hook
  const [emailConfirmation, setEmailConfirmation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
    const [isDeleted, setIsDeleted] = useState(false); // Add success state
    
      const dispatch = useDispatch();

  const handleDeleteUser = async () => {
    if (!emailConfirmation || emailConfirmation !== user?.email) {
      setError("Please enter your email correctly to confirm deletion");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${apiURL}/auth/delete-user/${user._id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete user account");
      }

      // Set success state
      setIsDeleted(true);

      // Redirect to home page after 2 seconds
        setTimeout(() => {
           localStorage.removeItem("token");
           localStorage.removeItem("userId");
           localStorage.removeItem("user");
           dispatch(logout());
        navigate("/"); // Redirect to home page
        onClose(); // Close the popup
      }, 2000);

      // You might want to dispatch a logout action here
    } catch (err) {
      setError(err.message || "An error occurred while deleting your account");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="fixed inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 300,
              delay: 0.1,
            }}
            className="relative bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700/50 rounded-2xl shadow-xl overflow-hidden w-full max-w-md"
          >
            {/* Success State */}
            {isDeleted ? (
              <div className="relative p-6 sm:p-8">
                {/* Success Glow effect */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.3 }}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(34,197,94,0.3) 0%, rgba(0,0,0,0) 60%)",
                  }}
                />

                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 15,
                  }}
                  className="flex justify-center mb-4"
                >
                  <div className="p-3 bg-green-100 dark:bg-green-500/20 border border-green-200 dark:border-green-300 rounded-xl shadow-lg">
                    <CheckCircle
                      size={40}
                      className="text-green-500 dark:text-green-400"
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <span className="inline-block bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 text-xs font-medium px-3 py-1 rounded-full mb-3">
                    SUCCESS
                  </span>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Account Deleted Successfully
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Your account has been permanently deleted. Redirecting to
                    home page...
                  </p>
                  <div className="mt-4">
                    <div className="w-8 h-1 bg-green-500 dark:bg-green-400 rounded-full mx-auto animate-pulse"></div>
                  </div>
                </motion.div>
              </div>
            ) : (
              <>
                {/* Glow effect */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.3 }}
                  transition={{ delay: 0.4 }}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(239,68,68,0.3) 0%, rgba(0,0,0,0) 60%)",
                  }}
                />

                <div className="relative p-6 sm:p-8">
                  <button
                    onClick={onClose}
                    className="absolute cursor-pointer top-5 right-5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    disabled={isLoading}
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      delay: 0.2,
                      stiffness: 300,
                      damping: 15,
                    }}
                    className="flex justify-center mb-4"
                  >
                    <div className="p-3 border bg-red-100 dark:bg-red-500/20 border-red-200 dark:border-red-300 rounded-xl shadow-lg">
                      <AlertTriangle
                        size={40}
                        className="text-red-500 dark:text-red-400"
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-center mb-6"
                  >
                    <span className="inline-block bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium px-3 py-1 rounded-full mb-3">
                      DELETE ACCOUNT
                    </span>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      Are you absolutely sure?
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      This action cannot be undone and will permanently delete
                      your account.
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="mb-6"
                  >
                    {/* Warning List */}
                    <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800 mb-6">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        This will permanently:
                      </p>
                      <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                        <li className="flex items-start gap-2">
                          <div className="w-1 h-1 bg-red-400 dark:bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Delete all projects and take them offline</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="w-1 h-1 bg-red-400 dark:bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>
                            Remove all project history records and netlify
                            deployments.
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="w-1 h-1 bg-red-400 dark:bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Remove you subscription</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <div className="w-1 h-1 bg-red-400 dark:bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span>Close all support cases</span>
                        </li>
                      </ul>
                    </div>

                    {/* Email Confirmation */}
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="email-confirm"
                          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                        >
                          Type your email to confirm
                        </label>
                        <input
                          id="email-confirm"
                          type="email"
                          value={emailConfirmation}
                          onChange={(e) => setEmailConfirmation(e.target.value)}
                          placeholder={user?.email || "Enter your email"}
                          className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors text-sm"
                          disabled={isLoading}
                        />
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 font-mono bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded border">
                        Expected: {user?.email}
                      </div>

                      {error && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3"
                        >
                          {error}
                        </motion.div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-4">
                        <button
                          onClick={onClose}
                          disabled={isLoading}
                          className="flex-1 px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 focus:ring-2 focus:ring-gray-500 transition-colors disabled:opacity-50 font-medium text-sm"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDeleteUser}
                          disabled={
                            isLoading || emailConfirmation !== user?.email
                          }
                          className="flex-1 px-4 py-2.5 bg-red-600 dark:bg-red-500 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 focus:ring-2 focus:ring-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm flex items-center justify-center gap-2"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Deleting Account...</span>
                            </>
                          ) : (
                            <>
                              <span>Delete Account</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DeleteUserPopup;
