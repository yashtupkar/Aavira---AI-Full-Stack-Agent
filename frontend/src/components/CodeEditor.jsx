// import React, { useState, useEffect, useCallback } from "react";
// import {
//   SandpackProvider,
//   SandpackLayout,
//   SandpackCodeEditor,
//   SandpackPreview,
//   SandpackFileExplorer,
// } from "@codesandbox/sandpack-react";
// import axios from "axios";
// import {
//   Code,
//   FolderClock,
//   GalleryThumbnails,
//   Maximize,
//   Minimize,
//   RefreshCw,
// } from "lucide-react";
// import Lookup from '../../Data/Lookup';
// import { useAppTheme } from "../context/AppThemeContext";

// const CodeEditor = ({ sessionId, refetch }) => {
//   const [activeTab, setActiveTab] = useState("code");
//   const [files, setFiles] = useState(Lookup?.DEFAULT_FILE);
//   const [isMaximized, setIsMaximized] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const {isDarkTheme} = useAppTheme();
//   const [isDarkMode, setIsDarkMode]=useState(true);// Default to dark mode
//   const apiURL = import.meta.env.VITE_BASE_URL;

//   // Check for dark mode preference
//   useEffect(() => {
//     const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
//     setIsDarkMode(mediaQuery.matches);

//     const handler = (e) => setIsDarkMode(e.matches);
//     mediaQuery.addEventListener('change', handler);

//     return () => mediaQuery.removeEventListener('change', handler);
//   }, []);

//   const fetchProjectFiles = useCallback(async () => {
//     if (!sessionId) {
//       setFiles(Lookup.DEFAULT_FILE);
//       return;
//     }

//     try {
//       setLoading(true);
//       setError(null);

//       const response = await axios.get(`${apiURL}/api/projects/${sessionId}`);

//       const { files: responseFiles } = response.data;

//       if (!Array.isArray(responseFiles)) {
//         throw new Error("Server returned invalid files format");
//       }

//       if (responseFiles.length === 0) {
//         setFiles(Lookup.DEFAULT_FILE);
//         setError("No files found in this project.");
//         return;
//       }

//       const formattedFiles = {};
//       for (const file of responseFiles) {
//         if (!file || !file.filename) {
//           console.warn("Skipping invalid file:", file);
//           continue;
//         }

//         const safeFilename = file.filename.startsWith("/")
//           ? file.filename
//           : `/${file.filename}`;

//         formattedFiles[safeFilename] = {
//           code: typeof file.code === "string" ? file.code : "",
//           type: file.type || "tsx",
//         };
//       }

//       const mergedFiles = { ...Lookup.DEFAULT_FILE, ...formattedFiles };

//       setFiles(mergedFiles);
//       setTimeout(() => {
//         setActiveTab("preview");
//       }, 2000);
//     } catch (err) {
//       console.error("Fetch error:", err);
//       setError(
//         err.response?.data?.message ||
//           err.message ||
//           "Failed to load project files"
//       );
//       setFiles(Lookup.DEFAULT_FILE);
//     } finally {
//       setLoading(false);
//     }
//   }, [sessionId]);

//   useEffect(() => {
//     fetchProjectFiles();
//   }, [fetchProjectFiles]);

//   useEffect(() => {
//     if (refetch) {
//       fetchProjectFiles();
//       setActiveTab('code');
//     }
//   }, [refetch, fetchProjectFiles]);

//   const [isSmallScreen, setIsSmallScreen] = useState(false);

//   useEffect(() => {
//     const checkScreen = () => {
//       setIsSmallScreen(window.innerWidth < 768);
//     };

//     checkScreen(); // initial check

//     window.addEventListener("resize", checkScreen);
//     return () => window.removeEventListener("resize", checkScreen);
//   }, []);

//   const handleRefresh = () => {
//     fetchProjectFiles();
//   };

//   if (loading) return (
//     <div className="flex items-center justify-center bg-white dark:bg-black min-h-screen">
//       <div className="text-center flex flex-col items-center">
//         <FolderClock size={50} className="text-gray-500 dark:text-gray-300" />
//         <p className="text-gray-500 dark:text-gray-300 mt-2">Loading...</p>
//       </div>
//     </div>
//   );

