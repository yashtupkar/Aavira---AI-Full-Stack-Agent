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


//     const fetchProject = async () => {
//       try {
//         setIsLoading(true);
//         const response = await axios.get(
//           `${apiURL}/api/projectDetails/${sessionId}`
//         );
//         setProjectData(response.data.project);

//         setError(null);
//       } catch (err) {
//         console.error("Error fetching project:", err);
//         setError("Failed to load project details");
//         setProjectData(null);
//       } finally {
//         setIsLoading(false);
//       }
//     };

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

//   //fetch



//   return (
//     <>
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
//       <div className="w-full overflow-y-hidden bg-black h-screen flex flex-col gap-2 overflow-hidden">
//         <div className="w-full flex items-center justify-between pl-10 pr-4 h-14 border-b border-white/20">
//           <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded bg-zinc-800">
//             <h1 className="text-white flex items-center gap-2 text-sm">
//               <FolderGit2 size={20} className="text-gray-300" />
//               <span className="truncate max-w-[150px] md:max-w-[200px]">
//                 {projectData?.projectTitle}
//               </span>
//             </h1>
//           </div>
//           <UpgradePremiumbtn />
//           <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
//             <h2
//               onClick={() => {
//                 setIsUpgradePopupOpen(true);
//               }}
//               className="relative text-sm flex gap-1 items-center  cursor-pointer bg-gray-800 text-white py-1 px-2 rounded"
//             >
//               <span className="absolute -top-2 -left-2  text-yellow-500 -rotate-20">
//                 <FaCrown size={16} />
//               </span>
//               <span className="hidden md:block">Testing</span>{" "}
//               <LaptopMinimalCheck size={20} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsExportPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-white cursor-pointer bg-gray-800 hover:bg-gray-800 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Export</span>{" "}
//               <FolderInput size={20} />
//             </h2>
//             <h2
//               onClick={() => {
//                 setIsDeployPopupOpen(true);
//               }}
//               className="text-sm flex gap-1 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-1 px-2 rounded"
//             >
//               <span className="hidden md:block">Deploy</span>{" "}
//               <Rocket size={20} />
//             </h2>
//           </div>
//         </div>

//         <div className="flex gap-4 px-0 md:px-8">
//           <div className=" w-full md:w-1/2 h-[90vh] flex flex-col justify-between ml-0 md:ml-12 md:border border-white/20   rounded-lg bg-black ">
//             <div className="w-full h-18 flex justify-between items-center bg-black border-b border-zinc-800 p-2 rounded-t-xl ">
//               <div className="flex items-center gap-2 text-white text-sm">
//                 {" "}
//                 <Avatar
//                   src={userAvatar}
//                   name={!user?.name ? user?.email : user?.name}
//                   alt="User Avatar"
//                   size={40}
//                   className="h-10 w-10 rounded-full"
//                 />
//                 <p >{user?.name}</p>
//               </div>
//               <div className="flex text-gray-400 items-center gap-4  ">
//                 <Pen size={18} />
//                 <Menu size={18} />
//               </div>
//             </div>

//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
//             >
//               {chatHistory.map((chat, index) => (
//                 <div
//                   key={index}
//                   className={`w-full text-white md:py-2 p-2 md:px-3 md:rounded-lg rounded ${
//                     chat.role === "user"
//                       ? "bg-blue-500/30 border border-blue-500/60 flex items-start gap-2"
//                       : "bg-zinc-900 border border-zinc-500/50"
//                   } transition-all `}
//                 >
//                   <div className="flex-shrink-0">
//                     {chat.role === "user" && (
//                       <Avatar
//                         src={userAvatar}
//                         name={!user?.name ? user?.email : user?.name}
//                         alt="User Avatar"
//                         size={40}
//                         className="h-10 w-10 rounded-full"
//                       />
//                     )}
//                   </div>
//                   <div className="flex-1">
//                     <p className="text-white text-sm leading-relaxed break-words whitespace-pre-wrap">
//                       {chat.content}
//                     </p>

//                     {chat.updates && chat.updates.length > 0 && (
//                       <div className="mt-3 bg-black rounded-lg p-2">
//                         <div className="text-xs text-gray-400 mb-1">
//                           File updates:
//                         </div>
//                         <ul className="space-y-2">
//                           {chat.updates.map((update, i) => (
//                             <li key={i} className="flex items-start gap-2">
//                               <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-400" />
//                               <div>
//                                 <span className="text-white text-xs">
//                                   {update.operation}
//                                 </span>
//                                 <span className="text-blue-300 ml-2 font-mono text-xs">
//                                   {update.file}
//                                 </span>
//                               </div>
//                             </li>
//                           ))}
//                         </ul>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}

//               {loading && (
//                 <div className="w-full bg-gray-800/70 text-white py-3 px-4 flex items-center gap-3 rounded-md animate-pulse">
//                   <video autoPlay loop muted className="w-12 rounded-full">
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span>Generating response...</span>
//                 </div>
//               )}

