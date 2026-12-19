import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Loader2, Check } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { toast } from "react-hot-toast";

const ExportProjectModal = ({ isOpen, onClose, sessionId }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);
  const dropdownRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (event.target.closest?.('[data-modal-trigger="export"]')) return;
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

  const exportProject = async (sessionId) => {
    try {
      setIsDownloading(true);
      setDownloadComplete(false);

      const response = await axios.post(
        `${apiURL}/api/export/export/${sessionId}`,
        null,
        { responseType: "blob" }
      );

      const projectTitle =
        response.headers["x-project-title"]?.replace(/[<>:"/\\|?*]+/g, "_") ||
        sessionId;

      const blob = new Blob([response.data], { type: "application/zip" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectTitle}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      // Show success state
      setDownloadComplete(true);
      toast.success("Project exported successfully");

      // Auto-close after 2 seconds
      setTimeout(() => {
        onClose();
        setDownloadComplete(false);
      }, 2000);

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to export project");
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    if (isOpen && sessionId) {
      fetchProject();
    }
  }, [isOpen, sessionId]);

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
            <div>
              <h3 className="text-sm font-semibold text-white">
                Export Project
              </h3>
              <p className="text-xs text-zinc-400 truncate mt-0.5">
                {projectData?.projectTitle || "Untitled Project"}
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-6">
                <Loader2 className="w-5 h-5 text-emerald-400 animate-spin mb-2" />
                <p className="text-xs text-zinc-400">
                  Loading project details...
                </p>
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
                {!downloadComplete ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-2.5 bg-[#272726] border border-white/10 rounded-xl text-center">
                        <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Format
                        </p>
                        <p className="text-xs font-semibold text-white mt-0.5">
                          ZIP Archive
                        </p>
                      </div>
                      <div className="p-2.5 bg-[#272726] border border-white/10 rounded-xl text-center">
                        <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium">
                          Created
                        </p>
                        <p className="text-xs font-semibold text-white mt-0.5">
                          {new Date(
                            projectData?.createdAt || Date.now()
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => exportProject(sessionId)}
                      disabled={isDownloading}
                      className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-xs cursor-pointer"
                    >
                      {isDownloading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isDownloading ? "Preparing ZIP..." : "Download ZIP"}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-4 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                      <Check className="w-5 h-5 text-emerald-400" />
                    </div>
                    <p className="text-white font-medium text-sm">
                      Download Started!
                    </p>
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

export default ExportProjectModal;