//   return (
//     <div className="bg-white dark:bg-black">
//       <div className="bg-white dark:bg-[#181818] w-full p-2 border border-gray-300 dark:border-white/10 flex items-center justify-between">
//         <div className="flex w-fit rounded items-center gap-2 flex-wrap shrink-0">
//           <h2
//             onClick={() => setActiveTab("code")}
//             className={`text-xs flex gap-1 items-center cursor-pointer py-1 px-2 rounded  ${
//               activeTab === "code"
//                 ? " bg-blue-500 text-white "
//                 : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800 "
//             }`}
//           >
//             Code <Code size={18} />
//           </h2>

//           <h2
//             onClick={() => setActiveTab("preview")}
//             className={`text-xs cursor-pointer flex gap-1 items-center py-1 px-2 rounded  ${
//               activeTab === "preview"
//                 ? " bg-blue-500 text-white "
//                 : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800 "
//             }`}
//           >
//             Preview <GalleryThumbnails size={18} />
//           </h2>
//         </div>

//         <button
//           onClick={handleRefresh}
//           className="text-gray-700 text-xs dark:text-gray-300  e cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded"
//         >
//           <RefreshCw size={18} /> Refresh Files
//         </button>
//       </div>

//       {error && (
//         <div
//           className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded relative"
//           role="alert"
//         >
//           {error}
//         </div>
//       )}

//       <SandpackProvider
//         files={files}
//        theme="dark"
//         template="react"
//         options={{
//           externalResources: [
//             "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4",
//           ],
//           classes: {
//             "sp-layout": "rounded-b-lg",
//             "sp-stack": "h-full",
//             "sp-tabs": "bg-gray-100 dark:bg-[#1E1E1E] border-b border-gray-200 dark:border-gray-700",
//             "sp-tabs-scrollable-container": "bg-gray-100 dark:bg-[#1E1E1E]",
//             "sp-tab-button": "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white",
//             "sp-tab-button-active": "text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 dark:border-blue-400",
//             "sp-icon-standalone": "text-gray-700 dark:text-gray-300",
//           },
//         }}
//         customSetup={{
//           dependencies: {
//             ...Lookup.DEPENDENCY,
//           },
//           entry: "/index.js",
//         }}
//       >
//         <SandpackLayout>
//           {activeTab === "code" ? (
//             <>
//               {isSmallScreen ? (
//                 <>
//                   <div className="flex overflow-x-scroll">
//                     <div className="flex flex-col ">
//                       <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
//                         Files
//                       </h1>
//                       <SandpackFileExplorer style={{ height: "97vh" }} />
//                     </div>
//                     <SandpackCodeEditor
//                       style={{ height: "97vh" }}
//                       showLineNumbers
//                       showInlineErrors
//                       showTabs
//                     />
//                   </div>
//                 </>
//               ) : (
//                 <>
//                   <div className="flex flex-col">
//                     <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
//                       Files
//                     </h1>
//                     <SandpackFileExplorer style={{ height: "75vh" }} />
//                   </div>
//                   <SandpackCodeEditor
//                     style={{ height: "80vh" }}
//                     showLineNumbers
//                     showInlineErrors
//                     showTabs
//                   />
//                 </>
//               )}
//             </>
//           ) : (
//             <div
//               className={`transition-all duration-300 bg-white dark:bg-gray-900 ${
//                 isMaximized
//                   ? "fixed top-0 left-0 w-full h-screen z-[9999]"
//                   : "relative w-full h-[97vh] md:h-[80vh]"
//               }`}
//             >
//               <button
//                 onClick={() => setIsMaximized(!isMaximized)}
//                 className="absolute top-0 right-0 z-40 px-4 py-2 bg-white dark:bg-gray-900 text-gray-600 dark:text-white rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 transition"
//               >
//                 {isMaximized ? <Minimize size={20} /> : <Maximize size={20} />}
//               </button>
//               <SandpackPreview
//                 showNavigator
//                 className="w-full h-full"
//                 style={{ background: isDarkMode ? '#1E1E1E' : '#FFFFFF' }}
//               />
//             </div>
//           )}
//         </SandpackLayout>
//       </SandpackProvider>
//     </div>
//   );
// };