//               {!loading && (
//                 <>
//                   <div
//                     onClick={() => setIsCodeEditorOpen("true")}
//                     className="w-full bg-gray-800/70 md:hidden text-white py-3 px-4 flex items-center justify-between gap-3 rounded-md "
//                   >
//                     <div className="flex items-center gap-2">
//                       <span className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 to-blue-500"></span>
//                       <span>
//                         Preview <br />
//                         <p className="text-xs">
//                           Project Developed Successfully
//                         </p>
//                       </span>
//                     </div>
//                     <ExternalLink />
//                   </div>
//                   <div className="w-full bg-gray-800/70 hidden  text-white py-3 px-4 md:flex items-center justify-between gap-3 rounded-md ">
//                     <div className="flex items-center gap-2">
//                       <span className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 to-blue-500"></span>
//                       <span>
//                         Preview <br />
//                         <p className="text-xs">
//                           Project Developed Successfully
//                         </p>
//                       </span>
//                     </div>
//                     <ExternalLink />
//                   </div>
//                 </>
//               )}

//               <div ref={bottomRef} className="h-0" />
//             </motion.div>

//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ delay: 0.6, duration: 0.8 }}
//               className="flex flex-col mb-4 md:mb-0 items-center w-full bg-zinc-800/70 md:max-w-2xl border-t border-zinc-800 shadow-lg "
//             >
//               {/* Input Field */}
//               <textarea
//                 type="text"
//                 placeholder="How can Devplex help you today?"
//                 value={newPrompt}
//                 rows={2}
//                 onChange={(e) => setNewPrompt(e.target.value)}
//                 className="w-full px-4 py-3 rounded-xl text-sm  focus:outline-none placeholder-gray-300 text-white  resize-none "
//                 autoFocus
//               />

//               {/* Generate Button */}
//               <div className="flex justify-between p-2 items-center mt-2 w-full">
//                 <div className="flex gap-1">
//                   <label
//                     htmlFor="file-upload"
//                     className="px-2 hover:bg-blue-500 py-1 text-white text-sm cursor-pointer rounded flex items-center gap-1"
//                   >
//                     <Link size={15} />
//                     Attach
//                     <input id="file-upload" type="file" className="hidden" />
//                   </label>

//                   {/* <h1 className="px-2 py-1 hover:bg-blue-500 flex text-white cursor-pointer text-sm items-center gap-1 rounded   ">
//                   <FaFigma size={15} />
//                   Import
//                 </h1> */}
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
//               <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-800/70 text-white">
//                 <div className="relative flex flex-col items-center bg-black border border-white/20 px-2 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
//                   <video
//                     autoPlay
//                     loop
//                     muted
//                     className="w-24 h-24 rounded-full mb-2"
//                   >
//                     <source src="/assets/codevideo.mp4" type="video/mp4" />
//                     Your browser does not support the video tag.
//                   </video>
//                   <span className="text-sm tracking-wide ">Working On...</span>
//                 </div>
//               </div>
//             )}

