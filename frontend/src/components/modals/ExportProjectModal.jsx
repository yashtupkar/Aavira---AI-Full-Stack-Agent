// import axios from "axios";
// import { motion, AnimatePresence } from "framer-motion";
// import { Download, X, Zap, Check, FileArchive, Loader2 } from "lucide-react";
// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-hot-toast";

// const ExportProjectModal = ({ isOpen, onClose, sessionId }) => {
//   const [projectData, setProjectData] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [isDownloading, setIsDownloading] = useState(false);
//   const apiURL = import.meta.env.VITE_BASE_URL;

//   const fetchProject = async () => {
//     try {
//       setIsLoading(true);
//       const response = await axios.get(`${apiURL}/api/projectDetails/${sessionId}`);
//         setProjectData(response.data.project);
//         console.log(response.data.project)
//       setError(null);
//     } catch (err) {
//       console.error("Error fetching project:", err);
//       setError("Failed to load project details");
//       setProjectData(null);
//     } finally {
//       setIsLoading(false);
//     }
//   };

// const exportProject = async (sessionId) => {
//      try {
//        const response = await axios.post(
//          `${apiURL}/api/export/export/${sessionId}`,
//          null,
//          {
//            responseType: "blob", // Important: tells Axios to treat it as binary
//          }
//        );

//        const projectTitle =
//          response.headers["x-project-title"]?.replace(/[<>:"/\\|?*]+/g, "_") ||
//          sessionId;

//        const blob = new Blob([response.data], { type: "application/zip" });
//        const url = window.URL.createObjectURL(blob);

//        const a = document.createElement("a");
//        a.href = url;
//        a.download = `${projectTitle}.zip`; // You can replace with project title if needed
//        document.body.appendChild(a);
//        a.click();
//        a.remove();
//        toast.success("Project exported successfully");

//        window.URL.revokeObjectURL(url);
//      } catch (error) {
//        console.error("Download failed:", error);
//      }
//    };

//   useEffect(() => {
//     if (isOpen && sessionId) {
//       fetchProject();
//     }
//   }, [isOpen, sessionId]);

//   const navigate = useNavigate();
//   if (!isOpen) return null;

//   return (
//     <AnimatePresence>
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         transition={{ duration: 0.3, ease: "easeInOut" }}
//         className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
//       >
//         <motion.div
//           initial={{ scale: 0.95, y: 20, opacity: 0 }}
//           animate={{ scale: 1, y: 0, opacity: 1 }}
//           exit={{ scale: 0.95, opacity: 0 }}
//           transition={{
//             type: "spring",
//             damping: 20,
//             stiffness: 300,
//             delay: 0.1,
//           }}
//           className="relative bg-gray-950 border border-gray-700/50 rounded-2xl shadow-xl overflow-hidden w-full max-w-md"
//         >
//           {/* Glow effect */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 0.3 }}
//             transition={{ delay: 0.4 }}
//             className="absolute inset-0 pointer-events-none"
//             style={{
//               background:
//                 "radial-gradient(circle at 50% 50%, rgba(16,185,129,0.3) 0%, rgba(0,0,0,0) 60%)",
//             }}
//           />

//           <div className="relative p-6 sm:p-8">
//             <button
//               onClick={onClose}
//               className="absolute cursor-pointer top-5 right-5 text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-800"
//             >
//               <X className="w-5 h-5" />
//             </button>

//             <motion.div
//               initial={{ scale: 0, rotate: -30 }}
//               animate={{ scale: 1, rotate: 0 }}
//               transition={{
//                 type: "spring",
//                 delay: 0.2,
//                 stiffness: 300,
//                 damping: 15,
//               }}
//               className="flex justify-center mb-4"
//             >
//               <div className="p-3 border bg-emerald-500/20 border-emerald-300 rounded-xl shadow-lg">
//                 <FileArchive size={40} className="text-emerald-400" />
//               </div>
//             </motion.div>

//             {isLoading ? (
//               <div className="flex flex-col items-center justify-center h-40">
//                 <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
//                 <p className="mt-3 text-gray-400">Loading project details...</p>
//               </div>
//             ) : error ? (
//               <div className="text-center py-8">
//                 <p className="text-red-400 mb-3">{error}</p>
//                 <button
//                   onClick={fetchProject}
//                   className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
//                 >
//                   Retry
//                 </button>
//               </div>
//             ) : (
//               <>
//                 <motion.div
//                   initial={{ opacity: 0, y: 10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   transition={{ delay: 0.3 }}
//                   className="text-center mb-6"
//                 >
//                   <span className="inline-block bg-emerald-500/20 text-emerald-400 text-xs font-medium px-3 py-1 rounded-full mb-3">
//                     EXPORT PROJECT
//                   </span>
//                   <h3 className="text-2xl font-bold text-white mb-2">
//                     {projectData?.projectTitle || "Untitled Project"}
//                   </h3>
//                   <p className="text-gray-400 truncate text-xs ">
//                     {projectData?.explanation || "Ready for export"}
//                   </p>
//                 </motion.div>