// export default CodeEditor;

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   SandpackProvider,
//   SandpackLayout,
//   SandpackCodeEditor,
//   SandpackPreview,
//   SandpackFileExplorer,
//   useSandpack,
// } from "@codesandbox/sandpack-react";
// import axios from "axios";
// import {
//   Code,
//   FolderClock,
//   GalleryThumbnails,
//   Maximize,
//   Minimize,
//   RefreshCw,
// } from "lucide-react";
// import Lookup from '../../Data/Lookup';
// import { useAppTheme } from "../context/AppThemeContext";

// const CodeEditor = ({ sessionId, refetch, onError }) => {
//   const [activeTab, setActiveTab] = useState("code");
//   const [files, setFiles] = useState(Lookup?.DEFAULT_FILE);
//   const [isMaximized, setIsMaximized] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const { isDarkTheme } = useAppTheme();
//   const [isDarkMode, setIsDarkMode] = useState(true);
//   const [sandpackError, setSandpackError] = useState(null);
//   const [activeFile, setActiveFile] = useState("/App.js"); // Track active file
//   const apiURL = import.meta.env.VITE_BASE_URL;

//   // Check for dark mode preference
//   useEffect(() => {
//     const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
//     setIsDarkMode(mediaQuery.matches);

//     const handler = (e) => setIsDarkMode(e.matches);
//     mediaQuery.addEventListener("change", handler);

//     return () => mediaQuery.removeEventListener("change", handler);
//   }, []);

//   const fetchProjectFiles = useCallback(async () => {
//     if (!sessionId) {
//       setFiles(Lookup.DEFAULT_FILE);
//       return;
//     }

//     try {
//       setLoading(true);
//       setError(null);

//       const response = await axios.get(`${apiURL}/api/projects/${sessionId}`);

//       const { files: responseFiles } = response.data;

//       if (!Array.isArray(responseFiles)) {
//         throw new Error("Server returned invalid files format");
//       }

//       if (responseFiles.length === 0) {
//         setFiles(Lookup.DEFAULT_FILE);
//         setError("No files found in this project.");
//         return;
//       }

//       const formattedFiles = {};
//       for (const file of responseFiles) {
//         if (!file || !file.filename) {
//           console.warn("Skipping invalid file:", file);
//           continue;
//         }

//         const safeFilename = file.filename.startsWith("/")
//           ? file.filename
//           : `/${file.filename}`;

//         formattedFiles[safeFilename] = {
//           code: typeof file.code === "string" ? file.code : "",
//           type: file.type || "tsx",
//         };
//       }

//       const mergedFiles = { ...Lookup.DEFAULT_FILE, ...formattedFiles };

//       setFiles(mergedFiles);
//       setTimeout(() => {
//         setActiveTab("preview");
//       }, 2000);
//     } catch (err) {
//       console.error("Fetch error:", err);
//       setError(
//         err.response?.data?.message ||
//           err.message ||
//           "Failed to load project files"
//       );
//       setFiles(Lookup.DEFAULT_FILE);
//     } finally {
//       setLoading(false);
//     }
//   }, [sessionId]);

//   useEffect(() => {
//     fetchProjectFiles();
//   }, [fetchProjectFiles]);

//   useEffect(() => {
//     if (refetch) {
//       fetchProjectFiles();
//       setActiveTab("code");
//     }
//   }, [refetch, fetchProjectFiles]);

//   const [isSmallScreen, setIsSmallScreen] = useState(false);

//   useEffect(() => {
//     const checkScreen = () => {
//       setIsSmallScreen(window.innerWidth < 768);
//     };

//     checkScreen(); // initial check

//     window.addEventListener("resize", checkScreen);
//     return () => window.removeEventListener("resize", checkScreen);
//   }, []);

