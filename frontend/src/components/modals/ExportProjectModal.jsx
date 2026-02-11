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
          className="absolute top-full right-0 mt-3 w-64 bg-[#121212] border border-zinc-800 rounded-xl shadow-2xl z-[100] overflow-hidden origin-top-right p-4 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-bold text-white tracking-tight">Export Project</h3>
            <p className="text-[11px] text-zinc-500 truncate">
              {projectData?.projectTitle || "Untitled Project"}
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-6">
              <Loader2 className="w-6 h-6 text-emerald-500 animate-spin mb-2" />
              <p className="text-[10px] text-zinc-600 font-medium">Preparing files...</p>
            </div>
          ) : error ? (
            <div className="text-center py-4">
              <p className="text-red-400 text-[11px] mb-2">{error}</p>
              <button
                onClick={fetchProject}
                className="text-[10px] text-emerald-500 hover:text-emerald-400 font-bold underline"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {!downloadComplete ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between p-2.5 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-zinc-600 uppercase font-bold tracking-wider">Format</span>
                      <span className="text-[11px] text-zinc-300 font-bold">ZIP Archive</span>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
                      <Download className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                  </div>

                  <button
                    onClick={() => exportProject(sessionId)}
                    disabled={isDownloading}
                    className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-[11px]"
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
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-emerald-500 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2.5">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="font-bold text-[13px]">Ready!</p>
                  <p className="text-[10px] text-emerald-600 font-medium mt-0.5">Check your downloads</p>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ExportProjectModal;