//                 <motion.div
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   transition={{ delay: 0.4 }}
//                   className="mb-6 bg-gray-900/50 p-4 rounded-lg border border-gray-800"
//                 >
//                   <div className="grid grid-cols-2 gap-2 mb-4">
//                     <div>
//                       <p className="text-xs text-gray-500">Format</p>
//                       <p className="text-sm font-medium text-white">
//                         ZIP Archive
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs text-gray-500">Size</p>
//                       <p className="text-sm font-medium text-white">
                    
//                         ~15MB
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs text-gray-500">Created</p>
//                       <p className="text-sm font-medium text-white">
//                         {new Date(
//                           projectData?.createdAt || Date.now()
//                         ).toLocaleDateString()}
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs text-gray-500">Version</p>
//                       <p className="text-sm font-medium text-white">
//                         {projectData?.version || "1.0"}
//                       </p>
//                     </div>
//                   </div>

//                   <button
//                     onClick={() => {
//                         exportProject(sessionId);
//                     }}
//                     disabled={isDownloading}
//                     className="w-full py-2.5 px-4 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-500 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
//                   >
//                     {isDownloading ? (
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                     ) : (
//                       <Download className="w-4 h-4" />
//                     )}
//                     <span>
//                       {isDownloading
//                         ? "Preparing Download..."
//                         : "Download Project"}
//                     </span>
//                   </button>
//                   <p className="text-xs text-center text-gray-500 mt-2">
//                     {projectData?.watermark
//                       ? "Includes watermark"
//                       : "No watermark included"}
//                   </p>
//                 </motion.div>
//               </>
//             )}

//             {error && (
//               <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 className="text-center text-red-400 text-sm mb-4"
//               >
//                 {error}
//               </motion.div>
//             )}
//           </div>

//           {/* Floating particles */}
//           {[...Array(5)].map((_, i) => (
//             <motion.div
//               key={i}
//               initial={{
//                 opacity: 0,
//                 scale: 0.5,
//                 x: Math.random() * 100 - 50,
//                 y: Math.random() * 100 - 50,
//               }}
//               animate={{
//                 opacity: [0, 0.3, 0],
//                 scale: [0.5, 1, 0.5],
//                 y: [0, Math.random() * 40 - 20],
//               }}
//               transition={{
//                 delay: 1.5 + i * 0.2,
//                 duration: 4,
//                 repeat: Infinity,
//                 repeatType: "reverse",
//                 ease: "easeInOut",
//               }}
//               className="absolute w-2 h-2 bg-emerald-400 rounded-full"
//               style={{
//                 left: `${10 + i * 15}%`,
//                 top: `${20 + i * 10}%`,
//                 filter: "blur(1px)",
//               }}
//             />
//           ))}
//         </motion.div>
//       </motion.div>
//     </AnimatePresence>
//   );
// };

// export default ExportProjectModal;
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Zap, Check, FileArchive, Loader2, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const ExportProjectModal = ({ isOpen, onClose, sessionId }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);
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
              "radial-gradient(circle at 50% 50%, rgba(16,185,129,0.3) 0%, rgba(0,0,0,0) 60%)",
          }}
        />

        <div className="relative p-6 sm:p-8">
          <button
            onClick={onClose}
            className="absolute cursor-pointer top-5 right-5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            disabled={isDownloading}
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
            <div className="p-3 border bg-emerald-100 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-300 rounded-xl shadow-lg">
              {downloadComplete ? (
                <CheckCircle size={40} className="text-emerald-500 dark:text-emerald-400" />
              ) : (
                <FileArchive size={40} className="text-emerald-500 dark:text-emerald-400" />
              )}
            </div>
          </motion.div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-40">
              <Loader2 className="w-8 h-8 text-emerald-500 dark:text-emerald-400 animate-spin" />
              <p className="mt-3 text-gray-500 dark:text-gray-400">Loading project details...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500 dark:text-red-400 mb-3">{error}</p>
              <button
                onClick={fetchProject}
                className="text-emerald-500 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 text-sm font-medium"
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
                <span className="inline-block bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium px-3 py-1 rounded-full mb-3">
                  EXPORT PROJECT
                </span>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {projectData?.projectTitle || "Untitled Project"}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 truncate text-sm">
                  {downloadComplete
                    ? "Export complete!"
                    : projectData?.explanation || "Ready for export"}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mb-6 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-800"
              >
                {!downloadComplete && (
                  <>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="flex flex-col items-center justify-center p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Format</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          ZIP Archive
                        </p>
                      </div>

                      <div className="flex flex-col items-center justify-center p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(
                            projectData?.createdAt || Date.now()
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => exportProject(sessionId)}
                      disabled={isDownloading || downloadComplete}
                      className="w-full py-2.5 px-4 rounded-lg cursor-pointer bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600/90 dark:hover:bg-emerald-500 border border-emerald-500 dark:border-emerald-500 text-white font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isDownloading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span>
                        {isDownloading
                          ? "Preparing Export..."
                          : "Export Project"}
                      </span>
                    </button>
                  </>
                )}

                {downloadComplete && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-8"
                  >
                    <Check className="w-12 h-12 text-emerald-500 dark:text-emerald-400 mb-4" />
                    <p className="text-emerald-500 dark:text-emerald-400 font-medium">
                      Download complete!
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

export default ExportProjectModal;