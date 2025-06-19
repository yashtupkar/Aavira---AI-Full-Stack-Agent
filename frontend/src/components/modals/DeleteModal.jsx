import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, X, Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const DeleteProjectModal = ({
  isOpen,
  onClose,
  projectId,
  onDeleteSuccess,
}) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteComplete, setDeleteComplete] = useState(false);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/project/${projectId}`
      );
        setProjectData(response.data.project);
        console.log(response.data.project)
      setError(null);
    } catch (err) {
      console.error("Error fetching project:", err);
      setError("Failed to load project details");
      setProjectData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProject = async () => {
    try {
      setIsDeleting(true);

      await axios.delete(`${apiURL}/api/delete-project/${projectId}`);

      // Show success state
      setDeleteComplete(true);
      toast.success("Project deleted successfully");

      if (onDeleteSuccess) {
        onDeleteSuccess();
      }

      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
        setDeleteComplete(false);
      }, 2000);
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete project");
      setError("Failed to delete project. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (isOpen && projectId) {
      fetchProject();
    }
  }, [isOpen, projectId]);

  const navigate = useNavigate();
  if (!isOpen) return null;

  return (
  <AnimatePresence>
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
        {/* Glow effect - red instead of emerald */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 0.4 }}
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(220, 38, 38, 0.3) 0%, rgba(0,0,0,0) 60%)",
          }}
        />

        <div className="relative p-6 sm:p-8">
          <button
            onClick={onClose}
            className="absolute cursor-pointer top-5 right-5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            disabled={isDeleting}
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
              {deleteComplete ? (
                <CheckCircle size={40} className="text-red-500 dark:text-red-400" />
              ) : (
                <AlertTriangle size={40} className="text-red-500 dark:text-red-400" />
              )}
            </div>
          </motion.div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-40">
              <Loader2 className="w-8 h-8 text-red-500 dark:text-red-400 animate-spin" />
              <p className="mt-3 text-gray-500 dark:text-gray-400">Loading project details...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500 dark:text-red-400 mb-3">{error}</p>
              <button
                onClick={fetchProject}
                className="text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 text-sm font-medium"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-center mb-6"
              >
                <span className="inline-block bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium px-3 py-1 rounded-full mb-3">
                  DELETE PROJECT
                </span>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {projectData?.projectTitle || "Untitled Project"}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {deleteComplete
                    ? "Project deleted successfully"
                    : "This action cannot be undone. All project data will be permanently removed."}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mb-6 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800"
              >
                {!deleteComplete && (
                  <>
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={onClose}
                        disabled={isDeleting}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={deleteProject}
                        disabled={isDeleting || deleteComplete}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-red-500 hover:bg-red-600 dark:bg-red-600/90 dark:hover:bg-red-500 border border-red-500 dark:border-red-500 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        <span>
                          {isDeleting ? "Deleting..." : "Delete Permanently"}
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {deleteComplete && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-8"
                  >
                    <CheckCircle className="w-12 h-12 text-red-500 dark:text-red-400 mb-4" />
                    <p className="text-red-500 dark:text-red-400 font-medium">
                      Project deleted successfully
                    </p>
                  </motion.div>
                )}
              </motion.div>
            </>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-red-500 dark:text-red-400 text-sm mb-4"
            >
              {error}
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);
};

export default DeleteProjectModal;
