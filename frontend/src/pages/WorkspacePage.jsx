
// import React, { useEffect, useRef, useState } from "react";
// import { useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import { motion } from "framer-motion";
// import Avatar from "react-avatar";
// import CodeEditor from "../components/CodeEditor";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import {
//   Bot,
//   CheckCircle,
//   ChevronsDown,
//   ChevronsUp,
//   CircleStop,
//   ExternalLink,
//   FolderGit2,
//   FolderInput,
//   LaptopMinimalCheck,
//   Link,
//   Menu,
//   Pen,
//   Rocket,
//   SendHorizontal,
// } from "lucide-react";
// import { Check } from "lucide-react";
// import axios from "axios";
// import { FaFigma } from "react-icons/fa";
// import UpgradePopup from "../components/modals/UpgradePopup";
// import { FaCrown } from "react-icons/fa6";
// import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
// import ExportProjectModal from "../components/modals/ExportProjectModal";
// import DeployProjectModal from "../components/modals/DeployProjectModal";
// import { ThemeToggle } from "../components/globalComponents/ThemeTogler";
// import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
// import { userData } from "../context/UserDetailContext";
// import { Helmet } from "react-helmet";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";


// const WorkspacePage = () => {
//   const { sessionId } = useParams();
//   const { user } = useSelector((state) => state.auth);
//   const [newPrompt, setNewPrompt] = useState("");
//   const [refetch, setRefetch] = useState(false);
//   const [projectData, setProjectData] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [userPromt, setUserPrompt] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [userAvatar, setUserAvatar] = useState(user?.avatar);
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const [isCodeEditorOpen, setIsCodeEditorOpen] = useState("false");
//   const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
//   const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
//   const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
//   const [sandpackError, setSandpackError] = useState(null);
//   const [expandedMessages, setExpandedMessages] = useState({});
  

  

//     const toggleExpand = (index) => {
//       setExpandedMessages((prev) => ({
//         ...prev,
//         [index]: !prev[index],
//       }));
//     };

//    const handleCodeEditorError = (errorText) => {
//      setSandpackError(errorText);
//      console.log("Error received from CodeEditor:", errorText);
  
//    };

//   const {userDetails} = userData();

 

//   const handleOpenPopup = () => {
//     setIsUpgradePopupOpen(true);
//   };

//   const handleClosePopup = () => {
//     setIsUpgradePopupOpen(false);
//   };
//   const handleExportClosePopup = () => {
//     setIsExportPopupOpen(false);
//   };
//   const handleDeployClosePopup = () => {
//     setIsDeployPopupOpen(false);
//   };

//   const fetchChatHistory = async () => {
//     try {
//       const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
//       const data = response.data; //

//       if (!data || !data.messages) {
//         console.error("Error fetching chat: No data or messages found");
//         return;
//       }

//       const firstUserMessage = data.messages.find((msg) => msg.role === "user");
//       if (firstUserMessage) {
//         setUserPrompt(firstUserMessage.content);
//       }

//       setChatHistory(data.messages);
//       setIsCodeEditorOpen(true);
//     } catch (error) {
//       console.error(
//         "Error fetching chat history:",
//         error.response?.data || error
//       );
//     }
//   };

//   useEffect(() => {
//     fetchProject();
//     fetchChatHistory();
//   }, [sessionId]);

//   const enhanceProject = async (newPrompt = "", sessionId) => {
//     // Prevent proceeding with empty or whitespace-only prompt
//     if (!newPrompt.trim()) return;

//     // Reset refetch if previously set to true
//     if (refetch === true) {
//       setRefetch(false);
//     }

//     const userMessage = { role: "user", content: newPrompt };

//     // Append user message to chat history and reset input
//     setChatHistory((prev) => [...prev, userMessage]);
//     setNewPrompt("");
//     setLoading(true);

//     try {
//       const res = await axios.post(`${apiURL}/api/enhance-chat`, {
//         sessionId,
//         prompt: newPrompt,
//       });

//       if (res.data.success) {
//         const { updatedFiles, chat, project } = res.data;

//         setChatHistory(chat.messages);
//         setRefetch(true);
//         console.log("API response:", res.data);
//       } else {
//         console.error("Enhance failed:", res.data.error);
//       }
//     } catch (error) {
//       console.error(
//         "Error enhancing project:",
//         error.response?.data || error.message
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const bottomRef = useRef(null);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [chatHistory]);

//   return (
//     <>
//       <Helmet>
//         <title>Workspace - Devplex</title>
//       </Helmet>
//       <ExportProjectModal
//         isOpen={isExportPopupOpen}
//         onClose={handleExportClosePopup}
//         sessionId={sessionId}
//       />
//       <DeployProjectModal
//         isOpen={isDeployPopupOpen}
//         onClose={handleDeployClosePopup}
//         sessionId={sessionId}
//       />
//       <UpgradePopup isOpen={isUpgradePopupOpen} onClose={handleClosePopup} />
//       <div className="w-full overflow-y-hidden bg-white dark:bg-black h-screen flex flex-col gap-2 overflow-hidden">
//         <div className="w-full flex items-center justify-between pl-10 pr-4 h-14 border-b border-gray-200 dark:border-white/20">
//           <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded bg-gray-100 dark:bg-zinc-800">
//             <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
//               <FolderGit2
//                 size={20}
//                 className="text-gray-600 dark:text-gray-300"
//               />
//               <span className="truncate max-w-[150px] md:max-w-[200px]">
//                 {projectData?.projectTitle}
//               </span>
//             </h1>
//           </div>
//           <TokenCounter userDetails={userDetails} />
//           <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
//             <ThemeToggle />
//             <h2
//               onClick={() => {
//                 setIsUpgradePopupOpen(true);
//               }}
//               className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white py-1 px-2 rounded"
//             >
//               <span className="absolute -top-2 -left-2 text-yellow-500 -rotate-20">
//                 <FaCrown size={16} />
//               </span>
//               <span className="hidden md:block">Testing</span>{" "}
//               <LaptopMinimalCheck size={16} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsExportPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-gray-800 dark:text-white cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Export</span>{" "}
//               <FolderInput size={16} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsDeployPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Deploy</span>{" "}
//               <Rocket size={16} />
//             </h2>
//           </div>
//         </div>

//         <div className="flex gap-4 px-0 md:px-8">
//           <div className="w-full md:w-1/2 h-[90vh] flex flex-col justify-between ml-0 md:ml-12 md:border border-gray-200 dark:border-white/20 rounded-lg bg-white dark:bg-black">
//             {/* Header */}
//             <div className="w-full h-18 flex justify-between items-center bg-white dark:bg-black border-b border-gray-200 dark:border-zinc-800 p-2 rounded-t-xl">
//               <div className="flex items-center gap-2 text-gray-800 dark:text-white text-sm">
              
//                 <CustomAvatar user={!user?.name ? user?.email : user?.name} />
//                 <p>{user?.name}</p>
//               </div>
//               <div className="flex text-gray-500 dark:text-gray-400 items-center gap-4">
               
//               </div>
//             </div>

//             {/* Chat Section */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
//             >
//               {chatHistory.map((chat, index) => {
//                 const isExpanded = expandedMessages[index];
//                 const contentTooLong = chat.content?.length > 300; // threshold
//                 const displayedContent =
//                   !isExpanded && contentTooLong
//                     ? chat.content.slice(0, 300) + "..."
//                     : chat.content;

//                 return (
//                   <div
//                     key={index}
//                     className={`w-full text-gray-800 dark:text-white md:py-2 p-2 md:px-3 md:rounded-lg rounded ${
//                       chat.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-500/30 border border-blue-200 dark:border-blue-500/60 flex items-start gap-2"
//                         : "bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-500/50"
//                     } transition-all`}
//                   >
//                     <div className="flex-shrink-0">
//                       {chat.role === "user" && (
//                         <CustomAvatar
//                           user={!user?.name ? user?.email : user?.name}
//                         />
//                       )}
//                     </div>
//                     <div className="flex-1">
//                       <p className="text-gray-800 dark:text-white text-sm leading-relaxed break-words break-all whitespace-pre-wrap">
//                         {displayedContent}
//                       </p>

//                       {/* Show More / Show Less */}
//                       {contentTooLong && (
//                         <button
//                           onClick={() => toggleExpand(index)}
//                           className="text-xs text-blue-600 dark:text-blue-400 mt-1 hover:underline"
//                         >
//                           {isExpanded ? "Show Less" : "Show More"}
//                         </button>
//                       )}

//                       {/* File Updates */}
//                       {chat.updates && chat.updates.length > 0 && (
//                         <div className="mt-3 bg-gray-200 dark:bg-black rounded-lg p-2">
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
//                             File updates:
//                           </div>
//                           <ul className="space-y-2">
//                             {chat.updates.map((update, i) => (
//                               <li key={i} className="flex items-start gap-2">
//                                 <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500 dark:text-green-400" />
//                                 <div>
//                                   <span className="text-gray-800 dark:text-white text-xs">
//                                     {update.operation}
//                                   </span>
//                                   <span className="text-blue-600 dark:text-blue-300 ml-2 font-mono text-xs">
//                                     {update.file}
//                                   </span>
//                                 </div>
//                               </li>
//                             ))}
//                           </ul>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}

//               {/* Loading */}
//               {loading && (
//                 <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md animate-pulse">
//                   <video autoPlay loop muted className="w-12 rounded-full">
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span>Generating response...</span>
//                 </div>
//               )}

//               {/* Sandpack Error */}
//               {sandpackError && (
//                 <div className="w-full bg-amber-50 dark:bg-yellow-900/10 border border-amber-200 dark:border-yellow-700 rounded-lg p-4 mb-2 shadow-sm">
//                   <div className="flex items-start gap-3 mb-3">
//                     <div className="bg-amber-100 dark:bg-yellow-900/30 p-1.5 rounded-full flex-shrink-0 mt-0.5">
//                       <svg
//                         className="w-4 h-4 text-amber-600 dark:text-yellow-500"
//                         fill="currentColor"
//                         viewBox="0 0 20 20"
//                       >
//                         <path
//                           fillRule="evenodd"
//                           d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
//                           clipRule="evenodd"
//                         />
//                       </svg>
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <h4 className="text-base font-semibold text-amber-800 dark:text-yellow-200 mb-1">
//                         Compilation Error
//                       </h4>
//                       <p className="text-amber-600 dark:text-yellow-400 text-xs mb-3">
//                         Your code has syntax errors that need to be resolved
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setSandpackError(null)}
//                       className="flex-shrink-0 text-amber-500 hover:text-amber-700 dark:text-yellow-400 dark:hover:text-yellow-200 transition-colors p-1"
//                     >
//                       <svg
//                         className="w-4 h-4"
//                         fill="currentColor"
//                         viewBox="0 0 20 20"
//                       >
//                         <path
//                           fillRule="evenodd"
//                           d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//                           clipRule="evenodd"
//                         />
//                       </svg>
//                     </button>
//                   </div>

