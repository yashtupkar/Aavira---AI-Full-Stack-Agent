import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Check, Loader2, Globe, ExternalLink, Copy } from "lucide-react";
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
      if (response.data.project?.publishedUrl) {
        setDeploymentUrl(response.data.project.publishedUrl);
      }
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
      setError(null);

      const response = await axios.post(
        `${apiURL}/api/deploy/netlify/${sessionId}`
      );

      setDeploymentUrl(response?.data?.siteUrl || "");
      setDeployComplete(true);
      toast.success("Project built & deployed to Netlify");
    } catch (err) {
      console.error("Deployment failed:", err);
      const msg =
        err?.response?.data?.error || "Failed to build & deploy project";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsDeploying(false);
    }
  };

  const copyUrl = () => {
    if (!deploymentUrl) return;
    navigator.clipboard.writeText(deploymentUrl);
    toast.success("Live URL copied");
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

                    {deploymentUrl && (
                      <div className="mb-3 p-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex items-center justify-between gap-2">
                        <a
                          href={deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-zinc-700 dark:text-zinc-300 hover:underline truncate flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{deploymentUrl}</span>
                        </a>
                        <button
                          onClick={copyUrl}
                          type="button"
                          title="Copy URL"
                          className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <button
                      onClick={deployToNetlify}
                      disabled={isDeploying}
                      className="w-full py-1.5 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-xs"
                    >
                      {isDeploying ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isDeploying
                          ? "Building & Deploying..."
                          : deploymentUrl
                          ? "Redeploy to Netlify"
                          : "Deploy to Netlify"}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-3 text-center">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
                      <Check className="w-4 h-4 text-emerald-500" />
                    </div>
                    <p className="text-zinc-900 dark:text-zinc-100 font-medium text-xs mb-2">
                      Live on Netlify
                    </p>
                    {deploymentUrl && (
                      <div className="flex items-center gap-2">
                        <a
                          href={deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:opacity-90"
                        >
                          <span>Open Site</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          onClick={copyUrl}
                          type="button"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                      </div>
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