//   const handleRefresh = () => {
//     fetchProjectFiles();
//   };

//   //for catching the code errors

//   const ErrorListener = ({ onError }) => {
//     const { listen } = useSandpack();
//     const [lastError, setLastError] = useState(null);

//     useEffect(() => {
//       const unsubscribe = listen((msg) => {
//         // Handle action messages (your main error source)
//         if (msg.type === "action" && msg.title && msg.message && msg.path) {
//           const errorText = `${msg.title}: ${msg.message}\nFile: ${msg.path}\nLine: ${msg.line}, Column: ${msg.column}`;

//           if (errorText !== lastError) {
//             setLastError(errorText);
//             onError(errorText);
//           }
//         }
//         // Clear errors on successful compilation
//         else if (msg.type === "done" && !msg.compilatonError) {
//           if (lastError) {
//             setLastError(null);
//             onError(null);
//           }
//         }
//       });

//       return unsubscribe;
//     }, [listen, onError, lastError]);

//     return null;
//   };

//   const [lastError, setLastError] = useState(null);

//   const lastErrorRef = useRef(null);

// const handleSandpackError = useCallback(
//   (errorText) => {
//     // Only process if error has changed
//     if (errorText !== lastErrorRef.current) {
//       lastErrorRef.current = errorText;
//       setSandpackError(errorText);

//       // Send error to parent component
//       if (onError) {
//         onError(errorText);
//       }
//     }
//   },
//   [onError] // Only onError as dependency
// );

//   // Custom file explorer component to handle file selection
//   const CustomFileExplorer = () => {
//     const { sandpack } = useSandpack();

//     useEffect(() => {
//       // Set the active file when sandpack is ready
//       if (sandpack.activeFile !== activeFile) {
//         setActiveFile(sandpack.activeFile);
//       }
//     }, [sandpack.activeFile]);

//     return <SandpackFileExplorer />;
//   };

//   if (loading)
//     return (
//       <div className="flex items-center justify-center bg-white dark:bg-black min-h-screen">
//         <div className="text-center flex flex-col items-center">
//           <FolderClock size={50} className="text-gray-500 dark:text-gray-300" />
//           <p className="text-gray-500 dark:text-gray-300 mt-2">Loading...</p>
//         </div>
//       </div>
//     );

//   return (
//     <div className="bg-white dark:bg-black">
//       <div className="bg-white dark:bg-[#181818] w-full p-2 border border-gray-300 dark:border-white/10 flex items-center justify-between">
//         <div className="flex w-fit rounded items-center gap-2 flex-wrap shrink-0">
//           <h2
//             onClick={() => setActiveTab("code")}
//             className={`text-xs flex gap-1 items-center cursor-pointer py-1 px-2 rounded  ${
//               activeTab === "code"
//                 ? " bg-blue-500 text-white "
//                 : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800 "
//             }`}
//           >
//             Code <Code size={18} />
//           </h2>

//           <h2
//             onClick={() => setActiveTab("preview")}
//             className={`text-xs cursor-pointer flex gap-1 items-center py-1 px-2 rounded  ${
//               activeTab === "preview"
//                 ? " bg-blue-500 text-white "
//                 : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800 "
//             }`}
//           >
//             Preview <GalleryThumbnails size={18} />
//           </h2>
//         </div>

//         <button
//           onClick={handleRefresh}
//           className="text-gray-700 text-xs dark:text-gray-300  e cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded"
//         >
//           <RefreshCw size={18} /> Refresh Files
//         </button>
//       </div>

//       {error && (
//         <div
//           className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded relative"
//           role="alert"
//         >
//           {error}
//         </div>
//       )}