//                   <div className="bg-white max-w-sm dark:bg-gray-800 rounded-md p-3 mb-3 max-h-32 overflow-y-auto border border-amber-200 dark:border-gray-600">
//                     <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
//                       {sandpackError}
//                     </pre>
//                   </div>

//                   <div className="flex flex-wrap gap-2">
//                     <button
//                       onClick={() => {
//                         const fixPrompt = `Fix this compilation error: ${sandpackError}`;
//                         setNewPrompt(fixPrompt);
//                         // Automatically send the prompt
//                         enhanceProject(fixPrompt, sessionId);
//                         setSandpackError(null);
//                       }}
//                       className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
//                     >
//                       <svg
//                         className="w-3 h-3"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M13 10V3L4 14h7v7l9-11h-7z"
//                         />
//                       </svg>
//                       Fix with AI
//                     </button>

//                     <button
//                       onClick={() =>
//                         navigator.clipboard.writeText(sandpackError)
//                       }
//                       className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-gray-300 dark:border-gray-600 flex items-center gap-1.5"
//                     >
//                       <svg
//                         className="w-3 h-3"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
//                         />
//                       </svg>
//                       Copy
//                     </button>

//                     <button
//                       onClick={() => setSandpackError(null)}
//                       className="text-amber-600 dark:text-yellow-400 hover:text-amber-800 dark:hover:text-yellow-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
//                     >
//                       Dismiss
//                     </button>
//                   </div>
//                 </div>
//               )}

//               <div ref={bottomRef} className="h-0" />
//             </motion.div>

//             {/* Input Section */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col mb-4 md:mb-0 items-center w-full bg-gray-100 dark:bg-zinc-800/70 md:max-w-2xl border-t border-gray-200 dark:border-zinc-800 shadow-lg"
//             >
//               <textarea
//                 type="text"
//                 placeholder="How can Devplex help you today?"
//                 value={newPrompt}
//                 rows={2}
//                 onChange={(e) => setNewPrompt(e.target.value)}
//                 className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none placeholder-gray-500 dark:placeholder-gray-300 text-gray-800 dark:text-white  resize-none"
//                 autoFocus
//               />

//               <div className="flex justify-between p-2 items-center mt-2 w-full">
//                 <div className="flex gap-1">
//                   <label
//                     htmlFor="file-upload"
//                     className="px-2 hover:bg-blue-400 dark:hover:bg-blue-500 py-1 text-gray-800 dark:text-white text-sm cursor-pointer rounded flex items-center gap-1"
//                   >
//                     <Link size={15} />
//                     Attach
//                     <input id="file-upload" type="file" className="hidden" />
//                   </label>
//                 </div>

//                 <button
//                   onClick={() => {
//                     enhanceProject(newPrompt, sessionId);
//                   }}
//                   className="px-3 cursor-pointer py-2 text-md font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {loading ? (
//                     <div className="flex items-center gap-1">
//                       <CircleStop />
//                     </div>
//                   ) : (
//                     <div className="flex items-center gap-1">
//                       <SendHorizontal />
//                     </div>
//                   )}
//                 </button>
//               </div>
//             </motion.div>
//           </div>
//           {/* Code Editor */}
//           <motion.div
//             className="w-full relative hidden md:block max-w-[65%] h-[89vh]"
//             initial={{ x: 100, opacity: 0, scale: 0.95 }}
//             animate={{ x: 0, opacity: 1, scale: 1 }}
//             transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
//           >
//             {loading && (
//               <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                 <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-2 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                   <video
//                     autoPlay
//                     loop
//                     muted
//                     className="w-24 h-24 rounded-full mb-2"
//                   >
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span className="text-sm tracking-wide">Working On...</span>
//                 </div>
//               </div>
//             )}

//             <CodeEditor
//               sessionId={sessionId}
//               refetch={refetch}
//               onError={handleCodeEditorError}
//             />
//           </motion.div>

//           {/*For mobile screens */}
//           <div
//             className={`fixed w-full bottom-0 left-0 block md:hidden transform transition-transform duration-500 ease-in-out ${
//               isCodeEditorOpen === "true" ? "translate-y-0" : "translate-y-full"
//             }`}
//           >
//             <div
//               onClick={() =>
//                 setIsCodeEditorOpen((prev) =>
//                   prev === "true" ? "false" : "true"
//                 )
//               }
//               className="fixed bottom-[97vh] z-20 left-0 w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-blue-500"
//             >
//               <h2 className="text-sm text-white flex items-center gap-1 py-1 px-2 rounded cursor-pointer transition">
//                 {isCodeEditorOpen === "true" ? (
//                   <>
//                     Close
//                     <ChevronsDown size={20} />
//                   </>
//                 ) : (
//                   <>
//                     Open
//                     <ChevronsUp size={20} />
//                   </>
//                 )}
//               </h2>
//             </div>

//             {/* Code Editor */}
//             <div className="relative w-full h-[97vh] z-40">
//               {loading && (
//                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                   <div className="flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                     <video
//                       autoPlay
//                       loop
//                       muted
//                       className="w-24 h-24 rounded-full mb-2"
//                     >
//                       <source src="/assets/codevideo.mp4" type="video/mp4" />
//                       Your browser does not support the video tag.
//                     </video>
//                     <span className="text-sm tracking-wide">Working On...</span>
//                   </div>
//                 </div>
//               )}
//               <CodeEditor sessionId={sessionId} refetch={refetch} />
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default WorkspacePage;



// import React, { useEffect, useRef, useState } from "react";
// import { useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import { motion } from "framer-motion";
// import Avatar from "react-avatar";
// import CodeEditor from "../components/CodeEditor";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import {
//   Bot,
//   CheckCircle,
//   ChevronsDown,
//   ChevronsUp,
//   CircleStop,
//   ExternalLink,
//   FolderGit2,
//   FolderInput,
//   LaptopMinimalCheck,
//   Link,
//   Menu,
//   Pen,
//   Rocket,
//   SendHorizontal,
// } from "lucide-react";
// import { Check } from "lucide-react";
// import axios from "axios";
// import { FaFigma } from "react-icons/fa";
// import UpgradePopup from "../components/modals/UpgradePopup";
// import { FaCrown } from "react-icons/fa6";
// import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
// import ExportProjectModal from "../components/modals/ExportProjectModal";
// import DeployProjectModal from "../components/modals/DeployProjectModal";
// import { ThemeToggle } from "../components/globalComponents/ThemeTogler";
// import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
// import { userData } from "../context/UserDetailContext";
// import { Helmet } from "react-helmet";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";

// const WorkspacePage = () => {
//   const { sessionId } = useParams();
//   const { user } = useSelector((state) => state.auth);
//   const [newPrompt, setNewPrompt] = useState("");
//   const [refetch, setRefetch] = useState(false);
//   const [projectData, setProjectData] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [userPromt, setUserPrompt] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [userAvatar, setUserAvatar] = useState(user?.avatar);
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const [isCodeEditorOpen, setIsCodeEditorOpen] = useState("false");
//   const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
//   const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
//   const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
//   const [sandpackError, setSandpackError] = useState(null);
//   const [expandedMessages, setExpandedMessages] = useState({});

//   const [generationStatus, setGenerationStatus] = useState("checking"); // checking, generating, complete, error
//   const [generationProgress, setGenerationProgress] = useState("");
//   const eventSourceRef = useRef(null);

//   const toggleExpand = (index) => {
//     setExpandedMessages((prev) => ({
//       ...prev,
//       [index]: !prev[index],
//     }));
//   };

//   const handleCodeEditorError = (errorText) => {
//     setSandpackError(errorText);
//     console.log("Error received from CodeEditor:", errorText);
//   };

//   const { userDetails } = userData();

//   // Check chat status and connect to SSE if pending
  // useEffect(() => {
  //   const checkStatusAndConnect = async () => {
  //     try {
  //       // First, check the chat status
  //       const chatResponse = await axios.get(
  //         `${apiURL}/api/chats/${sessionId}`
  //       );
  //       const chatData = chatResponse.data;

  //       if (!chatData) {
  //         setError("Session not found");
  //         setGenerationStatus("error");
  //         return;
  //       }

  //       const status = chatData.metadata?.status;

  //       if (status === "pending" || status === "generating") {
  //         // Connect to SSE stream for real-time updates
  //         setGenerationStatus("generating");
  //         connectToStream();
  //       } else if (status === "complete") {
  //         // Already complete, just fetch data
  //         setGenerationStatus("complete");
  //         await fetchProject();
  //         await fetchChatHistory();
  //       } else if (status === "error") {
  //         setGenerationStatus("error");
  //         setError("Generation failed");
  //         await fetchChatHistory();
  //       }
  //     } catch (err) {
  //       console.error("Error checking status:", err);
  //       setError("Failed to check generation status");
  //       setGenerationStatus("error");
  //     }
  //   };

  //   checkStatusAndConnect();

  //   // Cleanup on unmount
  //   return () => {
  //     if (eventSourceRef.current) {
  //       eventSourceRef.current.close();
  //     }
  //   };
  // }, [sessionId]);

//   const connectToStream = () => {
//     if (eventSourceRef.current) {
//       eventSourceRef.current.close();
//     }

//     const eventSource = new EventSource(
//       `${apiURL}/api/stream-generation/${sessionId}`
//     );
//     eventSourceRef.current = eventSource;

//     eventSource.addEventListener("started", (e) => {
//       const data = JSON.parse(e.data);
//       setGenerationStatus("generating");
//       setGenerationProgress(data.message || "Starting generation...");
//       console.log("Generation started:", data);
//     });

//     eventSource.addEventListener("progress", (e) => {
//       const data = JSON.parse(e.data);
//       setGenerationProgress(data.step || "Processing...");
//       console.log("Progress:", data);
//     });

