import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Cloud, Loader2, Globe, Info, ChevronRight, ShieldCheck } from "lucide-react";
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
  const [customUrl, setCustomUrl] = useState("");
  const [visibility, setVisibility] = useState("Anyone");
  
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
          className="absolute top-full right-0 mt-3 w-[360px] bg-[#121212] border border-zinc-800 rounded-xl shadow-2xl z-[100] overflow-hidden origin-top-right p-5 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-0.5">
            <h3 className="text-lg font-bold text-white tracking-tight">Publish your app</h3>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
              <p className="text-xs text-zinc-500">Preparing deployment...</p>
            </div>
          ) : error ? (
            <div className="text-center py-6">
              <p className="text-red-400 text-xs mb-2">{error}</p>
              <button
                onClick={fetchProject}
                className="text-xs text-blue-500 hover:text-blue-400 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {!deployComplete ? (
                <div className="flex flex-col gap-5">
                  {/* Published URL Section */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">Published URL</span>
                      <Info size={12} className="text-zinc-500 cursor-help" />
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      Enter your URL, or leave empty to auto-generate.
                    </p>
                    <input
                      type="text"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      placeholder="published-url.devplex.app"
                      className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-zinc-700 transition-colors"
                    />
                    <button className="w-fit px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-md text-[10px] font-bold text-zinc-400 transition-colors">
                      Add custom domain
                    </button>
                  </div>

                  {/* Visibility Section */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">Who can visit?</span>
                      <Info size={12} className="text-zinc-500 cursor-help" />
                    </div>
                    <div className="relative">
                      <select 
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="appearance-none bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 pr-8 text-xs text-white focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer font-medium"
                      >
                        <option>Anyone</option>
                        <option>Only me</option>
                        <option>Team</option>
                      </select>
                      <ChevronRight size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 text-zinc-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Website Info Section */}
                  <button className="flex items-center justify-between py-1 group border-t border-zinc-800/50 pt-3">
                    <span className="text-xs font-semibold text-white group-hover:text-zinc-300 transition-colors">Website info</span>
                    <ChevronRight size={14} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                  </button>

                  {/* Footer Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <button className="flex-1 py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-white transition-all active:scale-[0.98]">
                      Security
                    </button>
                    <button
                      onClick={deployToNetlify}
                      disabled={isDeploying}
                      className="flex-1 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isDeploying ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Publish"
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-blue-500 bg-blue-500/5 rounded-2xl border border-blue-500/20">
                  <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-3">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="font-bold text-base mb-1">Published!</p>
                  {deploymentUrl && (
                    <a
                      href={deploymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 text-xs text-white hover:text-blue-400 font-bold underline underline-offset-4"
                    >
                      View Live App
                    </a>
                  )}
                  <button 
                    onClick={() => setDeployComplete(false)}
                    className="mt-6 text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors font-medium"
                  >
                    Back to settings
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DeployProjectModal;
