import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Check, Loader2, Globe, ExternalLink, Copy } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const DeployProjectModal = ({ isOpen, onClose, sessionId, onDeploySuccess }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployComplete, setDeployComplete] = useState(false);
  const [deploymentUrl, setDeploymentUrl] = useState("");
  const dropdownRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Close when clicking outside (ignore trigger button so toggle works cleanly)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (event.target.closest?.('[data-modal-trigger="deploy"]')) return;
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onCloseRef.current?.();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      const proj = response.data.project;
      setProjectData(proj);
      const live = proj?.netlifyUrl || proj?.publishedUrl || "";
      if (live) {
        setDeploymentUrl(live);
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

      const siteUrl = response?.data?.siteUrl || "";
      setDeploymentUrl(siteUrl);
      setDeployComplete(true);
      onDeploySuccess?.(siteUrl);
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
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.18 }}
          className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-[#1d1d1c]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden origin-top-right"
        >
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white">
                  Publish to Netlify
                </h3>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {projectData?.projectTitle || "Untitled Project"}
                </p>
              </div>
              {deploymentUrl && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-medium text-emerald-300 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-6">
                <Loader2 className="w-5 h-5 text-blue-400 animate-spin mb-2" />
                <p className="text-xs text-zinc-400">Loading project details...</p>
              </div>
            ) : error ? (
              <div className="text-center py-4 space-y-2">
                <p className="text-red-400 text-xs">{error}</p>
                <button
                  type="button"
                  onClick={fetchProject}
                  className="px-3 py-1 rounded-full bg-[#272726] border border-white/10 text-xs text-zinc-200 hover:text-white cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                {!deployComplete ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-[#272726] border border-white/10 rounded-xl">
                      <div className="p-2 bg-emerald-500/15 border border-emerald-500/25 rounded-full">
                        <Globe className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white">
                          Netlify Hosting
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Instant production build &amp; global CDN
                        </p>
                      </div>
                    </div>

                    {deploymentUrl && (
                      <div className="p-2.5 rounded-xl border border-white/10 bg-[#141413] flex items-center justify-between gap-2">
                        <a
                          href={deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-zinc-200 hover:text-white hover:underline truncate flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                          <span className="truncate">{deploymentUrl}</span>
                        </a>
                        <button
                          onClick={copyUrl}
                          type="button"
                          title="Copy URL"
                          className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={deployToNetlify}
                      disabled={isDeploying}
                      className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-xs cursor-pointer"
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
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-3 text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                      <Check className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">
                        Live on Netlify
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Your site is published and ready to share
                      </p>
                    </div>
                    {deploymentUrl && (
                      <div className="flex items-center gap-2 w-full justify-center pt-1">
                        <a
                          href={deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-zinc-950 text-xs font-medium hover:bg-zinc-200 transition-colors"
                        >
                          <span>Open Site</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={copyUrl}
                          type="button"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#272726] border border-white/10 text-xs text-zinc-200 hover:bg-[#30302f] cursor-pointer transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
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