//     eventSource.addEventListener("response", (e) => {
//       const data = JSON.parse(e.data);
//       // Update chat with streaming response
//       setChatHistory((prev) => {
//         const lastMessage = prev[prev.length - 1];
//         if (lastMessage?.role === "assistant") {
//           return [...prev.slice(0, -1), { ...lastMessage, content: data.text }];
//         } else {
//           return [...prev, { role: "assistant", content: data.text }];
//         }
//       });
//     });

//     eventSource.addEventListener("file_update", (e) => {
//       const data = JSON.parse(e.data);
//       console.log("File update:", data.filename);
//       setGenerationProgress(`Updating ${data.filename}...`);
//       // Trigger refetch to update CodeEditor
//       setRefetch(true);
//     });

//     eventSource.addEventListener("updates", (e) => {
//       const data = JSON.parse(e.data);
//       console.log("Updates:", data.updates);
//     });

//     eventSource.addEventListener("title", (e) => {
//       const data = JSON.parse(e.data);
//       setProjectData((prev) => ({ ...prev, projectTitle: data.title }));
//     });

//     eventSource.addEventListener("complete", (e) => {
//       const data = JSON.parse(e.data);
//       setGenerationStatus("complete");
//       setProjectData(data.project);
//       fetchChatHistory();
//       fetchProject();
//       eventSource.close();
//     });

//     eventSource.addEventListener("error", (e) => {
//       try {
//         const data = JSON.parse(e.data);
//         setError(data.message || "Generation failed");
//       } catch (err) {
//         setError("Connection error");
//       }
//       setGenerationStatus("error");
//       eventSource.close();
//     });

//     eventSource.onerror = (err) => {
//       console.error("SSE connection error:", err);
//       setError("Lost connection to server");
//       setGenerationStatus("error");
//       eventSource.close();
//     };
//   };

//   const fetchProject = async () => {
//     try {
//       setIsLoading(true);
//       const response = await axios.get(
//         `${apiURL}/api/projectDetails/${sessionId}`
//       );
//       setProjectData(response.data.project);
//       setError(null);
//     } catch (err) {
//       console.error("Error fetching project:", err);
//       setError("Failed to load project details");
//       setProjectData(null);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchChatHistory = async () => {
//     try {
//       const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
//       const data = response.data;

//       if (!data || !data.messages) {
//         console.error("Error fetching chat: No data or messages found");
//         return;
//       }

//       const firstUserMessage = data.messages.find((msg) => msg.role === "user");
//       if (firstUserMessage) {
//         setUserPrompt(firstUserMessage.content);
//       }

//       setChatHistory(data.messages);
//       setIsCodeEditorOpen(true);
//     } catch (error) {
//       console.error(
//         "Error fetching chat history:",
//         error.response?.data || error
//       );
//     }
//   };

//   const handleOpenPopup = () => {
//     setIsUpgradePopupOpen(true);
//   };

//   const handleClosePopup = () => {
//     setIsUpgradePopupOpen(false);
//   };
//   const handleExportClosePopup = () => {
//     setIsExportPopupOpen(false);
//   };
//   const handleDeployClosePopup = () => {
//     setIsDeployPopupOpen(false);
//   };

//   useEffect(() => {
//     fetchProject();
//     fetchChatHistory();
//   }, [sessionId]);

//   const enhanceProject = async (newPrompt = "", sessionId) => {
//     // Prevent proceeding with empty or whitespace-only prompt
//     if (!newPrompt.trim()) return;

//     // Reset refetch if previously set to true
//     if (refetch === true) {
//       setRefetch(false);
//     }

//     const userMessage = { role: "user", content: newPrompt };

//     // Append user message to chat history and reset input
//     setChatHistory((prev) => [...prev, userMessage]);
//     setNewPrompt("");
//     setLoading(true);

//     try {
//       const res = await axios.post(`${apiURL}/api/enhance-chat`, {
//         sessionId,
//         prompt: newPrompt,
//       });

//       if (res.data.success) {
//         const { updatedFiles, chat, project } = res.data;

//         setChatHistory(chat.messages);
//         setRefetch(true);
//         console.log("API response:", res.data);
//       } else {
//         console.error("Enhance failed:", res.data.error);
//       }
//     } catch (error) {
//       console.error(
//         "Error enhancing project:",
//         error.response?.data || error.message
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const bottomRef = useRef(null);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [chatHistory]);

//   return (
//     <>
//       <Helmet>
//         <title>Workspace - Devplex</title>
//       </Helmet>
//       <ExportProjectModal
//         isOpen={isExportPopupOpen}
//         onClose={handleExportClosePopup}
//         sessionId={sessionId}
//       />
//       <DeployProjectModal
//         isOpen={isDeployPopupOpen}
//         onClose={handleDeployClosePopup}
//         sessionId={sessionId}
//       />
//       <UpgradePopup isOpen={isUpgradePopupOpen} onClose={handleClosePopup} />
//       <div className="w-full overflow-y-hidden bg-white dark:bg-black h-screen flex flex-col gap-2 overflow-hidden">
//         <div className="w-full flex items-center justify-between pl-10 pr-4 h-14 border-b border-gray-200 dark:border-white/20">
//           <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded bg-gray-100 dark:bg-zinc-800">
//             <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
//               <FolderGit2
//                 size={20}
//                 className="text-gray-600 dark:text-gray-300"
//               />
//               <span className="truncate max-w-[150px] md:max-w-[200px]">
//                 {projectData?.projectTitle}
//               </span>
//             </h1>
//           </div>
//           <TokenCounter userDetails={userDetails} />
//           <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
//             <ThemeToggle />
//             <h2
//               onClick={() => {
//                 setIsUpgradePopupOpen(true);
//               }}
//               className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white py-1 px-2 rounded"
//             >
//               <span className="absolute -top-2 -left-2 text-yellow-500 -rotate-20">
//                 <FaCrown size={16} />
//               </span>
//               <span className="hidden md:block">Testing</span>{" "}
//               <LaptopMinimalCheck size={16} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsExportPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-gray-800 dark:text-white cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Export</span>{" "}
//               <FolderInput size={16} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsDeployPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Deploy</span>{" "}
//               <Rocket size={16} />
//             </h2>
//           </div>
//         </div>

//         <div className="flex gap-4 px-0 md:px-8">
//           <div className="w-full md:w-1/2 h-[90vh] flex flex-col justify-between ml-0 md:ml-12 md:border border-gray-200 dark:border-white/20 rounded-lg bg-white dark:bg-black">
//             {/* Header */}
//             <div className="w-full h-18 flex justify-between items-center bg-white dark:bg-black border-b border-gray-200 dark:border-zinc-800 p-2 rounded-t-xl">
//               <div className="flex items-center gap-2 text-gray-800 dark:text-white text-sm">
//                 <CustomAvatar user={!user?.name ? user?.email : user?.name} />
//                 <p>{user?.name}</p>
//               </div>
//               <div className="flex text-gray-500 dark:text-gray-400 items-center gap-4"></div>
//             </div>

//             {/* Chat Section */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
//             >
//               {chatHistory.map((chat, index) => {
//                 const isExpanded = expandedMessages[index];
//                 const contentTooLong = chat.content?.length > 300; // threshold
//                 const displayedContent =
//                   !isExpanded && contentTooLong
//                     ? chat.content.slice(0, 300) + "..."
//                     : chat.content;

//                 return (
//                   <div
//                     key={index}
//                     className={`w-full text-gray-800 dark:text-white md:py-2 p-2 md:px-3 md:rounded-lg rounded ${
//                       chat.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-500/30 border border-blue-200 dark:border-blue-500/60 flex items-start gap-2"
//                         : "bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-500/50"
//                     } transition-all`}
//                   >
//                     <div className="flex-shrink-0">
//                       {chat.role === "user" && (
//                         <CustomAvatar
//                           user={!user?.name ? user?.email : user?.name}
//                         />
//                       )}
//                     </div>
//                     <div className="flex-1">
//                       <p className="text-gray-800 dark:text-white text-sm leading-relaxed break-words break-all whitespace-pre-wrap">
//                         {displayedContent}
//                       </p>

//                       {/* Show More / Show Less */}
//                       {contentTooLong && (
//                         <button
//                           onClick={() => toggleExpand(index)}
//                           className="text-xs text-blue-600 dark:text-blue-400 mt-1 hover:underline"
//                         >
//                           {isExpanded ? "Show Less" : "Show More"}
//                         </button>
//                       )}

//                       {/* File Updates */}
//                       {chat.updates && chat.updates.length > 0 && (
//                         <div className="mt-3 bg-gray-200 dark:bg-black rounded-lg p-2">
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
//                             File updates:
//                           </div>
//                           <ul className="space-y-2">
//                             {chat.updates.map((update, i) => (
//                               <li key={i} className="flex items-start gap-2">
//                                 <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500 dark:text-green-400" />
//                                 <div>
//                                   <span className="text-gray-800 dark:text-white text-xs">
//                                     {update.operation}
//                                   </span>
//                                   <span className="text-blue-600 dark:text-blue-300 ml-2 font-mono text-xs">
//                                     {update.file}
//                                   </span>
//                                 </div>
//                               </li>
//                             ))}
//                           </ul>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}

//               {/* Loading */}
//               {loading && (
//                 <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md animate-pulse">
//                   <video autoPlay loop muted className="w-12 rounded-full">
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span>Generating response...</span>
//                 </div>
//               )}

//               {/* Sandpack Error */}
//               {sandpackError && (
//                 <div className="w-full bg-amber-50 dark:bg-yellow-900/10 border border-amber-200 dark:border-yellow-700 rounded-lg p-4 mb-2 shadow-sm">
//                   <div className="flex items-start gap-3 mb-3">
//                     <div className="bg-amber-100 dark:bg-yellow-900/30 p-1.5 rounded-full flex-shrink-0 mt-0.5">
//                       <svg
//                         className="w-4 h-4 text-amber-600 dark:text-yellow-500"
//                         fill="currentColor"
//                         viewBox="0 0 20 20"
//                       >
//                         <path
//                           fillRule="evenodd"
//                           d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
//                           clipRule="evenodd"
//                         />
//                       </svg>
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <h4 className="text-base font-semibold text-amber-800 dark:text-yellow-200 mb-1">
//                         Compilation Error
//                       </h4>
//                       <p className="text-amber-600 dark:text-yellow-400 text-xs mb-3">
//                         Your code has syntax errors that need to be resolved
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setSandpackError(null)}
//                       className="flex-shrink-0 text-amber-500 hover:text-amber-700 dark:text-yellow-400 dark:hover:text-yellow-200 transition-colors p-1"
//                     >
//                       <svg
//                         className="w-4 h-4"
//                         fill="currentColor"
//                         viewBox="0 0 20 20"
//                       >
//                         <path
//                           fillRule="evenodd"
//                           d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//                           clipRule="evenodd"
//                         />
//                       </svg>
//                     </button>
//                   </div>