//             <CodeEditor sessionId={sessionId} refetch={refetch} />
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
//                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-800/70 text-white">
//                   <div className="flex flex-col items-center bg-black border border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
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

  const {userDetails} = userData();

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

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const data = response.data; //

      if (!data || !data.messages) {
        console.error("Error fetching chat: No data or messages found");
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
    }
  };

  useEffect(() => {
    fetchProject();
    fetchChatHistory();
  }, [sessionId]);

  const enhanceProject = async (newPrompt = "", sessionId) => {
    // Prevent proceeding with empty or whitespace-only prompt
    if (!newPrompt.trim()) return;

    // Reset refetch if previously set to true
    if (refetch === true) {
      setRefetch(false);
    }

    const userMessage = { role: "user", content: newPrompt };

    // Append user message to chat history and reset input
    setChatHistory((prev) => [...prev, userMessage]);
    setNewPrompt("");
    setLoading(true);

    try {
      const res = await axios.post(`${apiURL}/api/enhance-chat`, {
        sessionId,
        prompt: newPrompt,
      });

      if (res.data.success) {
        const { updatedFiles, chat, project } = res.data;

        setChatHistory(chat.messages);
        setRefetch(true);
        console.log("API response:", res.data);
      } else {
        console.error("Enhance failed:", res.data.error);
      }
    } catch (error) {
      console.error(
        "Error enhancing project:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  return (
    <>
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
        <div className="w-full flex items-center justify-between pl-10 pr-4 h-14 border-b border-gray-200 dark:border-white/20">
          <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded bg-gray-100 dark:bg-zinc-800">
            <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
              <FolderGit2 size={20} className="text-gray-600 dark:text-gray-300" />
              <span className="truncate max-w-[150px] md:max-w-[200px]">
                {projectData?.projectTitle}
              </span>
            </h1>
          </div>
          <TokenCounter userDetails={userDetails}/>
          <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
            <ThemeToggle/>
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

        <div className="flex gap-4 px-0 md:px-8">
          <div className="w-full md:w-1/2 h-[90vh] flex flex-col justify-between ml-0 md:ml-12 md:border border-gray-200 dark:border-white/20 rounded-lg bg-white dark:bg-black">
            <div className="w-full h-18 flex justify-between items-center bg-white dark:bg-black border-b border-gray-200 dark:border-zinc-800 p-2 rounded-t-xl">
              <div className="flex items-center gap-2 text-gray-800 dark:text-white text-sm">
                {" "}
                <Avatar
                  src={userAvatar}
                  name={!user?.name ? user?.email : user?.name}
                  alt="User Avatar"
                  size={40}
                  className="h-10 w-10 rounded-full"
                />
                <p>{user?.name}</p>
              </div>
              <div className="flex text-gray-500 dark:text-gray-400 items-center gap-4">
                <Pen size={18} />
                <Menu size={18} />
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
            >
              {chatHistory.map((chat, index) => (
                <div
                  key={index}
                  className={`w-full text-gray-800 dark:text-white md:py-2 p-2 md:px-3 md:rounded-lg rounded ${
                    chat.role === "user"
                      ? "bg-blue-100 dark:bg-blue-500/30 border border-blue-200 dark:border-blue-500/60 flex items-start gap-2"
                      : "bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-500/50"
                  } transition-all`}
                >
                  <div className="flex-shrink-0">
                    {chat.role === "user" && (
                      <Avatar
                        src={userAvatar}
                        name={!user?.name ? user?.email : user?.name}
                        alt="User Avatar"
                        size={40}
                        className="h-10 w-10 rounded-full"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-800 dark:text-white text-sm leading-relaxed break-words whitespace-pre-wrap">
                      {chat.content}
                    </p>

                    {chat.updates && chat.updates.length > 0 && (
                      <div className="mt-3 bg-gray-200 dark:bg-black rounded-lg p-2">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                          File updates:
                        </div>
                        <ul className="space-y-2">
                          {chat.updates.map((update, i) => (
                            <li key={i} className="flex items-start gap-2">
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
              ))}

              {loading && (
                <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md animate-pulse">
                  <video autoPlay loop muted className="w-12 rounded-full">
                    <source src="/assets/codevideo.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <span>Generating response...</span>
                </div>
              )}

              {!loading && (
                <>
                  <div
                    onClick={() => setIsCodeEditorOpen("true")}
                    className="w-full bg-gray-300/70 dark:bg-gray-800/70 md:hidden text-gray-800 dark:text-white py-3 px-4 flex items-center justify-between gap-3 rounded-md"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 to-blue-500"></span>
                      <span>
                        Preview <br />
                        <p className="text-xs">
                          Project Developed Successfully
                        </p>
                      </span>
                    </div>
                    <ExternalLink />
                  </div>
                  <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 hidden text-gray-800 dark:text-white py-3 px-4 md:flex items-center justify-between gap-3 rounded-md">
                    <div className="flex items-center gap-2">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 to-blue-500"></span>
                      <span>
                        Preview <br />
                        <p className="text-xs">
                          Project Developed Successfully
                        </p>
                      </span>
                    </div>
                    <ExternalLink />
                  </div>
                </>
              )}

              <div ref={bottomRef} className="h-0" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col mb-4 md:mb-0 items-center w-full bg-gray-100 dark:bg-zinc-800/70 md:max-w-2xl border-t border-gray-200 dark:border-zinc-800 shadow-lg"
            >
              {/* Input Field */}
              <textarea
                type="text"
                placeholder="How can Devplex help you today?"
                value={newPrompt}
                rows={2}
                onChange={(e) => setNewPrompt(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none placeholder-gray-500 dark:placeholder-gray-300 text-gray-800 dark:text-white  resize-none"
                autoFocus
              />

              {/* Generate Button */}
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
                  onClick={() => {
                    enhanceProject(newPrompt, sessionId);
                  }}
                  className="px-3 cursor-pointer py-2 text-md font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center gap-1">
                      <CircleStop />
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
            {loading && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
                <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-2 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
                  <video
                    autoPlay
                    loop
                    muted
                    className="w-24 h-24 rounded-full mb-2"
                  >
                    <source src="/assets/codevideo.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <span className="text-sm tracking-wide">Working On...</span>
                </div>
              </div>
            )}

            <CodeEditor sessionId={sessionId} refetch={refetch} />
          </motion.div>

          {/*For mobile screens */}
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
              {loading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
                  <div className="flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
                    <video
                      autoPlay
                      loop
                      muted
                      className="w-24 h-24 rounded-full mb-2"
                    >
                      <source src="/assets/codevideo.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                    <span className="text-sm tracking-wide">Working On...</span>
                  </div>
                </div>
              )}
              <CodeEditor sessionId={sessionId} refetch={refetch} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkspacePage;