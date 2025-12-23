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
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl z-50 overflow-hidden origin-top-right"
        >
          <div className="p-3">
            <div className="flex flex-col gap-0.5 mb-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Export Project
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {projectData?.projectTitle || "Untitled Project"}
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="w-5 h-5 text-emerald-500 animate-spin mb-1" />
                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                  Loading details...
                </p>
              </div>
            ) : error ? (
              <div className="text-center py-2">
                <p className="text-red-500 text-xs mb-1">{error}</p>
                <button
                  onClick={fetchProject}
                  className="text-[10px] text-emerald-500 hover:text-emerald-600 font-medium"
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                {!downloadComplete ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="p-1.5 bg-gray-50 dark:bg-zinc-800 rounded-md text-center">
                        <p className="text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
                          Format
                        </p>
                        <p className="text-xs font-medium text-gray-900 dark:text-white">
                          ZIP
                        </p>
                      </div>
                      <div className="p-1.5 bg-gray-50 dark:bg-zinc-800 rounded-md text-center">
                        <p className="text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
                          Created
                        </p>
                        <p className="text-xs font-medium text-gray-900 dark:text-white">
                          {new Date(
                            projectData?.createdAt || Date.now()
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => exportProject(sessionId)}
                      disabled={isDownloading}
                      className="w-full py-1.5 px-3 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-xs"
                    >
                      {isDownloading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isDownloading ? "Exporting..." : "Download ZIP"}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-3 text-emerald-500">
                    <Check className="w-8 h-8 mb-1" />
                    <p className="font-medium text-sm">Download Started!</p>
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
