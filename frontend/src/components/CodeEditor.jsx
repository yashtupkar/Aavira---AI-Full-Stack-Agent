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
// import Logo from "./globalComponents/Logo";
// import { motion } from "framer-motion";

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
//   const [status, setStatus] = useState("pending"); // idle, pending, generating, complete, error

//    const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
//    const [displayedText, setDisplayedText] = useState("");
//   const [isTyping, setIsTyping] = useState(true);
  
//   const loadingMessages = [
//     "🚀 Build. Deploy. Scale. All in minutes.",
//     "⚡ From idea to live app—faster than ever.",
//     "🛠️ One platform to design, build, and ship apps instantly.",
//     "💡 Transform ideas into production-ready apps with one click.",
//     "🌐 The fastest way to bring your web app to life.",
//     "⏱️ No delays. Just ideas, live in minutes.",
//     "🎯 Your shortcut from scratch to launch.",
//     "💻 Code less, create more, deploy instantly.",
//     "📦 Ship smarter, not harder—deploy in one click.",
//     "✨ Devplex: where ideas become apps instantly.",
//   ];

//   useEffect(() => {
//     if (status !== "pending" && status !== "generating") return;

//     const currentMessage = loadingMessages[currentMessageIndex];

//     if (isTyping) {
//       if (displayedText.length < currentMessage.length) {
//         const timeout = setTimeout(() => {
//           setDisplayedText(currentMessage.slice(0, displayedText.length + 1));
//         }, 50);
//         return () => clearTimeout(timeout);
//       } else {
//         const timeout = setTimeout(() => {
//           setIsTyping(false);
//         }, 2000);
//         return () => clearTimeout(timeout);
//       }
//     } else {
//       const timeout = setTimeout(() => {
//         setDisplayedText("");
//         setIsTyping(true);
//         setCurrentMessageIndex((prev) => (prev + 1) % loadingMessages.length);
//       }, 500);
//       return () => clearTimeout(timeout);
//     }
//   }, [displayedText, isTyping, currentMessageIndex, status]);

  

//   // Check for dark mode preference
//   useEffect(() => {
//     const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
//     setIsDarkMode(mediaQuery.matches);

//     const handler = (e) => setIsDarkMode(e.matches);
//     mediaQuery.addEventListener("change", handler);

//     return () => mediaQuery.removeEventListener("change", handler);
//   }, []);

//     useEffect(() => {
//       const checkStatusAndConnect = async () => {
//         try {
//           // First, check the chat status
//           const chatResponse = await axios.get(
//             `${apiURL}/api/chats/${sessionId}`
//           );
//           const chatData = chatResponse.data;
  
//           if (!chatData) {
//             setError("Session not found");
        
//             return;
//           }
  
//           const status = chatData.metadata?.status;
  
//           if (status === "pending" || status === "generating") {
//          setStatus(status);
//           } else if (status === "complete") {
//             fetchProjectFiles();
//           } else if (status === "error") {
            
//            setStatus("error");
//           }
//         } catch (err) {
//           console.error("Error checking status:", err);
//           setError("Failed to check generation status");
        
//         }
//       };
  
//       checkStatusAndConnect();
  
      
//     }, [sessionId]);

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

//  if (status === "pending" || status === "generating") {
//    return (
//      <div className="relative rounded-xl w-full h-[90vh] overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
//        {/* Animated Background Shapes */}
//        <div className="absolute inset-0 overflow-hidden">
//          <motion.div
//            className="absolute top-1/4 -left-20 w-72 h-72 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-3xl"
//            animate={{
//              x: [0, 30, -20, 0],
//              y: [0, -50, 20, 0],
//              scale: [1, 1.1, 0.9, 1],
//            }}
//            transition={{
//              duration: 7,
//              repeat: Infinity,
//              ease: "easeInOut",
//            }}
//          />
//          <motion.div
//            className="absolute top-1/3 -right-20 w-96 h-96 bg-purple-400/20 dark:bg-purple-500/10 rounded-full blur-3xl"
//            animate={{
//              x: [0, -30, 20, 0],
//              y: [0, 50, -20, 0],
//              scale: [1, 0.9, 1.1, 1],
//            }}
//            transition={{
//              duration: 8,
//              repeat: Infinity,
//              ease: "easeInOut",
//              delay: 0.5,
//            }}
//          />
//          <motion.div
//            className="absolute -bottom-20 left-1/3 w-80 h-80 bg-indigo-400/20 dark:bg-indigo-500/10 rounded-full blur-3xl"
//            animate={{
//              x: [0, 40, -30, 0],
//              y: [0, -30, 40, 0],
//              scale: [1, 1.05, 0.95, 1],
//            }}
//            transition={{
//              duration: 9,
//              repeat: Infinity,
//              ease: "easeInOut",
//              delay: 1,
//            }}
//          />
//        </div>