//       <SandpackProvider
//         files={files}
//         theme={isDarkMode ? "dark" : "light"}
//         options={{
//           activeFile: activeFile, // Control the active file
//           externalResources: [
//             "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4",
//           ],
//           classes: {
//             "sp-layout": "rounded-b-lg",
//             "sp-stack": "h-full",
//             "sp-tabs":
//               "bg-gray-100 dark:bg-[#1E1E1E] border-b border-gray-200 dark:border-gray-700",
//             "sp-tabs-scrollable-container": "bg-gray-100 dark:bg-[#1E1E1E]",
//             "sp-tab-button":
//               "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white",
//             "sp-tab-button-active":
//               "text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 dark:border-blue-400",
//             "sp-icon-standalone": "text-gray-700 dark:text-gray-300",
//           },
//         }}
//         customSetup={{
//           dependencies: {
//             ...Lookup.DEPENDENCY,
//           },
//           entry: "/index.js",
//         }}
//       >
//         <ErrorListener onError={handleSandpackError} />
//         <SandpackLayout>
//           {activeTab === "code" ? (
//             <>
//               {isSmallScreen ? (
//                 <>
//                   <div className="flex overflow-x-scroll">
//                     <div className="flex flex-col ">
//                       <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
//                         Files
//                       </h1>
//                       <div style={{ height: "97vh", overflow: "scroll" }}>
//                         <CustomFileExplorer
//                           openFolders={openFolders}
//                           setOpenFolders={setOpenFolders}
//                         />
//                       </div>
//                     </div>
//                     <SandpackCodeEditor
//                       style={{ height: "97vh" }}
//                       showLineNumbers
//                       showInlineErrors
//                       showTabs
//                     />
//                   </div>
//                 </>
//               ) : (
//                 <>
//                   <div className="flex flex-col">
//                     <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
//                       Files
//                     </h1>
//                     <div style={{ height: "75vh", overflow: "scroll" }}>
//                       <CustomFileExplorer />
//                     </div>
//                   </div>
//                   <SandpackCodeEditor
//                     style={{ height: "80vh" }}
//                     showLineNumbers
//                     showInlineErrors
//                     showTabs
//                   />
//                 </>
//               )}
//             </>
//           ) : (
//             <div
//               className={`transition-all duration-300 bg-white dark:bg-gray-900 ${
//                 isMaximized
//                   ? "fixed top-0 left-0 w-full h-screen z-[9999]"
//                   : "relative w-full h-[97vh] md:h-[80vh]"
//               }`}
//             >
//               <button
//                 onClick={() => setIsMaximized(!isMaximized)}
//                 className="absolute top-0 right-0 z-40 px-4 py-2 bg-white dark:bg-gray-900 text-gray-600 dark:text-white rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 transition"
//               >
//                 {isMaximized ? <Minimize size={20} /> : <Maximize size={20} />}
//               </button>
//               <SandpackPreview
//                 showNavigator
//                 className="w-full h-full"
//                 style={{ background: isDarkMode ? "#1E1E1E" : "#FFFFFF" }}
//               />
//             </div>
//           )}
//         </SandpackLayout>
//       </SandpackProvider>
//     </div>
//   );
// };

// export default CodeEditor;

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackFileExplorer,
  useSandpack,
} from "@codesandbox/sandpack-react";
import axios from "axios";
import {
  Code,
  FolderClock,
  GalleryThumbnails,
  Maximize,
  Minimize,
  RefreshCw,
  Save,
  Check,
} from "lucide-react";
import Lookup from "../../Data/Lookup";
import { useAppTheme } from "../context/AppThemeContext";

