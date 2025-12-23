import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Cloud, Loader2, Globe } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const DeployProjectModal = ({ isOpen, onClose, sessionId }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployComplete, setDeployComplete] = useState(false);
  const [deploymentUrl, setDeploymentUrl] = useState("");
  const dropdownRef = useRef(null);
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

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

      setDeploymentUrl(response?.data?.siteUrl || "");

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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl z-50 overflow-hidden origin-top-right"
        >
          <div className="p-3">
            <div className="flex flex-col gap-0.5 mb-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Deploy to Netlify
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {projectData?.projectTitle || "Untitled Project"}
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="w-5 h-5 text-teal-500 animate-spin mb-1" />
                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                  Loading details...
                </p>
              </div>
            ) : error ? (
              <div className="text-center py-2">
                <p className="text-red-500 text-xs mb-1">{error}</p>
                <button
                  onClick={fetchProject}
                  className="text-[10px] text-teal-500 hover:text-teal-600 font-medium"
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                {!deployComplete ? (
                  <>
                    <div className="flex items-center gap-2 mb-3 p-2 bg-gray-50 dark:bg-zinc-800 rounded-md">
                      <div className="p-1.5 bg-teal-100 dark:bg-teal-500/20 rounded-full">
                        <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-900 dark:text-white">
                          Netlify
                        </p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                          Static Site Hosting
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={deployToNetlify}
                      disabled={isDeploying}
                      className="w-full py-1.5 px-3 rounded-md bg-teal-500 hover:bg-teal-600 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-xs"
                    >
                      {isDeploying ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isDeploying ? "Deploying..." : "Deploy to Netlify"}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-3">
                    <Check className="w-8 h-8 text-teal-500 dark:text-teal-400 mb-2" />
                    <p className="text-teal-500 dark:text-teal-400 font-medium text-sm mb-2">
                      Deployed!
                    </p>
                    {deploymentUrl && (
                      <a
                        href={deploymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-300 text-xs underline"
                      >
                        View your site
                      </a>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DeployProjectModal;