//        {/* Main Content */}
//        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
//          {/* Logo Container */}
//          <motion.div
//            className="mb-4"
//            initial={{ opacity: 0, scale: 0.8 }}
//            animate={{ opacity: 1, scale: 1 }}
//            transition={{ duration: 0.8, ease: "easeOut" }}
//          >
//            <Logo width={20} height={20} />
//          </motion.div>

//          {/* Animated Text with Slide Up */}
//          <motion.div
//            className="h-16 mb-8 flex items-center justify-center"
//            initial={{ opacity: 0, y: 30 }}
//            animate={{ opacity: 1, y: 0 }}
//            transition={{ duration: 0.8, ease: "easeOut" }}
//          >
//            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 font-medium text-center">
//              {displayedText}
//            </p>
//          </motion.div>

//          {/* Progress Dots */}
//          <motion.div
//            className="flex gap-3 mt-8"
//            initial={{ opacity: 0 }}
//            animate={{ opacity: 1 }}
//            transition={{ duration: 0.5, delay: 2 }}
//          >
//            {[0, 1, 2, 3].map((i) => (
//              <motion.div
//                key={i}
//                className="w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400"
//                animate={{
//                  y: [0, -15, 0],
//                  scale: [1, 1.2, 1],
//                }}
//                transition={{
//                  duration: 0.6,
//                  repeat: Infinity,
//                  delay: i * 0.2,
//                  ease: "easeInOut",
//                }}
//              />
//            ))}
//          </motion.div>

//          {/* Status Text */}
//          <motion.p
//            className="mt-8 text-sm text-gray-500 dark:text-gray-400"
//            initial={{ opacity: 0 }}
//            animate={{ opacity: 1 }}
//            transition={{ duration: 0.5, delay: 2.5 }}
//          >
//            {status === "pending"
//              ? "Waiting to start..."
//              : "Generating your project..."}
//          </motion.p>
//        </div>
//      </div>
//    );
//  }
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
//         template="react"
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
//                       <div style={{ height: "97vh" }}>
//                         <CustomFileExplorer />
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
//                     <div style={{ height: "75vh" }}>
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
} from "lucide-react";
import Lookup from "../../Data/Lookup";
import { useAppTheme } from "../context/AppThemeContext";
import Logo from "./globalComponents/Logo";
import { motion } from "framer-motion";

const CodeEditor = ({ sessionId, refetch, onError }) => {
  const [activeTab, setActiveTab] = useState("code");
  const [files, setFiles] = useState(Lookup?.DEFAULT_FILE);
  const [isMaximized, setIsMaximized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isDarkTheme } = useAppTheme();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sandpackError, setSandpackError] = useState(null);
  const [activeFile, setActiveFile] = useState("/App.js");
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [status, setStatus] = useState("pending");
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [lastError, setLastError] = useState(null);
  const lastErrorRef = useRef(null);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  const loadingMessages = [
    "🚀 Build. Deploy. Scale. All in minutes.",
    "⚡ From idea to live app—faster than ever.",
    "🛠️ One platform to design, build, and ship apps instantly.",
    "💡 Transform ideas into production-ready apps with one click.",
    "🌐 The fastest way to bring your web app to life.",
    "⏱️ No delays. Just ideas, live in minutes.",
    "🎯 Your shortcut from scratch to launch.",
    "💻 Code less, create more, deploy instantly.",
    "📦 Ship smarter, not harder—deploy in one click.",
    "✨ Devplex: where ideas become apps instantly.",
  ];

  // ALL HOOKS MUST BE BEFORE ANY CONDITIONAL RETURNS

  useEffect(() => {
    if (status !== "pending" && status !== "generating") return;

    const currentMessage = loadingMessages[currentMessageIndex];

    if (isTyping) {
      if (displayedText.length < currentMessage.length) {
        const timeout = setTimeout(() => {
          setDisplayedText(currentMessage.slice(0, displayedText.length + 1));
        }, 50);
        return () => clearTimeout(timeout);
      } else {
        const timeout = setTimeout(() => {
          setIsTyping(false);
        }, 2000);
        return () => clearTimeout(timeout);
      }
    } else {
      const timeout = setTimeout(() => {
        setDisplayedText("");
        setIsTyping(true);
        setCurrentMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [displayedText, isTyping, currentMessageIndex, status]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setIsDarkMode(mediaQuery.matches);

    const handler = (e) => setIsDarkMode(e.matches);
    mediaQuery.addEventListener("change", handler);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const checkStatusAndConnect = async () => {
      try {
        const chatResponse = await axios.get(
          `${apiURL}/api/chats/${sessionId}`
        );
        const chatData = chatResponse.data;

        if (!chatData) {
          setError("Session not found");
          setLoading(false);
          return;
        }

        // Check if metadata exists (for old data compatibility)
        if (!chatData.metadata) {
          // Old data without metadata - directly fetch files
          setStatus("complete");
          setLoading(false);
          return;
        }

        const status = chatData.metadata?.status;

        if (status === "pending" || status === "generating") {
          setStatus(status);
          setLoading(false);
        } else if (status === "complete") {
          setStatus("complete");
          setLoading(false);
        } else if (status === "error") {
          setStatus("error");
          setLoading(false);
        } else {
          // If status exists but not recognized, treat as complete
          setStatus("complete");
          setLoading(false);
        }
      } catch (err) {
        console.error("Error checking status:", err);
        setError("Failed to check generation status");
        setLoading(false);
      }
    };

    checkStatusAndConnect();
  }, [sessionId, apiURL]);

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
        setFiles(Lookup.DEFAULT_FILE);
        setError("No files found in this project.");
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

      const mergedFiles = { ...Lookup.DEFAULT_FILE, ...formattedFiles };

      setFiles(mergedFiles);
      setTimeout(() => {
        setActiveTab("preview");
      }, 2000);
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

  useEffect(() => {
    if (status === "complete") {
      fetchProjectFiles();
    }
  }, [status, fetchProjectFiles]);

  useEffect(() => {
    if (refetch) {
      fetchProjectFiles();
      setActiveTab("code");
    }
  }, [refetch, fetchProjectFiles]);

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

  // NOW ALL CONDITIONAL RETURNS GO HERE, AFTER ALL HOOKS

  if (loading) {
    return (
      <div className="flex items-center justify-center bg-white dark:bg-black min-h-screen">
        <div className="text-center flex flex-col items-center">
          <FolderClock size={50} className="text-gray-500 dark:text-gray-300" />
          <p className="text-gray-500 dark:text-gray-300 mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === "pending" || status === "generating") {
    return (
      <div className="relative rounded-xl w-full h-[90vh] overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 -left-20 w-72 h-72 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, 30, -20, 0],
              y: [0, -50, 20, 0],
              scale: [1, 1.1, 0.9, 1],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute top-1/3 -right-20 w-96 h-96 bg-purple-400/20 dark:bg-purple-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, -30, 20, 0],
              y: [0, 50, -20, 0],
              scale: [1, 0.9, 1.1, 1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
          />
          <motion.div
            className="absolute -bottom-20 left-1/3 w-80 h-80 bg-indigo-400/20 dark:bg-indigo-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, 40, -30, 0],
              y: [0, -30, 40, 0],
              scale: [1, 1.05, 0.95, 1],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
          <motion.div
            className="mb-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Logo width={20} height={20} />
          </motion.div>

          <motion.div
            className="h-16 mb-8 flex items-center justify-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 font-medium text-center">
              {displayedText}
            </p>
          </motion.div>

          <motion.div
            className="flex gap-3 mt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 2 }}
          >
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400"
                animate={{
                  y: [0, -15, 0],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </motion.div>

          <motion.p
            className="mt-8 text-sm text-gray-500 dark:text-gray-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 2.5 }}
          >
            {status === "pending"
              ? "Waiting to start..."
              : "Generating your project..."}
          </motion.p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-black">
      <div className="bg-white dark:bg-[#181818] w-full p-2 border border-gray-300 dark:border-white/10 flex items-center justify-between">
        <div className="flex w-fit rounded items-center gap-2 flex-wrap shrink-0">
          <h2
            onClick={() => setActiveTab("code")}
            className={`text-xs flex gap-1 items-center cursor-pointer py-1 px-2 rounded  ${
              activeTab === "code"
                ? " bg-blue-500 text-white "
                : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800 "
            }`}
          >
            Code <Code size={18} />
          </h2>

          <h2
            onClick={() => setActiveTab("preview")}
            className={`text-xs cursor-pointer flex gap-1 items-center py-1 px-2 rounded  ${
              activeTab === "preview"
                ? " bg-blue-500 text-white "
                : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800 "
            }`}
          >
            Preview <GalleryThumbnails size={18} />
          </h2>
        </div>

        <button
          onClick={handleRefresh}
          className="text-gray-700 text-xs dark:text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded"
        >
          <RefreshCw size={18} /> Refresh Files
        </button>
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
        template="react"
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
        <SandpackLayout>
          {activeTab === "code" ? (
            <>
              {isSmallScreen ? (
                <>
                  <div className="flex overflow-x-scroll">
                    <div className="flex flex-col ">
                      <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
                        Files
                      </h1>
                      <div style={{ height: "97vh" }}>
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
                    <div style={{ height: "75vh" }}>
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
                <div className="flex gap-2 items-center bg-white shadow-2xl rounded-lg p-2 text-xs absolute z-50 text-black bottom-2 right-4"><Logo width={5} height={5}/> <p>Made with Devplex</p></div>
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