//                   <div className="bg-white max-w-sm dark:bg-gray-800 rounded-md p-3 mb-3 max-h-32 overflow-y-auto border border-amber-200 dark:border-gray-600">
//                     <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
//                       {sandpackError}
//                     </pre>
//                   </div>

//                   <div className="flex flex-wrap gap-2">
//                     <button
//                       onClick={() => {
//                         const fixPrompt = `Fix this compilation error: ${sandpackError}`;
//                         setNewPrompt(fixPrompt);
//                         // Automatically send the prompt
//                         enhanceProject(fixPrompt, sessionId);
//                         setSandpackError(null);
//                       }}
//                       className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
//                     >
//                       <svg
//                         className="w-3 h-3"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M13 10V3L4 14h7v7l9-11h-7z"
//                         />
//                       </svg>
//                       Fix with AI
//                     </button>

//                     <button
//                       onClick={() =>
//                         navigator.clipboard.writeText(sandpackError)
//                       }
//                       className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-gray-300 dark:border-gray-600 flex items-center gap-1.5"
//                     >
//                       <svg
//                         className="w-3 h-3"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
//                         />
//                       </svg>
//                       Copy
//                     </button>

//                     <button
//                       onClick={() => setSandpackError(null)}
//                       className="text-amber-600 dark:text-yellow-400 hover:text-amber-800 dark:hover:text-yellow-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
//                     >
//                       Dismiss
//                     </button>
//                   </div>
//                 </div>
//               )}

//               <div ref={bottomRef} className="h-0" />
//             </motion.div>

//             {/* Input Section */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col mb-4 md:mb-0 items-center w-full bg-gray-100 dark:bg-zinc-800/70 md:max-w-2xl border-t border-gray-200 dark:border-zinc-800 shadow-lg"
//             >
//               <textarea
//                 type="text"
//                 placeholder="How can Devplex help you today?"
//                 value={newPrompt}
//                 rows={2}
//                 onChange={(e) => setNewPrompt(e.target.value)}
//                 className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none placeholder-gray-500 dark:placeholder-gray-300 text-gray-800 dark:text-white  resize-none"
//                 autoFocus
//               />

//               <div className="flex justify-between p-2 items-center mt-2 w-full">
//                 <div className="flex gap-1">
//                   <label
//                     htmlFor="file-upload"
//                     className="px-2 hover:bg-blue-400 dark:hover:bg-blue-500 py-1 text-gray-800 dark:text-white text-sm cursor-pointer rounded flex items-center gap-1"
//                   >
//                     <Link size={15} />
//                     Attach
//                     <input id="file-upload" type="file" className="hidden" />
//                   </label>
//                 </div>

//                 <button
//                   onClick={() => {
//                     enhanceProject(newPrompt, sessionId);
//                   }}
//                   className="px-3 cursor-pointer py-2 text-md font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {loading ? (
//                     <div className="flex items-center gap-1">
//                       <CircleStop />
//                     </div>
//                   ) : (
//                     <div className="flex items-center gap-1">
//                       <SendHorizontal />
//                     </div>
//                   )}
//                 </button>
//               </div>
//             </motion.div>
//           </div>
//           {/* Code Editor */}
//           <motion.div
//             className="w-full relative hidden md:block max-w-[65%] h-[89vh]"
//             initial={{ x: 100, opacity: 0, scale: 0.95 }}
//             animate={{ x: 0, opacity: 1, scale: 1 }}
//             transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
//           >
//             {loading && (
//               <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                 <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-2 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                   <video
//                     autoPlay
//                     loop
//                     muted
//                     className="w-24 h-24 rounded-full mb-2"
//                   >
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span className="text-sm tracking-wide">Working On...</span>
//                 </div>
//               </div>
//             )}

//             <CodeEditor
//               sessionId={sessionId}
//               refetch={refetch}
//               onError={handleCodeEditorError}
//             />
//           </motion.div>

//           {/*For mobile screens */}
//           <div
//             className={`fixed w-full bottom-0 left-0 block md:hidden transform transition-transform duration-500 ease-in-out ${
//               isCodeEditorOpen === "true" ? "translate-y-0" : "translate-y-full"
//             }`}
//           >
//             <div
//               onClick={() =>
//                 setIsCodeEditorOpen((prev) =>
//                   prev === "true" ? "false" : "true"
//                 )
//               }
//               className="fixed bottom-[97vh] z-20 left-0 w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-blue-500"
//             >
//               <h2 className="text-sm text-white flex items-center gap-1 py-1 px-2 rounded cursor-pointer transition">
//                 {isCodeEditorOpen === "true" ? (
//                   <>
//                     Close
//                     <ChevronsDown size={20} />
//                   </>
//                 ) : (
//                   <>
//                     Open
//                     <ChevronsUp size={20} />
//                   </>
//                 )}
//               </h2>
//             </div>

//             {/* Code Editor */}
//             <div className="relative w-full h-[97vh] z-40">
//               {loading && (
//                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                   <div className="flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                     <video
//                       autoPlay
//                       loop
//                       muted
//                       className="w-24 h-24 rounded-full mb-2"
//                     >
//                       <source src="/assets/codevideo.mp4" type="video/mp4" />
//                       Your browser does not support the video tag.
//                     </video>
//                     <span className="text-sm tracking-wide">Working On...</span>
//                   </div>
//                 </div>
//               )}
//               <CodeEditor sessionId={sessionId} refetch={refetch} />
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default WorkspacePage;




// import React, { useEffect, useRef, useState } from "react";
// import { useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import { motion } from "framer-motion";
// import Avatar from "react-avatar";
// import CodeEditor from "../components/CodeEditor";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import {
//   Bot,
//   CheckCircle,
//   ChevronsDown,
//   ChevronsUp,
//   CircleStop,
//   ExternalLink,
//   FolderGit2,
//   FolderInput,
//   LaptopMinimalCheck,
//   Link,
//   Menu,
//   Pen,
//   Rocket,
//   SendHorizontal,
//   AlertTriangle,
//   X,
//   Zap,
//   Copy,
//   Loader2,
//   Brain,
// } from "lucide-react";
// import { Check } from "lucide-react";
// import axios from "axios";
// import { FaFigma } from "react-icons/fa";
// import UpgradePopup from "../components/modals/UpgradePopup";
// import { FaCrown } from "react-icons/fa6";
// import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
// import ExportProjectModal from "../components/modals/ExportProjectModal";
// import DeployProjectModal from "../components/modals/DeployProjectModal";
// import { ThemeToggle } from "../components/globalComponents/ThemeTogler";
// import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
// import { userData } from "../context/UserDetailContext";
// import { Helmet } from "react-helmet";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";

// const WorkspacePage = () => {
//   const { sessionId } = useParams();
//   const { user } = useSelector((state) => state.auth);
//   const [newPrompt, setNewPrompt] = useState("");
//   const [refetch, setRefetch] = useState(false);
//   const [projectData, setProjectData] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [userPromt, setUserPrompt] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [userAvatar, setUserAvatar] = useState(user?.avatar);
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const [isCodeEditorOpen, setIsCodeEditorOpen] = useState("false");
//   const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
//   const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
//   const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
//   const [sandpackError, setSandpackError] = useState(null);
//   const [expandedMessages, setExpandedMessages] = useState({});

//   const [generationStatus, setGenerationStatus] = useState("checking");
//   const [generationProgress, setGenerationProgress] = useState("");
//   const eventSourceRef = useRef(null);

//   const toggleExpand = (index) => {
//     setExpandedMessages((prev) => ({
//       ...prev,
//       [index]: !prev[index],
//     }));
//   };

//   const handleCodeEditorError = (errorText) => {
//     setSandpackError(errorText);
//     console.log("Error received from CodeEditor:", errorText);
//   };

//   const { userDetails } = userData();

//   // Check chat status on mount
//   useEffect(() => {
//     const checkStatusAndConnect = async () => {
//       try {
//         const chatResponse = await axios.get(
//           `${apiURL}/api/chats/${sessionId}`
//         );
//         const chatData = chatResponse.data;

//         if (!chatData) {
//           setError("Session not found");
//           setGenerationStatus("error");
//           return;
//         }

//         const status = chatData.metadata?.status;
//         console.log("Chat status:", chatData);

//         if (
//           status === "pending" ||
//           status === "generating" ||
//           status === "processing"
//         ) {
//           setGenerationStatus(status === "pending" ? "pending" : "generating");
//           connectToWorkspaceAgent(sessionId);
//         } else if (status === "complete") {
//           setGenerationStatus("complete");
//           await fetchProject();
//           await fetchChatHistory();
//         } else if (status === "error") {
//           setGenerationStatus("error");
//           setError("Generation failed");
//           await fetchChatHistory();
//         } else {
//           // No special status, just load data
//           await fetchProject();
//           await fetchChatHistory();
//         }
//       } catch (err) {
//         console.error("Error checking status:", err);
//         setError("Failed to check generation status");
//         setGenerationStatus("error");
//       }
//     };

//     checkStatusAndConnect();

//     return () => {
//       if (eventSourceRef.current) {
//         eventSourceRef.current.close();
//       }
//     };
//   }, [sessionId]);

//   const connectToWorkspaceAgent = (sessionId) => {
//     if (eventSourceRef.current) {
//       eventSourceRef.current.close();
//     }

//     const eventSource = new EventSource(
//       `${apiURL}/api/workspace-agent/stream-workspace-agent/${sessionId}`
//     );
//     eventSourceRef.current = eventSource;

//     eventSource.addEventListener("started", (e) => {
//       const data = JSON.parse(e.data);
//       setGenerationStatus("generating");
//       setGenerationProgress(data.message || "Starting...");
//       console.log("Agent started:", data);
//     });

//     eventSource.addEventListener("progress", (e) => {
//       const data = JSON.parse(e.data);
//       setGenerationProgress(data.step || "Processing...");
//       console.log("Progress:", data);
//     });

