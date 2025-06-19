import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Cloud, Loader2, Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const DeployProjectModal = ({ isOpen, onClose, sessionId }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployComplete, setDeployComplete] = useState(false);
  const [deploymentUrl, setDeploymentUrl] = useState("");
  const apiURL = import.meta.env.VITE_BASE_URL;

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      setProjectData(response.data.project);
      setError(null);
    } catch (err) {
      console.error("Error fetching project:", err);
      setError("Failed to load project details");
      setProjectData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const deployToNetlify = async () => {
    try {
      setIsDeploying(true);
      setDeployComplete(false);

      // Simulate deployment (replace with actual API call)
      const response = await axios.post(
        `${apiURL}/api/deploy/netlify/${sessionId}`
      );

      // In a real implementation, you would get the URL from the response
      setDeploymentUrl(
        `https://${projectData?.projectTitle
          ?.toLowerCase()
          .replace(/\s+/g, "-")}.netlify.app`
      );

      setDeployComplete(true);
      toast.success("Project deployed to Netlify successfully");

      // Auto-close after 3 seconds
      setTimeout(() => {
        onClose();
        setDeployComplete(false);
      }, 3000);
    } catch (error) {
      console.error("Deployment failed:", error);
      toast.error("Failed to deploy project");
    } finally {
      setIsDeploying(false);
    }
  };

  useEffect(() => {
    if (isOpen && sessionId) {
      fetchProject();
    }
  }, [isOpen, sessionId]);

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
        {/* Glow effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 0.4 }}
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(20,184,166,0.3) 0%, rgba(0,0,0,0) 60%)",
          }}
        />

        <div className="relative p-6 sm:p-8">
          <button
            onClick={onClose}
            className="absolute cursor-pointer top-5 right-5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            disabled={isDeploying}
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
            <div className="p-3 border bg-teal-100 dark:bg-teal-500/20 border-teal-200 dark:border-teal-300 rounded-xl shadow-lg">
              {deployComplete ? (
                <Check size={40} className="text-teal-500 dark:text-teal-400" />
              ) : (
                <Globe size={40} className="text-teal-500 dark:text-teal-400" />
              )}
            </div>
          </motion.div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-40">
              <Loader2 className="w-8 h-8 text-teal-500 dark:text-teal-400 animate-spin" />
              <p className="mt-3 text-gray-500 dark:text-gray-400">Loading project details...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500 dark:text-red-400 mb-3">{error}</p>
              <button
                onClick={fetchProject}
                className="text-teal-500 dark:text-teal-400 hover:text-teal-600 dark:hover:text-teal-300 text-sm font-medium"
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
                <span className="inline-block bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-medium px-3 py-1 rounded-full mb-3">
                  DEPLOY TO NETLIFY
                </span>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {projectData?.projectTitle || "Untitled Project"}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 truncate text-sm">
                  {deployComplete
                    ? "Deployment successful!"
                    : "Ready to deploy to Netlify"}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mb-6 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800"
              >
                {!deployComplete ? (
                  <>
                    <div className="flex items-center justify-center gap-3 mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                      <Globe className="w-5 h-5 text-teal-500 dark:text-teal-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          Netlify
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Fast, reliable web hosting
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={deployToNetlify}
                      disabled={isDeploying}
                      className="w-full py-2.5 px-4 rounded-lg cursor-pointer bg-teal-500 hover:bg-teal-600 dark:bg-teal-600/90 dark:hover:bg-teal-500 border border-teal-500 dark:border-teal-500 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isDeploying ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>
                        {isDeploying ? "Deploying..." : "Deploy to Netlify"}
                      </span>
                    </button>
                  </>
                ) : (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-4"
                  >
                    <Check className="w-12 h-12 text-teal-500 dark:text-teal-400 mb-4" />
                    <p className="text-teal-500 dark:text-teal-400 font-medium mb-2">
                      Deployment complete!
                    </p>
                    {deploymentUrl && (
                      <a
                        href={deploymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-300 text-sm underline"
                      >
                        View your site
                      </a>
                    )}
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

export default DeployProjectModal;