const CodeEditor = ({
  sessionId,
  refetch,
  onError,
  currentGeneratingFile,
  isStreaming,
}) => {
  const [activeTab, setActiveTab] = useState("code");
  const [files, setFiles] = useState(Lookup?.DEFAULT_FILE);
  const [isMaximized, setIsMaximized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isDarkTheme } = useAppTheme();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sandpackError, setSandpackError] = useState(null);
  const [activeFile, setActiveFile] = useState("App.jsx");
  const [saveStatus, setSaveStatus] = useState("saved"); // 'saved', 'saving', 'unsaved'
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const saveTimeoutRef = useRef(null);
  const filesRef = useRef(files);

  // Update filesRef whenever files change
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  // Check for dark mode preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setIsDarkMode(mediaQuery.matches);

    const handler = (e) => setIsDarkMode(e.matches);
    mediaQuery.addEventListener("change", handler);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const fetchProjectFiles = useCallback(async () => {
    if (!sessionId) {
      setFiles(Lookup.DEFAULT_FILE);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(`${apiURL}/api/projects/${sessionId}`);

      const { files: responseFiles } = response.data;

      if (!Array.isArray(responseFiles)) {
        throw new Error("Server returned invalid files format");
      }

      if (responseFiles.length === 0) {
        // Keep DEFAULT_FILE which should have entry point
        setFiles(Lookup.DEFAULT_FILE);
        setActiveFile("/index.js");
        setError("No files found in this project. Waiting for generation...");
        return;
      }

      const formattedFiles = {};
      for (const file of responseFiles) {
        if (!file || !file.filename) {
          console.warn("Skipping invalid file:", file);
          continue;
        }

        const safeFilename = file.filename.startsWith("/")
          ? file.filename
          : `/${file.filename}`;

        formattedFiles[safeFilename] = {
          code: typeof file.code === "string" ? file.code : "",
          type: file.type || "tsx",
        };
      }

      // Ensure entry file exists for Sandpack
      const mergedFiles = { ...Lookup.DEFAULT_FILE, ...formattedFiles };

      // If no entry file exists, ensure index.js is present
      if (
        !mergedFiles["/index.js"] &&
        Object.keys(formattedFiles).length === 0
      ) {
        // Keep DEFAULT_FILE which should have index.js
      }

      setFiles(mergedFiles);

      // Set active file - prioritize currently generating file, then entry file
      if (currentGeneratingFile && mergedFiles[currentGeneratingFile]) {
        setActiveFile(currentGeneratingFile);
      } else if (mergedFiles["/index.js"]) {
        setActiveFile("/index.js");
      } else if (mergedFiles["/App.jsx"]) {
        setActiveFile("/App.jsx");
      } else if (Object.keys(mergedFiles).length > 0) {
        setActiveFile(Object.keys(mergedFiles)[0]);
      }

      // Only switch to preview tab if streaming is complete
      if (!isStreaming) {
        setTimeout(() => {
          setActiveTab("preview");
        }, 2000);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load project files"
      );
      setFiles(Lookup.DEFAULT_FILE);
    } finally {
      setLoading(false);
    }
  }, [sessionId, apiURL]);

  // Function to save files to database
  const saveFilesToDatabase = useCallback(
    async (filesToSave) => {
      if (!sessionId) {
        console.warn("No session ID available for saving");
        return;
      }

      try {
        setSaveStatus("saving");

        // Convert files object to array format for API
        const filesArray = Object.entries(filesToSave).map(
          ([filename, content]) => ({
            filename: filename.startsWith("/") ? filename.slice(1) : filename,
            code: content.code,
            type: content.type || "tsx",
          })
        );

        await axios.put(`${apiURL}/api/projects/${sessionId}`, {
          files: filesArray,
        });

        setSaveStatus("saved");
        setLastSavedTime(new Date());

        // Reset to unsaved after 2 seconds
        setTimeout(() => {
          setSaveStatus("unsaved");
        }, 2000);
      } catch (err) {
        console.error("Save error:", err);
        setSaveStatus("error");
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to save project files"
        );
      }
    },
    [sessionId, apiURL]
  );

  // Debounced save function
  const debouncedSave = useCallback(
    (filesToSave) => {
      // Clear existing timeout
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      setSaveStatus("unsaved");

      // Set new timeout for auto-save (2 seconds after last change)
      saveTimeoutRef.current = setTimeout(() => {
        saveFilesToDatabase(filesToSave);
      }, 2000);
    },
    [saveFilesToDatabase]
  );

  useEffect(() => {
    fetchProjectFiles();
  }, [fetchProjectFiles]);

  useEffect(() => {
    if (refetch) {
      // Small delay to prevent flickering during rapid updates
      const timeoutId = setTimeout(() => {
        fetchProjectFiles();
        setActiveTab("code");
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [refetch, fetchProjectFiles]);

  // Update active file when currentGeneratingFile changes
  useEffect(() => {
    if (currentGeneratingFile) {
      // Ensure the file path has leading slash
      const filePath = currentGeneratingFile.startsWith("/")
        ? currentGeneratingFile
        : `/${currentGeneratingFile}`;

      // Set active file immediately if it exists, otherwise wait for it
      // Also handle files without leading slash
      const normalizedPath = filePath;
      const altPath = filePath.startsWith("/") ? filePath.slice(1) : filePath;

      if (files[normalizedPath]) {
        setActiveFile(normalizedPath);
      } else if (files[altPath]) {
        setActiveFile(altPath);
      } else {
        // Set it anyway so it becomes active when file is added
        setActiveFile(normalizedPath);
      }
    }
  }, [currentGeneratingFile, files]);

  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };

    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const handleRefresh = () => {
    fetchProjectFiles();
  };

  // Manual save function
  const handleManualSave = () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveFilesToDatabase(filesRef.current);
  };

  // Error listener component
  const ErrorListener = ({ onError }) => {
    const { listen } = useSandpack();
    const [lastError, setLastError] = useState(null);

    useEffect(() => {
      const unsubscribe = listen((msg) => {
        if (msg.type === "action" && msg.title && msg.message && msg.path) {
          const errorText = `${msg.title}: ${msg.message}\nFile: ${msg.path}\nLine: ${msg.line}, Column: ${msg.column}`;

          if (errorText !== lastError) {
            setLastError(errorText);
            onError(errorText);
          }
        } else if (msg.type === "done" && !msg.compilatonError) {
          if (lastError) {
            setLastError(null);
            onError(null);
          }
        }
      });

      return unsubscribe;
    }, [listen, onError, lastError]);

    return null;
  };

  const lastErrorRef = useRef(null);

  const handleSandpackError = useCallback(
    (errorText) => {
      if (errorText !== lastErrorRef.current) {
        lastErrorRef.current = errorText;
        setSandpackError(errorText);

        if (onError) {
          onError(errorText);
        }
      }
    },
    [onError]
  );

  // Code change listener
  const CodeChangeListener = () => {
    const { sandpack } = useSandpack();
    const prevFilesRef = useRef(sandpack.files);

    useEffect(() => {
      const currentFiles = sandpack.files;

      // Check if files have actually changed
      if (
        JSON.stringify(currentFiles) !== JSON.stringify(prevFilesRef.current)
      ) {
        prevFilesRef.current = currentFiles;
        setFiles(currentFiles);
        debouncedSave(currentFiles);
      }
    }, [sandpack.files]);

    return null;
  };

  // Custom file explorer component
  const CustomFileExplorer = () => {
    const { sandpack } = useSandpack();

    useEffect(() => {
      if (sandpack.activeFile !== activeFile) {
        setActiveFile(sandpack.activeFile);
      }
    }, [sandpack.activeFile]);

    return <SandpackFileExplorer />;
  };

  // Save status indicator
  const SaveStatusIndicator = () => {
    if (saveStatus === "saving") {
      return (
        <div className="flex items-center gap-2 text-xs text-yellow-600 dark:text-yellow-400">
          <RefreshCw size={14} className="animate-spin" />
          Saving...
        </div>
      );
    }

    if (saveStatus === "saved") {
      return (
        <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
          <Check size={14} />
          Saved
          {lastSavedTime && (
            <span className="text-gray-500 dark:text-gray-400">
              {lastSavedTime.toLocaleTimeString()}
            </span>
          )}
        </div>
      );
    }

    if (saveStatus === "error") {
      return (
        <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          Error saving
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        Unsaved changes
      </div>
    );
  };

  if (loading)
    return (
      <div className="flex items-center justify-center bg-white dark:bg-black min-h-screen">
        <div className="text-center flex flex-col items-center">
          <FolderClock size={50} className="text-gray-500 dark:text-gray-300" />
          <p className="text-gray-500 dark:text-gray-300 mt-2">Loading...</p>
        </div>
      </div>
    );

  return (
    <div className="bg-white dark:bg-black">
      <div className="bg-white dark:bg-[#181818] w-full p-2 border border-gray-300 dark:border-white/10 flex items-center justify-between">
        <div className="flex w-fit rounded items-center gap-2 flex-wrap shrink-0">
          <h2
            onClick={() => setActiveTab("code")}
            className={`text-xs flex gap-1 items-center cursor-pointer py-1 px-2 rounded ${
              activeTab === "code"
                ? "bg-blue-500 text-white"
                : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800"
            }`}
          >
            Code <Code size={18} />
          </h2>

          <h2
            onClick={() => setActiveTab("preview")}
            className={`text-xs cursor-pointer flex gap-1 items-center py-1 px-2 rounded ${
              activeTab === "preview"
                ? "bg-blue-500 text-white"
                : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800"
            }`}
          >
            Preview <GalleryThumbnails size={18} />
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <SaveStatusIndicator />

          <button
            onClick={handleManualSave}
            disabled={saveStatus === "saving"}
            className="text-gray-700 text-xs dark:text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded hover:bg-gray-300 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={18} /> Save
          </button>

          <button
            onClick={handleRefresh}
            className="text-gray-700 text-xs dark:text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded hover:bg-gray-300 dark:hover:bg-zinc-700"
          >
            <RefreshCw size={18} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded relative"
          role="alert"
        >
          {error}
        </div>
      )}

      <SandpackProvider
        files={files}
        theme={isDarkMode ? "dark" : "light"}
        options={{
          activeFile: activeFile,
          externalResources: [
            "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4",
          ],
          classes: {
            "sp-layout": "rounded-b-lg",
            "sp-stack": "h-full",
            "sp-tabs":
              "bg-gray-100 dark:bg-[#1E1E1E] border-b border-gray-200 dark:border-gray-700",
            "sp-tabs-scrollable-container": "bg-gray-100 dark:bg-[#1E1E1E]",
            "sp-tab-button":
              "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white",
            "sp-tab-button-active":
              "text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 dark:border-blue-400",
            "sp-icon-standalone": "text-gray-700 dark:text-gray-300",
          },
        }}
        customSetup={{
          dependencies: {
            ...Lookup.DEPENDENCY,
          },
          entry: "/index.js",
        }}
      >
        <ErrorListener onError={handleSandpackError} />
        <CodeChangeListener />
        <SandpackLayout>
          {activeTab === "code" ? (
            <>
              {isSmallScreen ? (
                <>
                  <div className="flex overflow-x-scroll">
                    <div className="flex flex-col">
                      <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
                        Files
                      </h1>
                      <div style={{ height: "97vh", overflow: "scroll" }}>
                        <CustomFileExplorer />
                      </div>
                    </div>
                    <SandpackCodeEditor
                      style={{ height: "97vh" }}
                      showLineNumbers
                      showInlineErrors
                      showTabs
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col">
                    <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
                      Files
                    </h1>
                    <div style={{ height: "75vh", overflow: "scroll" }}>
                      <CustomFileExplorer />
                    </div>
                  </div>
                  <SandpackCodeEditor
                    style={{ height: "80vh" }}
                    showLineNumbers
                    showInlineErrors
                    showTabs
                  />
                </>
              )}
            </>
          ) : (
            <div
              className={`transition-all duration-300 bg-white dark:bg-gray-900 ${
                isMaximized
                  ? "fixed top-0 left-0 w-full h-screen z-[9999]"
                  : "relative w-full h-[97vh] md:h-[80vh]"
              }`}
            >
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="absolute top-0 right-0 z-40 px-4 py-2 bg-white dark:bg-gray-900 text-gray-600 dark:text-white rounded-md cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 transition"
              >
                {isMaximized ? <Minimize size={20} /> : <Maximize size={20} />}
              </button>
              <SandpackPreview
                showNavigator
                className="w-full h-full"
                style={{ background: isDarkMode ? "#1E1E1E" : "#FFFFFF" }}
              />
            </div>
          )}
        </SandpackLayout>
      </SandpackProvider>
    </div>
  );
};

export default CodeEditor;