//     eventSource.addEventListener("response", (e) => {
//       const data = JSON.parse(e.data);
//       setChatHistory((prev) => {
//         const lastMessage = prev[prev.length - 1];
//         if (lastMessage?.role === "assistant") {
//           return [...prev.slice(0, -1), { ...lastMessage, content: data.text }];
//         } else {
//           return [...prev, { role: "assistant", content: data.text }];
//         }
//       });
//     });

//     eventSource.addEventListener("complete", (e) => {
//       const data = JSON.parse(e.data);
//       setGenerationStatus("complete");
//       setLoading(false);

//       if (data.chat) {
//         setChatHistory(data.chat.messages);
//       }

//       if (data.prompt) {
//         console.log("Final optimized prompt:", data.prompt);
//         // Trigger website generation with the optimized prompt
//         // You can call your existing generation API here
//         // generateWebsite(data.prompt);
//       }

//       eventSource.close();
//     });

//     eventSource.addEventListener("error", (e) => {
//       try {
//         const data = JSON.parse(e.data);
//         setError(data.message || "Generation failed");
//       } catch (err) {
//         setError("Connection error");
//       }
//       setGenerationStatus("error");
//       setLoading(false);
//       eventSource.close();
//     });

//     eventSource.onerror = (err) => {
//       console.error("SSE connection error:", err);
//       setError("Lost connection to server");
//       setGenerationStatus("error");
//       setLoading(false);
//       eventSource.close();
//     };
//   };

//   const startWorkspaceAgent = async (userPrompt) => {
//     try {
//       setLoading(true);

//       const response = await axios.post(
//         `${apiURL}/api/workspace-agent/start`,
//         {
//           sessionId,
//           userPrompt,
//         }
//       );

//       if (response.data.success) {
//         connectToWorkspaceAgent(sessionId);
//         setChatHistory((prev) => [
//           ...prev,
//           { role: "user", content: userPrompt },
//         ]);
//       }
//     } catch (error) {
//       console.error("Error starting workspace agent:", error);
//       setError("Failed to start conversation");
//       setLoading(false);
//     }
//   };

//   const continueWorkspaceAgent = async (answer) => {
//     try {
//       setLoading(true);

//       const response = await axios.post(
//         `${apiURL}/api/workspace-agent/continue`,
//         {
//           sessionId,
//           answer,
//         }
//       );

//       if (response.data.success) {
//         connectToWorkspaceAgent(sessionId);
//         setChatHistory((prev) => [...prev, { role: "user", content: answer }]);
//       }
//     } catch (error) {
//       console.error("Error continuing conversation:", error);
//       setError("Failed to continue conversation");
//       setLoading(false);
//     }
//   };

//   const fetchProject = async () => {
//     try {
//       setIsLoading(true);
//       const response = await axios.get(
//         `${apiURL}/api/projectDetails/${sessionId}`
//       );
//       setProjectData(response.data.project);
//       setError(null);
//     } catch (err) {
//       console.error("Error fetching project:", err);
//       setError("Failed to load project details");
//       setProjectData(null);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchChatHistory = async () => {
//     try {
//       const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
//       const data = response.data;

//       if (!data || !data.messages) {
//         console.error("Error fetching chat: No data or messages found");
//         return;
//       }

//       const firstUserMessage = data.messages.find((msg) => msg.role === "user");
//       if (firstUserMessage) {
//         setUserPrompt(firstUserMessage.content);
//       }

//       setChatHistory(data.messages);
//       setIsCodeEditorOpen(true);
//     } catch (error) {
//       console.error(
//         "Error fetching chat history:",
//         error.response?.data || error
//       );
//     }
//   };

//   const handleOpenPopup = () => {
//     setIsUpgradePopupOpen(true);
//   };

//   const handleClosePopup = () => {
//     setIsUpgradePopupOpen(false);
//   };

//   const handleExportClosePopup = () => {
//     setIsExportPopupOpen(false);
//   };

//   const handleDeployClosePopup = () => {
//     setIsDeployPopupOpen(false);
//   };

//   const handleSubmit = () => {
//     if (!newPrompt.trim()) return;

//     if (chatHistory.length === 0) {
//       startWorkspaceAgent(newPrompt);
//     } else {
//       continueWorkspaceAgent(newPrompt);
//     }

//     setNewPrompt("");
//   };

//   const handleKeyPress = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSubmit();
//     }
//   };

//   const bottomRef = useRef(null);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [chatHistory]);

//   return (
//     <>
//       <Helmet>
//         <title>Workspace - Devplex</title>
//       </Helmet>
//       <ExportProjectModal
//         isOpen={isExportPopupOpen}
//         onClose={handleExportClosePopup}
//         sessionId={sessionId}
//       />
//       <DeployProjectModal
//         isOpen={isDeployPopupOpen}
//         onClose={handleDeployClosePopup}
//         sessionId={sessionId}
//       />
//       <UpgradePopup isOpen={isUpgradePopupOpen} onClose={handleClosePopup} />
//       <div className="w-full overflow-y-hidden bg-white dark:bg-black h-screen flex flex-col gap-2 overflow-hidden">
//         <div className="w-full flex items-center justify-between pl-10 pr-4 h-14 border-b border-gray-200 dark:border-white/20">
//           <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded bg-gray-100 dark:bg-zinc-800">
//             <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
//               <FolderGit2
//                 size={20}
//                 className="text-gray-600 dark:text-gray-300"
//               />
//               <span className="truncate max-w-[150px] md:max-w-[200px]">
//                 {projectData?.projectTitle || "New Project"}
//               </span>
//             </h1>
//           </div>
//           <TokenCounter userDetails={userDetails} />
//           <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
//             <ThemeToggle />
//             <h2
//               onClick={() => {
//                 setIsUpgradePopupOpen(true);
//               }}
//               className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white py-1 px-2 rounded"
//             >
//               <span className="absolute -top-2 -left-2 text-yellow-500 -rotate-20">
//                 <FaCrown size={16} />
//               </span>
//               <span className="hidden md:block">Testing</span>{" "}
//               <LaptopMinimalCheck size={16} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsExportPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-gray-800 dark:text-white cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Export</span>{" "}
//               <FolderInput size={16} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsDeployPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Deploy</span>{" "}
//               <Rocket size={16} />
//             </h2>
//           </div>
//         </div>

//         <div className="flex gap-4 px-0 md:px-8">
//           <div className="w-full md:w-1/2 h-[90vh] flex flex-col justify-between ml-0 md:ml-12 md:border border-gray-200 dark:border-white/20 rounded-lg bg-white dark:bg-black">
//             {/* Header */}
//             <div className="w-full h-18 flex justify-between items-center bg-white dark:bg-black border-b border-gray-200 dark:border-zinc-800 p-2 rounded-t-xl">
//               <div className="flex items-center gap-2 text-gray-800 dark:text-white text-sm">
//                 <CustomAvatar user={!user?.name ? user?.email : user?.name} />
//                 <p>{user?.name}</p>
//               </div>
//               <div className="flex text-gray-500 dark:text-gray-400 items-center gap-4"></div>
//             </div>

//             {/* Chat Section */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
//             >
//               {chatHistory.map((chat, index) => {
//                 const isExpanded = expandedMessages[index];
//                 const contentTooLong = chat.content?.length > 300;
//                 const displayedContent =
//                   !isExpanded && contentTooLong
//                     ? chat.content.slice(0, 300) + "..."
//                     : chat.content;

//                 return (
//                   <div
//                     key={index}
//                     className={`w-full text-gray-800 dark:text-white md:py-2 p-2 md:px-3 md:rounded-lg rounded ${
//                       chat.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-500/30 border border-blue-200 dark:border-blue-500/60 flex items-start gap-2"
//                         : "bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-500/50"
//                     } transition-all`}
//                   >
//                     <div className="flex-shrink-0">
//                       {chat.role === "user" && (
//                         <CustomAvatar
//                           user={!user?.name ? user?.email : user?.name}
//                         />
//                       )}
//                     </div>
//                     <div className="flex-1">
//                       <p className="text-gray-800 dark:text-white text-sm leading-relaxed break-words whitespace-pre-wrap">
//                         {displayedContent}
//                       </p>

//                       {contentTooLong && (
//                         <button
//                           onClick={() => toggleExpand(index)}
//                           className="text-xs text-blue-600 dark:text-blue-400 mt-1 hover:underline"
//                         >
//                           {isExpanded ? "Show Less" : "Show More"}
//                         </button>
//                       )}

//                       {chat.updates && chat.updates.length > 0 && (
//                         <div className="mt-3 bg-gray-200 dark:bg-black rounded-lg p-2">
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
//                             File updates:
//                           </div>
//                           <ul className="space-y-2">
//                             {chat.updates.map((update, i) => (
//                               <li key={i} className="flex items-start gap-2">
//                                 <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500 dark:text-green-400" />
//                                 <div>
//                                   <span className="text-gray-800 dark:text-white text-xs">
//                                     {update.operation}
//                                   </span>
//                                   <span className="text-blue-600 dark:text-blue-300 ml-2 font-mono text-xs">
//                                     {update.file}
//                                   </span>
//                                 </div>
//                               </li>
//                             ))}
//                           </ul>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}

//               {generationStatus === "pending" && (
//                 <div className="w-full bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 text-gray-800 dark:text-white py-4 px-4 flex items-center gap-3 rounded-lg">
//                   <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400 animate-pulse" />
//                   <div className="flex flex-col gap-1">
//                     <span className="font-semibold text-sm">Thinking...</span>
//                     <span className="text-xs text-gray-600 dark:text-gray-400">
//                       Analyzing your request
//                     </span>
//                   </div>
//                 </div>
//               )}

//               {generationStatus === "generating" && (
//                 <div className="w-full bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 text-gray-800 dark:text-white py-4 px-4 flex items-center gap-3 rounded-lg">
//                   <Loader2 className="w-6 h-6 text-blue-600 dark:text-blue-400 animate-spin" />
//                   <div className="flex flex-col gap-1">
//                     <span className="font-semibold text-sm">Generating...</span>
//                     <span className="text-xs text-gray-600 dark:text-gray-400">
//                       {generationProgress || "Creating your project"}
//                     </span>
//                   </div>
//                 </div>
//               )}

//               {loading && (
//                 <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md animate-pulse">
//                   <video autoPlay loop muted className="w-12 rounded-full">
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span>Generating response...</span>
//                 </div>
//               )}

//               {sandpackError && (
//                 <div className="w-full bg-amber-50 dark:bg-yellow-900/10 border border-amber-200 dark:border-yellow-700 rounded-lg p-4 mb-2 shadow-sm">
//                   <div className="flex items-start gap-3 mb-3">
//                     <div className="bg-amber-100 dark:bg-yellow-900/30 p-1.5 rounded-full flex-shrink-0 mt-0.5">
//                       <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-yellow-500" />
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <h4 className="text-base font-semibold text-amber-800 dark:text-yellow-200 mb-1">
//                         Compilation Error
//                       </h4>
//                       <p className="text-amber-600 dark:text-yellow-400 text-xs mb-3">
//                         Your code has syntax errors that need to be resolved
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setSandpackError(null)}
//                       className="flex-shrink-0 text-amber-500 hover:text-amber-700 dark:text-yellow-400 dark:hover:text-yellow-200 transition-colors p-1"
//                     >
//                       <X className="w-4 h-4" />
//                     </button>
//                   </div>

//                   <div className="bg-white max-w-sm dark:bg-gray-800 rounded-md p-3 mb-3 max-h-32 overflow-y-auto border border-amber-200 dark:border-gray-600">
//                     <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
//                       {sandpackError}
//                     </pre>
//                   </div>

//                   <div className="flex flex-wrap gap-2">
//                     <button
//                       onClick={() => {
//                         const fixPrompt = `Fix this compilation error: ${sandpackError}`;
//                         setNewPrompt(fixPrompt);
//                         handleSubmit();
//                         setSandpackError(null);
//                       }}
//                       className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
//                     >
//                       <Zap className="w-3 h-3" />
//                       Fix with AI
//                     </button>

//                     <button
//                       onClick={() =>
//                         navigator.clipboard.writeText(sandpackError)
//                       }
//                       className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-gray-300 dark:border-gray-600 flex items-center gap-1.5"
//                     >
//                       <Copy className="w-3 h-3" />
//                       Copy
//                     </button>

//                     <button
//                       onClick={() => setSandpackError(null)}
//                       className="text-amber-600 dark:text-yellow-400 hover:text-amber-800 dark:hover:text-yellow-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
//                     >
//                       Dismiss
//                     </button>
//                   </div>
//                 </div>
//               )}

//               <div ref={bottomRef} className="h-0" />
//             </motion.div>

//             {/* Input Section */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col mb-4 md:mb-0 items-center w-full bg-gray-100 dark:bg-zinc-800/70 md:max-w-2xl border-t border-gray-200 dark:border-zinc-800 shadow-lg"
//             >
//               <textarea
//                 type="text"
//                 placeholder="How can Devplex help you today?"
//                 value={newPrompt}
//                 rows={2}
//                 onChange={(e) => setNewPrompt(e.target.value)}
//                 onKeyPress={handleKeyPress}
//                 className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none placeholder-gray-500 dark:placeholder-gray-300 text-gray-800 dark:text-white resize-none"
//                 autoFocus
//                 disabled={loading}
//               />

//               <div className="flex justify-between p-2 items-center mt-2 w-full">
//                 <div className="flex gap-1">
//                   <label
//                     htmlFor="file-upload"
//                     className="px-2 hover:bg-blue-400 dark:hover:bg-blue-500 py-1 text-gray-800 dark:text-white text-sm cursor-pointer rounded flex items-center gap-1"
//                   >
//                     <Link size={15} />
//                     Attach
//                     <input id="file-upload" type="file" className="hidden" />
//                   </label>
//                 </div>

//                 <button
//                   onClick={handleSubmit}
//                   disabled={loading || !newPrompt.trim()}
//                   className="px-3 cursor-pointer py-2 text-md font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {loading ? (
//                     <div className="flex items-center gap-1">
//                       <CircleStop />
//                     </div>
//                   ) : (
//                     <div className="flex items-center gap-1">
//                       <SendHorizontal />
//                     </div>
//                   )}
//                 </button>
//               </div>
//             </motion.div>
//           </div>

//           {/* Code Editor */}
//           <motion.div
//             className="w-full relative hidden md:block max-w-[65%] h-[89vh]"
//             initial={{ x: 100, opacity: 0, scale: 0.95 }}
//             animate={{ x: 0, opacity: 1, scale: 1 }}
//             transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
//           >
//             {(generationStatus === "pending" ||
//               generationStatus === "generating") && (
//               <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                 <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-6 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                   {generationStatus === "pending" ? (
//                     <>
//                       <Brain className="w-16 h-16 text-purple-600 dark:text-purple-400 mb-4 animate-pulse" />
//                       <span className="text-lg font-semibold mb-1">
//                         Thinking...
//                       </span>
//                       <span className="text-sm text-gray-600 dark:text-gray-400">
//                         Analyzing your request
//                       </span>
//                     </>
//                   ) : (
//                     <>
//                       <Loader2 className="w-16 h-16 text-blue-600 dark:text-blue-400 mb-4 animate-spin" />
//                       <span className="text-lg font-semibold mb-1">
//                         Generating...
//                       </span>
//                       <span className="text-sm text-gray-600 dark:text-gray-400">
//                         {generationProgress || "Creating your project"}
//                       </span>
//                     </>
//                   )}
//                 </div>
//               </div>
//             )}

//             {loading && (
//               <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                 <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-2 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                   <video
//                     autoPlay
//                     loop
//                     muted
//                     className="w-24 h-24 rounded-full mb-2"
//                   >
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span className="text-sm tracking-wide">Working On...</span>
//                 </div>
//               </div>
//             )}

//             <CodeEditor
//               sessionId={sessionId}
//               refetch={refetch}
//               onError={handleCodeEditorError}
//             />
//           </motion.div>

//           {/*For mobile screens */}
//           <div
//             className={`fixed w-full bottom-0 left-0 block md:hidden transform transition-transform duration-500 ease-in-out ${
//               isCodeEditorOpen === "true" ? "translate-y-0" : "translate-y-full"
//             }`}
//           >
//             <div
//               onClick={() =>
//                 setIsCodeEditorOpen((prev) =>
//                   prev === "true" ? "false" : "true"
//                 )
//               }
//               className="fixed bottom-[97vh] z-20 left-0 w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-blue-500"
//             >
//               <h2 className="text-sm text-white flex items-center gap-1 py-1 px-2 rounded cursor-pointer transition">
//                 {isCodeEditorOpen === "true" ? (
//                   <>
//                     Close
//                     <ChevronsDown size={20} />
//                   </>
//                 ) : (
//                   <>
//                     Open
//                     <ChevronsUp size={20} />
//                   </>
//                 )}
//               </h2>
//             </div>

//             {/* Code Editor */}
//             <div className="relative w-full h-[97vh] z-40">
//               {/* Mobile Code Editor Loader for pending/generating states */}
//               {(generationStatus === "pending" ||
//                 generationStatus === "generating") && (
//                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                   <div className="flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                     {generationStatus === "pending" ? (
//                       <>
//                         <Brain className="w-16 h-16 text-purple-600 dark:text-purple-400 mb-4 animate-pulse" />
//                         <span className="text-lg font-semibold mb-1">
//                           Thinking...
//                         </span>
//                         <span className="text-sm text-gray-600 dark:text-gray-400">
//                           Analyzing your request
//                         </span>
//                       </>
//                     ) : (
//                       <>
//                         <Loader2 className="w-16 h-16 text-blue-600 dark:text-blue-400 mb-4 animate-spin" />
//                         <span className="text-lg font-semibold mb-1">
//                           Generating...
//                         </span>
//                         <span className="text-sm text-gray-600 dark:text-gray-400">
//                           {generationProgress || "Creating your project"}
//                         </span>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               )}

//               {loading && (
//                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
//                   <div className="flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                     <video
//                       autoPlay
//                       loop
//                       muted
//                       className="w-24 h-24 rounded-full mb-2"
//                     >
//                       <source src="/assets/codevideo.mp4" type="video/mp4" />
//                       Your browser does not support the video tag.
//                     </video>
//                     <span className="text-sm tracking-wide">Working On...</span>
//                   </div>
//                 </div>
//               )}
//               <CodeEditor sessionId={sessionId} refetch={refetch} />
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default WorkspacePage;

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import Avatar from "react-avatar";
import CodeEditor from "../components/CodeEditor";
import AppSideBar from "../components/globalComponents/AppSideBar";
import {
  Bot,
  CheckCircle,
  ChevronsDown,
  ChevronsUp,
  CircleStop,
  ExternalLink,
  FolderGit2,
  FolderInput,
  LaptopMinimalCheck,
  Link,
  Menu,
  Pen,
  Rocket,
  SendHorizontal,
  AlertTriangle,
  X,
  Zap,
  Copy,
  Loader2,
  Brain,
  Ellipsis,
  Logs,
  Disc,
  Sparkles,
} from "lucide-react";
import { Check } from "lucide-react";
import axios from "axios";
import { FaFigma } from "react-icons/fa";
import UpgradePopup from "../components/modals/UpgradePopup";
import { FaCrown } from "react-icons/fa6";
import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
import ExportProjectModal from "../components/modals/ExportProjectModal";
import DeployProjectModal from "../components/modals/DeployProjectModal";
import { ThemeToggle } from "../components/globalComponents/ThemeTogler";
import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
import { userData } from "../context/UserDetailContext";
import { Helmet } from "react-helmet";
import CustomAvatar from "../components/globalComponents/CustomAvatar";

const WorkspacePage = () => {
  const { sessionId } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [newPrompt, setNewPrompt] = useState("");
  const [refetch, setRefetch] = useState(false);
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [userPromt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [userAvatar, setUserAvatar] = useState(user?.avatar);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [isCodeEditorOpen, setIsCodeEditorOpen] = useState("false");
  const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
  const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
  const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
  const [sandpackError, setSandpackError] = useState(null);
  const [expandedMessages, setExpandedMessages] = useState({});
  const [copiedMessageIndex, setCopiedMessageIndex] = useState(null);

  const [generationStatus, setGenerationStatus] = useState("checking");
  const [generationProgress, setGenerationProgress] = useState("");
  const [agentStatus, setAgentStatus] = useState("idle"); // idle, thinking, generating, waiting
  const eventSourceRef = useRef(null);

  const toggleExpand = (index) => {
    setExpandedMessages((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageIndex(index);
      setTimeout(() => setCopiedMessageIndex(null), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleCodeEditorError = (errorText) => {
    setSandpackError(errorText);
    console.log("Error received from CodeEditor:", errorText);
  };

  const { userDetails } = userData();

  // Load chat history and project data on mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsLoading(true);

        // Load chat history first
        await fetchChatHistory();

        // Then check generation status
        const chatResponse = await axios.get(
          `${apiURL}/api/chats/${sessionId}`
        );
        const chatData = chatResponse.data;

        if (!chatData) {
          setError("Session not found");
          setGenerationStatus("error");
          return;
        }

        const status = chatData.metadata?.status;
      

        if (
          status === "pending" ||
          status === "generating" ||
          status === "processing"
        ) {
          setGenerationStatus(status === "pending" ? "pending" : "generating");
          setAgentStatus("thinking");
          connectToWorkspaceAgent(sessionId);
        } else if (status === "complete") {
          setGenerationStatus("complete");
          setAgentStatus("idle");
          await fetchProject();
        } else if (status === "error") {
          setGenerationStatus("error");
          setAgentStatus("idle");
          setError("Generation failed");
        } else {
          // No special status, just load project
          setGenerationStatus("complete");
          setAgentStatus("idle");
          await fetchProject();
        }
      } catch (err) {
        console.error("Error loading initial data:", err);
        setError("Failed to load workspace data");
        setGenerationStatus("error");
        setAgentStatus("idle");
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [sessionId]);

  const connectToWorkspaceAgent = (sessionId) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource(
      `${apiURL}/api/workspace-agent/stream-workspace-agent/${sessionId}`
    );
    eventSourceRef.current = eventSource;

    eventSource.addEventListener("started", (e) => {
      const data = JSON.parse(e.data);
      setGenerationStatus("generating");
      setAgentStatus("generating");
      setGenerationProgress(data.message || "Starting...");
      console.log("Agent started:", data);
    });

    eventSource.addEventListener("progress", (e) => {
      const data = JSON.parse(e.data);
      setGenerationProgress(data.step || "Processing...");
      console.log("Progress:", data);
    });

    eventSource.addEventListener("response", (e) => {
      const data = JSON.parse(e.data);
      setChatHistory((prev) => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage?.role === "assistant") {
          return [...prev.slice(0, -1), { ...lastMessage, content: data.text }];
        } else {
          return [...prev, { role: "assistant", content: data.text }];
        }
      });
    });

    eventSource.addEventListener("waiting", (e) => {
      setAgentStatus("waiting");
      setGenerationProgress("Waiting for user input...");
    });

    eventSource.addEventListener("preparing", (e) => {
      setAgentStatus("thinking");
      setGenerationProgress("Preparing next steps...");
    });

    eventSource.addEventListener("complete", (e) => {
      const data = JSON.parse(e.data);
      setGenerationStatus("complete");
      setAgentStatus("idle");
      setLoading(false);

      if (data.chat) {
        setChatHistory(data.chat.messages);
      }

      eventSource.close();
    });

    eventSource.addEventListener("error", (e) => {
      try {
        const data = JSON.parse(e.data);
        setError(data.message || "Generation failed");
      } catch (err) {
        setError("Connection error");
      }
      setGenerationStatus("error");
      setAgentStatus("idle");
      setLoading(false);
      eventSource.close();
    });

    eventSource.onerror = (err) => {
      console.error("SSE connection error:", err);
      setError("Lost connection to server");
      setGenerationStatus("error");
      setAgentStatus("idle");
      setLoading(false);
      eventSource.close();
    };
  };

  const startWorkspaceAgent = async (userPrompt) => {
    try {
      setLoading(true);
      setAgentStatus("thinking");

      const response = await axios.post(`${apiURL}/api/workspace-agent/start`, {
        sessionId,
        userPrompt,
      });

      if (response.data.success) {
        connectToWorkspaceAgent(sessionId);
        setChatHistory((prev) => [
          ...prev,
          { role: "user", content: userPrompt },
        ]);
      }
    } catch (error) {
      console.error("Error starting workspace agent:", error);
      setError("Failed to start conversation");
      setLoading(false);
      setAgentStatus("idle");
    }
  };

  const continueWorkspaceAgent = async (answer) => {
    try {
      setLoading(true);
      setAgentStatus("thinking");

      const response = await axios.post(
        `${apiURL}/api/workspace-agent/continue`,
        {
          sessionId,
          answer,
        }
      );

      if (response.data.success) {
        connectToWorkspaceAgent(sessionId);
        setChatHistory((prev) => [...prev, { role: "user", content: answer }]);
      }
    } catch (error) {
      console.error("Error continuing conversation:", error);
      setError("Failed to continue conversation");
      setLoading(false);
      setAgentStatus("idle");
    }
  };

  //format date 
  function formatTimestamp(timestamp) {
  const date = new Date(timestamp);

  const options = {
    month: 'short',   // "Sep"
    day: 'numeric',   // "30"
    hour: '2-digit',  // "05"
    minute: '2-digit',// "25"
    hour12: true      // 12-hour format with AM/PM
  };

  return date.toLocaleString('en-US', options);
}

  const fetchProject = async () => {
    try {
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      setProjectData(response.data.project);
      setError(null);
    } catch (err) {
      console.error("Error fetching project:", err);
      setError("Failed to load project details");
      setProjectData(null);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const data = response.data;

      if (!data || !data.messages) {
        console.error("Error fetching chat: No data or messages found");
        setChatHistory([]);
        return;
      }

      const firstUserMessage = data.messages.find((msg) => msg.role === "user");
      if (firstUserMessage) {
        setUserPrompt(firstUserMessage.content);
      }

      setChatHistory(data.messages);
      setIsCodeEditorOpen(true);
    } catch (error) {
      console.error(
        "Error fetching chat history:",
        error.response?.data || error
      );
      setChatHistory([]);
    }
  };

  const handleOpenPopup = () => {
    setIsUpgradePopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsUpgradePopupOpen(false);
  };

  const handleExportClosePopup = () => {
    setIsExportPopupOpen(false);
  };

  const handleDeployClosePopup = () => {
    setIsDeployPopupOpen(false);
  };

  const handleSubmit = () => {
    if (!newPrompt.trim()) return;

    if (chatHistory.length === 0) {
      startWorkspaceAgent(newPrompt);
    } else {
      continueWorkspaceAgent(newPrompt);
    }

    setNewPrompt("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

const getAgentStatusMessage = () => {
  const statusMessages = {
    idle: "Ready to assist...",
    thinking: "Analyzing your request...",
    generating: "Crafting response...",
    waiting: "Awaiting your input...",
    preparing: "Setting up next steps..."
  };
  return statusMessages[agentStatus] || "Ready to assist";
};

const getAgentStatusConfig = () => {
  const statusConfigs = {
    idle: {
      color: "text-blue-500 dark:text-blue-400",
      icon: "Sparkles",
      animation: "animate-pulse"
    },
    thinking: {
      color: "text-purple-500 dark:text-purple-400", 
      icon: "Brain",
      animation: "animate-bounce"
    },
    generating: {
      color: "text-green-500 dark:text-green-400",
      icon: "Loader2", 
      animation: "animate-spin"
    },
    waiting: {
      color: "text-amber-500 dark:text-amber-400",
      icon: "Clock",
      animation: "animate-ping"
    },
    preparing: {
      color: "text-cyan-500 dark:text-cyan-400",
      icon: "Zap",
      animation: "animate-pulse"
    }
  };

  return statusConfigs[agentStatus] || statusConfigs.idle;
};

  return (
    <>
      <Helmet>
        <title>Workspace - Devplex</title>
      </Helmet>
      <ExportProjectModal
        isOpen={isExportPopupOpen}
        onClose={handleExportClosePopup}
        sessionId={sessionId}
      />
      <DeployProjectModal
        isOpen={isDeployPopupOpen}
        onClose={handleDeployClosePopup}
        sessionId={sessionId}
      />
      <UpgradePopup isOpen={isUpgradePopupOpen} onClose={handleClosePopup} />
      <div className="w-full overflow-y-hidden bg-white dark:bg-black h-screen flex flex-col gap-2 overflow-hidden">
        <div className="w-full flex items-center justify-between  pl-4 md:pl-10 pr-4 h-14 border-b border-gray-200 dark:border-white/20">
                   <div className="dark:text-white md:hidden text-black p-2 cursor-pointer rounded-full bg-zinc-900"><Logs /></div>

          <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded md:bg-gray-100 md:dark:bg-zinc-800">
            <h1 className="md:text-gray-800 dark:text-gray-300 md:dark:text-white flex items-center gap-2 text-sm">
              <FolderGit2
                size={20}
                className="text-gray-600 hidden md:block dark:text-gray-300"
              />
              <span className="truncate max-w-[150px] md:max-w-[200px]">
                {projectData?.projectTitle || "New Project"}
              </span>
            </h1>
          </div>
          <div className="hidden md:block"><TokenCounter userDetails={userDetails} /></div>

          <div className="dark:text-white  md:hidden text-black p-2 cursor-pointer rounded-full bg-zinc-900"><Ellipsis /></div>
          <div className="md:flex hidden w-fit items-center gap-2 flex-wrap shrink-0">
            <ThemeToggle />
            <h2
              onClick={() => {
                setIsUpgradePopupOpen(true);
              }}
              className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white py-1 px-2 rounded"
            >
              <span className="absolute -top-2 -left-2 text-yellow-500 -rotate-20">
                <FaCrown size={16} />
              </span>
              <span className="hidden md:block">Testing</span>{" "}
              <LaptopMinimalCheck size={16} />
            </h2>
            <h2
              onClick={() => {
                setIsExportPopupOpen(true);
              }}
              className="text-sm flex gap-1 items-center text-gray-800 dark:text-white cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 py-1 px-2 rounded"
            >
              <span className="hidden md:block">Export</span>{" "}
              <FolderInput size={16} />
            </h2>
            <h2
              onClick={() => {
                setIsDeployPopupOpen(true);
              }}
              className="text-sm flex gap-1 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-1 px-2 rounded"
            >
              <span className="hidden md:block">Deploy</span>{" "}
              <Rocket size={16} />
            </h2>
          </div>
        </div>

        <div className="flex gap-4 px-0 md:pr-4 md:pl-8">
          <div className="w-full md:w-2/3 h-[90vh] flex flex-col justify-between ml-0 md:ml-12  rounded-lg bg-white dark:bg-black">
            {/* Chat Section */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
            >
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
                </div>
              ) : chatHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-gray-500 dark:text-gray-400">
                  <Bot className="w-12 h-12 mb-2 opacity-50" />
                  <p className="text-sm">No conversation started yet</p>
                  <p className="text-xs">Send a message to begin</p>
                </div>
              ) : (
                chatHistory.map((chat, index) => {
                  const isExpanded = expandedMessages[index];
                  const contentTooLong = chat.content?.length > 300;
                const displayedContent =
  chat.role === "user" && !isExpanded && contentTooLong
    ? chat.content.slice(0, 300) + "..."
    : chat.content;

                  return (
                    <>
                      <div
                        key={index}
                        className={`w-full text-gray-800 dark:text-white md:py-2 p-3 md:px-3  rounded-t-xl rounded-bl-xl ${
                          chat.role === "user"
                            ? "bg-blue-100 dark:bg-blue-500/30  flex items-start gap-2"
                            : " "
                        } transition-all`}
                      >
                        <div className="flex-shrink-0">
                          {chat.role === "user" && (
                            <CustomAvatar
                              user={!user?.name ? user?.email : user?.name}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-800 dark:text-white text-sm md:text-lg leading-relaxed break-words whitespace-pre-wrap flex-1">
                            {displayedContent}
                          </p>

                          {chat.role === "user" && contentTooLong && (
                            <button
                              onClick={() => toggleExpand(index)}
                              className="text-xs text-blue-600 dark:text-blue-400 mt-1 hover:underline"
                            >
                              {isExpanded ? "Show Less" : "Show More"}
                            </button>
                          )}

                          {chat.updates && chat.updates.length > 0 && (
                            <div className="mt-3 bg-gray-200 dark:bg-black rounded-lg p-2">
                              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                File updates:
                              </div>
                              <ul className="space-y-2">
                                {chat.updates.map((update, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-2"
                                  >
                                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500 dark:text-green-400" />
                                    <div>
                                      <span className="text-gray-800 dark:text-white text-xs">
                                        {update.operation}
                                      </span>
                                      <span className="text-blue-600 dark:text-blue-300 ml-2 font-mono text-xs">
                                        {update.file}
                                      </span>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    {!(chat.role === "assistant" && agentStatus === "generating") && (
  <div className="flex items-center justify-between px-3 md:px-2 mb-2">
    <p className="text-xs text-gray-400">
      {formatTimestamp(chat.timestamp)}
    </p>

    {/* CopyButton */}
    <button
      onClick={() => copyToClipboard(chat.content, index)}
      className="flex-shrink-0 px-2 self-end bg-gray-100 dark:bg-zinc-800 flex text-sm items-center gap-1 w-fit py-1 rounded-lg cursor-pointer text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
      title="Copy message"
    >
      {copiedMessageIndex === index ? (
        <>
          <Check className="w-3 h-3 text-green-500" />
          <p className="text-green-500">Copied</p>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          <p>Copy</p>
        </>
      )}
    </button>
  </div>
)}

                    </>
                  );
                })
              )}

              
              {loading && (
                <div className="w-full  text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md animate-pulse">
                  <div className="flex space-x-2">
                            <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
                            <div
                              className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
                              style={{ animationDelay: "0.2s" }}
                            ></div>
                            <div
                              className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
                              style={{ animationDelay: "0.4s" }}
                            ></div>
                          </div>
                  <span className="text-sm">Processing your request...</span>
                </div>
                )}
              

              {sandpackError && (
                <div className="w-full bg-amber-50 dark:bg-yellow-900/10 border border-amber-200 dark:border-yellow-700 rounded-lg p-4 mb-2 shadow-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="bg-amber-100 dark:bg-yellow-900/30 p-1.5 rounded-full flex-shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-yellow-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-base font-semibold text-amber-800 dark:text-yellow-200 mb-1">
                        Compilation Error
                      </h4>
                      <p className="text-amber-600 dark:text-yellow-400 text-xs mb-3">
                        Your code has syntax errors that need to be resolved
                      </p>
                    </div>
                    <button
                      onClick={() => setSandpackError(null)}
                      className="flex-shrink-0 text-amber-500 hover:text-amber-700 dark:text-yellow-400 dark:hover:text-yellow-200 transition-colors p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-white max-w-sm dark:bg-gray-800 rounded-md p-3 mb-3 max-h-32 overflow-y-auto border border-amber-200 dark:border-gray-600">
                    <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                      {sandpackError}
                    </pre>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        const fixPrompt = `Fix this compilation error: ${sandpackError}`;
                        setNewPrompt(fixPrompt);
                        handleSubmit();
                        setSandpackError(null);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <Zap className="w-3 h-3" />
                      Fix with AI
                    </button>

                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(sandpackError)
                      }
                      className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-gray-300 dark:border-gray-600 flex items-center gap-1.5"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>

                    <button
                      onClick={() => setSandpackError(null)}
                      className="text-amber-600 dark:text-yellow-400 hover:text-amber-800 dark:hover:text-yellow-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              <div ref={bottomRef} className="h-0" />
            </motion.div>

            {/* Input Section */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col mb-4 md:mb-0 items-center rounded-xl px-2 w-full bg-gray-100 dark:bg-zinc-800/70 md:max-w-2xl border-t border-gray-200 dark:border-zinc-800 shadow-lg"
            >
              {/* Agent Status Indicator */}
           {(agentStatus === "thinking" ||
  agentStatus === "generating" || 
  agentStatus === "waiting" ||
  agentStatus === "idle" || 
  agentStatus === "preparing") && (
  <div className="w-full p-3">
    <div className="flex items-center gap-1 justify-center">
      {/* Animated icon */}
      <div className={`${getAgentStatusConfig().color} ${getAgentStatusConfig().animation}`}>
        {agentStatus === "thinking" && <Brain className="w-4 h-4" />}
        {agentStatus === "generating" && <Loader2 className="w-4 h-4" />}
        {agentStatus === "idle" && <Sparkles className="w-4 h-4" />}
        {agentStatus === "waiting" && <Clock className="w-4 h-4" />}
        {agentStatus === "preparing" && <Zap className="w-4 h-4" />}
      </div>
      
      {/* Text with typing animation */}
      <div className="flex items-center gap-1">
        <span className={`text-sm font-medium ${getAgentStatusConfig().color}`}>
          {getAgentStatusMessage()}
        </span>
        
        {/* Animated dots for active states */}
        {(agentStatus === "thinking" || agentStatus === "generating" || agentStatus === "preparing") && (
          <div className="flex gap-0.5">
            <div className={`w-1 h-1 rounded-full ${getAgentStatusConfig().color} animate-bounce`} style={{ animationDelay: '0ms' }} />
            <div className={`w-1 h-1 rounded-full ${getAgentStatusConfig().color} animate-bounce`} style={{ animationDelay: '150ms' }} />
            <div className={`w-1 h-1 rounded-full ${getAgentStatusConfig().color} animate-bounce`} style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>

    {/* Subtle progress animation for generating state */}
    {agentStatus === "generating" && (
      <div className="mt-2 flex justify-center">
        <div className="flex gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`w-1 h-1 rounded-full ${getAgentStatusConfig().color} animate-pulse`}
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </div>
      </div>
    )}
  </div>
)}

              <textarea
                type="text"
                placeholder="How can Devplex help you today?"
                value={newPrompt}
                rows={2}
                onChange={(e) => setNewPrompt(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full px-4 py-3 rounded-lg text-sm focus:outline-none placeholder-gray-500 dark:placeholder-gray-300 text-gray-800 dark:text-white resize-none bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700"
                autoFocus
                disabled={loading}
              />

              <div className="flex justify-between p-2 items-center mt-2 w-full">
                <div className="flex gap-1">
                  <label
                    htmlFor="file-upload"
                    className="px-2 hover:bg-blue-400 dark:hover:bg-blue-500 py-1 text-gray-800 dark:text-white text-sm cursor-pointer rounded flex items-center gap-1"
                  >
                    <Link size={15} />
                    Attach
                    <input id="file-upload" type="file" className="hidden" />
                  </label>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={loading || !newPrompt.trim()}
                  className="px-3 cursor-pointer py-2 text-md font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center gap-1">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <SendHorizontal />
                    </div>
                  )}
                </button>
              </div>
            </motion.div>
          </div>

          {/* Code Editor */}
          <motion.div
            className="w-full relative hidden md:block max-w-[65%] h-[89vh]"
            initial={{ x: 100, opacity: 0, scale: 0.95 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
          >
            {(agentStatus === "thinking" ||
              agentStatus === "generating" ||
              agentStatus === "preparing") && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
                <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-6 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
                  {agentStatus === "thinking" ? (
                    <>
                      <Brain className="w-16 h-16 text-purple-600 dark:text-purple-400 mb-4 animate-pulse" />
                      <span className="text-lg font-semibold mb-1">
                        Thinking...
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Analyzing your request
                      </span>
                    </>
                  ) : agentStatus === "preparing" ? (
                    <>
                      <Zap className="w-16 h-16 text-green-600 dark:text-green-400 mb-4" />
                      <span className="text-lg font-semibold mb-1">
                        Preparing...
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Getting everything ready
                      </span>
                    </>
                  ) : (
                    <>
                      <Loader2 className="w-16 h-16 text-blue-600 dark:text-blue-400 mb-4 animate-spin" />
                      <span className="text-lg font-semibold mb-1">
                        Generating...
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {generationProgress || "Creating your project"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

         

            <CodeEditor
              sessionId={sessionId}
              refetch={refetch}
              onError={handleCodeEditorError}
            />
          </motion.div>

          {/* For mobile screens */}
          <div
            className={`fixed w-full bottom-0 left-0 block md:hidden transform transition-transform duration-500 ease-in-out ${
              isCodeEditorOpen === "true" ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div
              onClick={() =>
                setIsCodeEditorOpen((prev) =>
                  prev === "true" ? "false" : "true"
                )
              }
              className="fixed bottom-[97vh] z-20 left-0 w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-blue-500"
            >
              <h2 className="text-sm text-white flex items-center gap-1 py-1 px-2 rounded cursor-pointer transition">
                {isCodeEditorOpen === "true" ? (
                  <>
                    Close
                    <ChevronsDown size={20} />
                  </>
                ) : (
                  <>
                    Open
                    <ChevronsUp size={20} />
                  </>
                )}
              </h2>
            </div>

            {/* Code Editor */}
            <div className="relative w-full h-[97vh] z-40">
              {/* Mobile Code Editor Loader for agent states */}

              
              <CodeEditor sessionId={sessionId} refetch={refetch} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkspacePage;