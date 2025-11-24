// import { useState, useRef, useEffect } from "react";
// import {
//   SendHorizontal,
//   Trash2,
//   Copy,
//   Check,
//   User,
//   X,
//   AlertCircle,
//   CircleStop,
//   ArrowDown,
//   Square,
//   Play,
//   Paperclip,
//   ArrowUpFromDot,
//   Recycle,
//   ThumbsUp,
//   ThumbsDown,
//   Share,
//   RotateCw,
//   Share2,
//   Edit3,
// } from "lucide-react";
// import { useLocation, useNavigate } from "react-router-dom";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
// import Layout from "../layout/layout";
// import Logo from "../components/globalComponents/Logo";
// import { userData } from "../context/UserDetailContext";
// import { useSelector } from "react-redux";
// import { Helmet } from "react-helmet";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";
// import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
// import { motion } from "framer-motion";

// export default function ChatAssistant() {
//   const location = useLocation();
//   const { prompt } = location.state || {};
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [showSettings, setShowSettings] = useState(false);
//   const [error, setError] = useState(null);
//   const [copiedCode, setCopiedCode] = useState(null);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
//   const [selectedModel, setSelectedModel] = useState("openai/gpt-5");
//   const [htmlPreview, setHtmlPreview] = useState({
//     isOpen: false,
//     content: "",
//     title: "HTML Preview",
//   });
//   const previewIframeRef = useRef(null);
//   const fileInputRef = useRef(null);

//   // Handler functions
//   const handleCopy = (text) => {
//     navigator.clipboard
//       .writeText(text)
//       .then(() => {
//         // Optional: Show success feedback
//         console.log("Text copied to clipboard");
//         // You can add a toast notification here
//       })
//       .catch((err) => {
//         console.error("Failed to copy text: ", err);
//       });
//   };

//   const handleRegenerate = (messageId) => {
//     // Logic to regenerate the AI response
//     console.log("Regenerating message:", messageId);

//     // This might involve:
//     // 1. Removing the current message
//     // 2. Resending the previous user message
//     // 3. Triggering a new AI response
//   };

// const handleLike = (messageId) => {
//   setMessages((prevMessages) =>
//     prevMessages.map((msg) =>
//       msg.id === messageId
//         ? {
//             ...msg,
//             liked: !msg.liked, // Toggle like
//             disliked: false, // Remove dislike if liked
//           }
//         : msg
//     )
//   );
// };

// // Dislike handler - only UI state
// const handleDislike = (messageId) => {
//   setMessages((prevMessages) =>
//     prevMessages.map((msg) =>
//       msg.id === messageId
//         ? {
//             ...msg,
//             disliked: !msg.disliked, // Toggle dislike
//             liked: false, // Remove like if disliked
//           }
//         : msg
//     )
//   );
// };

//   const handleShare = (message) => {
//     // Logic to share the message
//     if (navigator.share) {
//       navigator
//         .share({
//           title: "AI Response",
//           text: message.content,
//           url: window.location.href, // or generate a specific share URL
//         })
//         .then(() => console.log("Successfully shared"))
//         .catch((err) => console.error("Error sharing:", err));
//     } else {
//       // Fallback: copy to clipboard
//       handleCopy(message.content);
//     }
//   };

//   const runHtmlCode = (code, language = "html") => {
//     // Create a complete HTML document if the code is just partial
//     let fullHtml = code;

//     if (
//       language === "html" &&
//       !code.trim().toLowerCase().startsWith("<!doctype html>") &&
//       !code.includes("<html>") &&
//       !code.includes("<head>")
//     ) {
//       fullHtml = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>HTML Preview</title>
//   <style>
//     body {
//       font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//       line-height: 1.6;
//       padding: 20px;
//       max-width: 100%;
//       margin: 0 auto;
//       background-color: #f8f9fa;
//     }
//     .container {
//       max-width: 1200px;
//       margin: 0 auto;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     ${code}
//   </div>
// </body>
// </html>`;
//     }

//     setHtmlPreview({
//       isOpen: true,
//       content: fullHtml,
//       title: "HTML Preview",
//     });
//   };

//   // Function to close the preview
//   const closeHtmlPreview = () => {
//     setHtmlPreview({
//       isOpen: false,
//       content: "",
//       title: "HTML Preview",
//     });
//   };

//   const navigate = useNavigate();

//   const { user } = useSelector((state) => state.auth);

//   const messagesEndRef = useRef(null);
//   const messagesContainerRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   // Check if user is at bottom of chat
//   const isAtBottom = () => {
//     if (!messagesContainerRef.current) return true;

//     const container = messagesContainerRef.current;
//     const threshold = 100; // pixels from bottom

//     return (
//       container.scrollTop + container.clientHeight >=
//       container.scrollHeight - threshold
//     );
//   };

//   // Handle scroll events to detect when user scrolls up
//   const handleScroll = () => {
//     const atBottom = isAtBottom();
//     setShouldAutoScroll(atBottom);
//   };

//   //function to select model from dropdown
//   const handleModelSelect = (modelId) => {
//     setSelectedModel(modelId);
//     // Use the model ID as needed
//   };

//   // Auto-resize textarea based on content
//   useEffect(() => {
//     const textarea = textareaRef.current;
//     if (textarea) {
//       textarea.style.height = "auto";
//       const newHeight = Math.min(textarea.scrollHeight, 200);
//       textarea.style.height = `${newHeight}px`;
//     }
//   }, [input]);

//   // Check for mobile view
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobile(mobile);
//       if (!mobile) {
//         setShowSidebar(false);
//       }
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   // Smart auto-scroll - only scroll if user is at bottom or if it's a new user message
//   useEffect(() => {
//     if (
//       shouldAutoScroll ||
//       (messages.length > 0 && messages[messages.length - 1]?.role === "user")
//     ) {
//       messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     }
//   }, [messages, shouldAutoScroll]);

//   // Focus input on load
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   // Handle incoming prompts
//   useEffect(() => {
//     if (prompt && !promptHandled.current) {
//       promptHandled.current = true;
//       handleUserMessage(prompt);
//     }
//   }, [prompt]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//     };
//   }, []);

//   // Fetch AI response with streaming support
//   const fetchAIResponse = async (userPrompt) => {
//     try {
//       setIsTyping(true);
//       setError(null);

//       // Create abort controller for this request
//       abortControllerRef.current = new AbortController();

//       // Add placeholder message for streaming response
//       const messageId = Date.now();
//       setMessages((prev) => [
//         ...prev,
//         {
//           id: messageId,
//           role: "ai",
//           content: "",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           streaming: true,
//         },
//       ]);

//       const response = await fetch(`${apiURL}/api/chatResponse`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           prompt: userPrompt,
//           stream: true,
//           model: selectedModel,
//         }),
//         signal: abortControllerRef.current.signal,
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";
//       let fullContent = "";

//       try {
//         while (true) {
//           const { done, value } = await reader.read();

//           if (done) break;

//           // Decode the chunk and add to buffer
//           buffer += decoder.decode(value, { stream: true });

//           // Process complete lines
//           const lines = buffer.split("\n");
//           buffer = lines.pop() || ""; // Keep incomplete line in buffer

//           for (const line of lines) {
//             const trimmedLine = line.trim();

//             // Skip empty lines and comments
//             if (!trimmedLine || trimmedLine.startsWith(":")) {
//               continue;
//             }

//             // Process data lines
//             if (trimmedLine.startsWith("data: ")) {
//               const dataString = trimmedLine.slice(6);

//               // Check for completion signal
//               if (dataString === "[DONE]") {
//                 setIsTyping(false);
//                 // Mark message as complete
//                 setMessages((prev) =>
//                   prev.map((msg) =>
//                     msg.id === messageId ? { ...msg, streaming: false } : msg
//                   )
//                 );
//                 return;
//               }

//               try {
//                 const data = JSON.parse(dataString);

//                 if (data.content) {
//                   fullContent += data.content;

//                   // Update the streaming message
//                   setMessages((prev) =>
//                     prev.map((msg) =>
//                       msg.id === messageId
//                         ? { ...msg, content: fullContent }
//                         : msg
//                     )
//                   );
//                 }
//               } catch (parseError) {
//                 console.error("Error parsing streaming data:", parseError);
//                 // Continue processing other chunks
//               }
//             }
//           }
//         }
//       } finally {
//         reader.releaseLock();
//       }
//     } catch (error) {
//       console.error("Failed to fetch AI response:", error);

//       if (error.name === "AbortError") {
//         console.log("Request was aborted");
//         return;
//       }

//       const errorMessage = error.message.includes("fetch")
//         ? "Network error. Please check your connection and try again."
//         : "Server is busy. Please try again later.";

//       setError(errorMessage);

//       // Remove the placeholder message and add error message
//       setMessages((prev) => {
//         const filtered = prev.filter((msg) => !msg.streaming);
//         return [
//           ...filtered,
//           {
//             role: "ai",
//             content: errorMessage,
//             timestamp: new Date().toLocaleTimeString([], {
//               hour: "2-digit",
//               minute: "2-digit",
//             }),
//             isError: true,
//           },
//         ];
//       });
//     } finally {
//       setIsTyping(false);
//       abortControllerRef.current = null;
//     }
//   };

//   // Handle user message
//   const handleUserMessage = async (userMessage) => {
//     if (!userMessage.trim()) return;

//     // Cancel any ongoing request
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }

//     // Always scroll to bottom for new user messages
//     setShouldAutoScroll(true);

//     setMessages((prev) => [
//       ...prev,
//       {
//         role: "user",
//         content: userMessage,
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//     ]);

//     await fetchAIResponse(userMessage);
//   };

//   const handleSend = () => {
//     if (!user) {
//       navigate("/login");
//       return;
//     }

//     if (!input.trim() || isTyping) return;

//     const userMessage = input.trim();
//     setInput("");
//     handleUserMessage(userMessage);
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleStop = () => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       setIsTyping(false);

//       // Mark any streaming messages as stopped
//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//                 ...msg,
//                 content: msg.content + "\n\n*Response stopped by user*",
//                 streaming: false,
//               }
//             : msg
//         )
//       );
//     }
//   };

//   const clearChat = () => {
//     // Cancel any ongoing request
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }

//     setMessages([
//       {
//         role: "ai",
//         content: "Hello! How can I assist you today?",
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//     ]);
//     setError(null);
//     setShowSettings(false);
//     setIsTyping(false);
//     setShouldAutoScroll(true);
//   };

//   const copyToClipboard = async (text, id) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedCode(id);
//       setTimeout(() => setCopiedCode(null), 2000);
//     } catch (error) {
//       console.error("Failed to copy:", error);
//     }
//   };

//   const toggleSidebar = () => {
//     setShowSidebar(!showSidebar);
//   };

//   // Scroll to bottom manually
//   const scrollToBottom = () => {
//     setShouldAutoScroll(true);
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const isHtml = language === "html" || language === "htm";

//       if (inline) {
//         return (
//           <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
//             <span className="text-xs font-mono text-gray-400 break-words">
//               {language || "code"}
//             </span>
//             <div className="flex gap-1 self-start sm:self-auto">
//               {/* Run button for HTML code */}
//               {isHtml && (
//                 <button
//                   onClick={() => runHtmlCode(code, language)}
//                   className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full  cursor-pointer  hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
//                   title="Run HTML"
//                   aria-label="Run HTML"
//                 >
//                   Run
//                   <Play size={14} />
//                 </button>
//               )}
//               <button
//                 onClick={() => copyToClipboard(code, code)}
//                 className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
//                 title="Copy code"
//                 aria-label="Copy code"
//               >
//                 {copiedCode === code ? (
//                   <Check size={16} className="text-green-400" />
//                 ) : (
//                   <Copy size={16} />
//                 )}
//               </button>
//             </div>
//           </div>

//           <div className="overflow-x-auto ">
//             <SyntaxHighlighter
//               language={language}
//               style={vscDarkPlus}
//               customStyle={{
//                 margin: 0,
//                 padding: "1rem",
//                 borderRadius: 0,
//                 background: "#000000",
//                 fontSize: "0.8rem",
//                 minWidth: "100%",
//               }}
//               wrapLongLines={true}
//             >
//               {code}
//             </SyntaxHighlighter>
//           </div>
//         </div>
//       );
//     },
//   };

//   return (
//     <>
//       <AppSideBar />
//       <Helmet>
//         <title>Chat Assistant - Devplex</title>
//       </Helmet>
//       {/* HTML Preview Modal */}
//       {htmlPreview.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-md">
//           <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full h-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden transform transition-all duration-300 scale-95 animate-in fade-in-90 zoom-in-90">
//             {/* Header with tabs and controls */}
//             <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
//               <div className="flex items-center space-x-2">
//                 <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
//                   {["Preview", "Code", "Output"].map((tab) => (
//                     <button
//                       key={tab}
//                       className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
//                         (htmlPreview.activeTab || "Preview") === tab
//                           ? "bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 shadow-sm"
//                           : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                       }`}
//                       onClick={() =>
//                         setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
//                       }
//                     >
//                       {tab}
//                     </button>
//                   ))}
//                 </div>
//               </div>

//               <div className="flex items-center space-x-2">
//                 {/* Responsive controls */}
//                 <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
//                   {["Mobile", "Tablet", "Desktop"].map((size) => (
//                     <button
//                       key={size}
//                       className={`px-2 py-1 text-xs rounded-md transition-colors ${
//                         htmlPreview.viewportSize === size
//                           ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
//                           : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                       }`}
//                       onClick={() =>
//                         setHtmlPreview((prev) => ({
//                           ...prev,
//                           viewportSize: size,
//                         }))
//                       }
//                     >
//                       {size}
//                     </button>
//                   ))}
//                 </div>

//                 <button
//                   onClick={() => {
//                     const blob = new Blob([htmlPreview.content], {
//                       type: "text/html",
//                     });
//                     const url = URL.createObjectURL(blob);
//                     const a = document.createElement("a");
//                     a.href = url;
//                     a.download = "preview.html";
//                     document.body.appendChild(a);
//                     a.click();
//                     document.body.removeChild(a);
//                     URL.revokeObjectURL(url);
//                   }}
//                   className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                   title="Download HTML"
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-5 w-5"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
//                     />
//                   </svg>
//                 </button>

//                 <button
//                   onClick={closeHtmlPreview}
//                   className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                   aria-label="Close preview"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>
//             </div>

//             {/* Content area */}
//             <div className="flex-1 overflow-hidden relative">
//               {htmlPreview.activeTab === "Preview" && (
//                 <div className="h-full flex items-center justify-center p-4 bg-gray-100 dark:bg-zinc-800">
//                   <div
//                     className={`bg-white shadow-lg rounded-lg overflow-hidden transition-all duration-300
//               ${
//                 htmlPreview.viewportSize === "Mobile"
//                   ? "w-full max-w-md h-[80vh]"
//                   : htmlPreview.viewportSize === "Tablet"
//                   ? "w-full max-w-2xl h-[80vh]"
//                   : "w-full h-full"
//               }`}
//                   >
//                     <iframe
//                       ref={previewIframeRef}
//                       srcDoc={htmlPreview.content}
//                       title="HTML Preview"
//                       className="w-full h-full border-0"
//                       sandbox="allow-same-origin allow-scripts"
//                     />
//                   </div>
//                 </div>
//               )}

//               {htmlPreview.activeTab === "Code" && (
//                 <div className="h-full bg-zinc-900 p-4 overflow-auto">
//                   <SyntaxHighlighter
//                     language="html"
//                     style={vscDarkPlus}
//                     customStyle={{
//                       background: "transparent",
//                       padding: 0,
//                       fontSize: "0.9rem",
//                     }}
//                     wrapLongLines={false}
//                   >
//                     {htmlPreview.content}
//                   </SyntaxHighlighter>
//                 </div>
//               )}

//               {htmlPreview.activeTab === "Output" && (
//                 <div className="h-full bg-zinc-900 p-4 text-zinc-100 font-mono text-sm overflow-auto">
//                   <div className="text-green-400">
//                     // Console output will appear here
//                   </div>
//                   <div className="text-zinc-500 mt-2">
//                     // Note: For security reasons, browser restricts console
//                     access to iframes
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Footer with status and actions */}
//             <div className="p-3 bg-gray-100 dark:bg-zinc-800 border-t border-gray-200 dark:border-zinc-700 text-sm text-gray-600 dark:text-zinc-400 flex justify-between items-center">
//               <div className="flex items-center space-x-4">
//                 <div className="flex items-center space-x-1">
//                   <div className="h-2 w-2 rounded-full bg-green-500"></div>
//                   <span>Running</span>
//                 </div>
//                 <div className="hidden sm:block">
//                   {htmlPreview.viewportSize} view • {htmlPreview.content.length}{" "}
//                   characters
//                 </div>
//               </div>

//               <div className="flex items-center space-x-2">
//                 <button
//                   onClick={() => {
//                     if (previewIframeRef.current) {
//                       previewIframeRef.current.contentWindow.location.reload();
//                     }
//                   }}
//                   className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-gray-700 dark:text-zinc-300 rounded-lg transition-colors flex items-center gap-2 text-xs"
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-4 w-4"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//                     />
//                   </svg>
//                   Reload
//                 </button>

//                 <button
//                   onClick={closeHtmlPreview}
//                   className="px-3 py-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg transition-colors flex items-center gap-2 text-xs"
//                 >
//                   <Square size={14} />
//                   Close Preview
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//       <div className="fixed  w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//         <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
//           {/* Settings panel */}
//           {showSettings && (
//             <div className="p-3 md:p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 border-b border-gray-200 dark:border-gray-800 shadow-sm">
//               <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
//                 <button
//                   onClick={clearChat}
//                   className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 transition-all duration-200 text-red-700 dark:text-red-300 hover:text-red-800 dark:hover:text-white border border-red-200 dark:border-red-800/50 hover:shadow-sm"
//                 >
//                   <Trash2 size={18} /> Clear Chat
//                 </button>
//                 <div className="text-xs text-gray-500 dark:text-gray-400 text-center md:text-right bg-white dark:bg-gray-800/50 py-1.5 px-3 rounded-lg">
//                   Model: Deepseek Chat V3.1 • Temperature: 0.7 • Streaming: On
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Messages area with scroll event handling */}
//           <main
//             ref={messagesContainerRef}
//             onScroll={handleScroll}
//             className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black "
//           >
//             {error && (
//               <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 mb-4 flex items-center backdrop-blur-sm">
//                 <AlertCircle size={18} className="flex-shrink-0 mr-2" />
//                 <div className="flex-1 text-sm md:text-base">{error}</div>
//                 <button
//                   onClick={() => setError(null)}
//                   className="text-red-500 dark:text-red-400 hover:text-red-800 dark:hover:text-white p-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800/50"
//                 >
//                   <X size={16} />
//                 </button>
//               </div>
//             )}

//             {messages.length === 0 && (
//               <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
//                 <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
//                   <Logo width={32} height={22} />
//                 </div>
//                 <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
//                   How can I help you today?
//                 </h2>
//                 <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
//                   Ask me anything about coding, debugging, or tech concepts.
//                 </p>
//                 <div className="flex flex-wrap justify-center gap-2 max-w-md">
//                   {[
//                     "Explain React hooks",
//                     "How to fix this error?",
//                     "Python best practices",
//                     "CSS layout tips",
//                   ].map((suggestion, i) => (
//                     <button
//                       key={i}
//                       onClick={() => setInput(suggestion)}
//                       className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
//                       disabled={isTyping}
//                     >
//                       {suggestion}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {messages.map((msg, idx) => (
//               <div
//                 key={msg.id || idx}
//                 className={`flex ${
//                   msg.role === "user" ? "justify-end" : "justify-start"
//                 }`}
//               >
//                 <div
//                   className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
//                     msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                   } items-start gap-3 md:gap-4`}
//                 >
//                   <div
//                     className={`flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 ${
//                       msg.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-900/30"
//                         : "bg-gray-100 dark:bg-gray-800"
//                     }`}
//                   >
//                     {msg.role === "user" ? (
//                       user?.name ? (
//                         <CustomAvatar user={user?.name} />
//                       ) : (
//                         <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                           <CustomAvatar user="user" />
//                         </div>
//                       )
//                     ) : (
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     )}
//                   </div>

//                   {/* Message content and actions container */}
//                   <div
//                     className={`flex flex-col ${
//                       msg.role === "user" ? "items-end" : "items-start"
//                     }`}
//                   >
//                     {/* Message bubble */}
//                     <div
//                       className={`px-4 py-3 max-w-4xl md:px-8 md:py-3 rounded-lg ${
//                         msg.role === "user"
//                           ? "bg-white dark:bg-zinc-900 shadow-sm"
//                           : msg.isError
//                           ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
//                           : "bg-transparent"
//                       } backdrop-blur-sm`}
//                     >
//                       {msg.role === "ai" ? (
//                         <div
//                           className={`prose prose-invert max-w-none text-sm md:text-base ${
//                             msg.isError
//                               ? "text-red-700 dark:text-red-300"
//                               : "text-gray-800 dark:text-gray-200"
//                           }`}
//                         >
//                           <ReactMarkdown
//                             remarkPlugins={[remarkGfm]}
//                             components={components}
//                           >
//                             {msg.content || ""}
//                           </ReactMarkdown>
//                         </div>
//                       ) : (
//                         <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                           {msg.content}
//                         </div>
//                       )}
//                     </div>

//                     {/* Action buttons - positioned below the message bubble */}
//                     <div
//                       className={`flex gap-3 mt-2 ${
//                         msg.role === "user" ? "justify-end" : "justify-start"
//                       }`}
//                     >
//                       {/* User message specific actions */}
//                       {msg.role === "user" && (
//                         <>
//                           {/* Copy Button - for both user and AI messages */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700 "
//                             />
//                           </div>
//                           {/* Edit Button */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             title="Edit message"
//                           >
//                             <Edit3
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}

//                       {/* AI message specific actions */}
//                       {!isTyping && msg.role === "ai" && (
//                         <>
//                           {/* Copy Button - for both user and AI messages */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           {/* Regenerate Button */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleRegenerate(msg.id)}
//                             title="Regenerate response"
//                           >
//                             <RotateCw
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>

//                           {/* Thumbs Up Button */}
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleLike(msg.id)}
//                             title="Like response"
//                           >
//                             <ThumbsUp
//                               size={16}
//                               className={
//                                 msg.liked
//                                   ? "text-gray-300  fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>

//                           {/* Thumbs Down Button */}
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleDislike(msg.id)}
//                             title="Dislike response"
//                           >
//                             <ThumbsDown
//                               size={16}
//                               className={
//                                 msg.disliked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>

//                           {/* Share Button */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleShare(msg)}
//                             title="Share message"
//                           >
//                             <Share2
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700 "
//                             />
//                           </div>
//                         </>
//                       )}
//                     </div>

//                     {/* Show loading animation only for the last AI message that's still streaming */}
//                     {isTyping &&
//                       idx === messages.length - 1 &&
//                       msg.role === "ai" &&
//                       msg.streaming && (
//                         <div className="mt-2">
//                           <div className="flex space-x-2">
//                             <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                             <div
//                               className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.2s" }}
//                             ></div>
//                             <div
//                               className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.4s" }}
//                             ></div>
//                           </div>
//                         </div>
//                       )}
//                   </div>
//                 </div>
//               </div>
//             ))}

//             {/* Show loading animation only when AI is thinking but hasn't started streaming yet */}
//             {isTyping &&
//               messages.length > 0 &&
//               messages[messages.length - 1].role === "user" && (
//                 <div className="flex justify-start">
//                   <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
//                     <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     </div>
//                     <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
//                       <div className="flex space-x-2">
//                         <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.2s" }}
//                         ></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.4s" }}
//                         ></div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             {!shouldAutoScroll && messages.length > 0 && (
//               <div className="absolute bottom-20 md:bottom-34 left-[50%]">
//                 <button
//                   onClick={scrollToBottom}
//                   className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
//                   title="Scroll to bottom"
//                 >
//                   <ArrowDown size={20} />
//                 </button>
//               </div>
//             )}

//             <div ref={messagesEndRef} />
//           </main>

//           {/* Scroll to bottom button - only show when not auto-scrolling and there are messages */}

//           {/* Input area */}
//           <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl ">
//             {/* Input Section */}
//             <div className="flex gap-2 items-center">
//               <textarea
//                 ref={(el) => {
//                   inputRef.current = el;
//                   textareaRef.current = el;
//                 }}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 rows={1}
//                 className="w-full relative p-2 md:p-0  resize-none
//        focus:outline-none
//        text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500
//        dark:placeholder-gray-400  transition-all"
//                 placeholder={
//                   isTyping ? "AI is responding..." : "Ask anything..."
//                 }
//                 style={{
//                   minHeight: isMobile ? "48px" : "56px",
//                   maxHeight: "200px",
//                 }}
//                 disabled={isTyping}
//               />
//             </div>
//             <div className="flex mt-2 items-center justify-between  gap-3">
//               <div className="flex items-center gap-2">
//                 {/* Action Buttons */}
//                 <motion.label
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   className="p-3 text-sm cursor-pointer shadow-lg rounded-full  flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all "
//                 >
//                   <Paperclip
//                     size={18}
//                     className="text-gray-600 -rotate-45 dark:text-zinc-300"
//                   />

//                   <input type="file" className="hidden" ref={fileInputRef} />
//                 </motion.label>

//                 <ModelSelectorDropdown
//                   agent="chat"
//                   onModelSelect={handleModelSelect}
//                 />
//               </div>

//               <div className="flex items-center gap-3 md:gap-4">
//                 <div className="flex items-center">
//                   {isTyping ? (
//                     <button
//                       onClick={handleStop}
//                       className="flex items-center shadow-lg gap-2 px-3 py-3  bg-red-100 hover:bg-red-200
//            dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300
//            rounded-full transition-colors text-sm"
//                     >
//                       <CircleStop size={18} />
//                     </button>
//                   ) : (
//                     <button
//                       onClick={handleSend}
//                       disabled={!input.trim()}
//                       className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
//                         input.trim()
//                           ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer  text-white"
//                           : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                       }`}
//                     >
//                       <ArrowUpFromDot
//                         className="rotate-90"
//                         size={isMobile ? 16 : 20}
//                       />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// import { useState, useRef, useEffect } from "react";
// import {
//   SendHorizontal,
//   Trash2,
//   Copy,
//   Check,
//   User,
//   X,
//   AlertCircle,
//   CircleStop,
//   ArrowDown,
//   Square,
//   Play,
//   Paperclip,
//   ArrowUpFromDot,
//   ThumbsUp,
//   ThumbsDown,
//   Share2,
//   RotateCw,
//   Edit3,
// } from "lucide-react";
// import { useLocation, useNavigate } from "react-router-dom";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
// import Layout from "../layout/layout";
// import Logo from "../components/globalComponents/Logo";
// import { userData } from "../context/UserDetailContext";
// import { useSelector } from "react-redux";
// import { Helmet } from "react-helmet";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";
// import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
// import { motion } from "framer-motion";
// import UpgradePopup from "../components/modals/UpgradePopup";

// export default function ChatAssistant() {
//   const location = useLocation();
//   const { prompt } = location.state || {};
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const navigate = useNavigate();
//   const { user } = useSelector((state) => state.auth);

//   // State management
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [showSettings, setShowSettings] = useState(false);
//   const [error, setError] = useState(null);
//   const [copiedCode, setCopiedCode] = useState(null);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
//   const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

//   const [selectedModel, setSelectedModel] = useState("openai/gpt-5");
//   const [htmlPreview, setHtmlPreview] = useState({
//     isOpen: false,
//     content: "",
//     title: "HTML Preview",
//     activeTab: "Preview", // Default to Preview tab
//     viewportSize: "Desktop",
//   });

//   // Refs
//   const previewIframeRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const messagesEndRef = useRef(null);
//   const messagesContainerRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   // Check if user is at bottom of chat
//   const isAtBottom = () => {
//     if (!messagesContainerRef.current) return true;
//     const container = messagesContainerRef.current;
//     const threshold = 100;
//     return (
//       container.scrollTop + container.clientHeight >=
//       container.scrollHeight - threshold
//     );
//   };

//   // Handle scroll events
//   const handleScroll = () => {
//     setShouldAutoScroll(isAtBottom());
//   };

//   // Model selection handler
//   const handleModelSelect = (modelId) => {
//     setSelectedModel(modelId);
//   };

//   // Auto-resize textarea
//   useEffect(() => {
//     const textarea = textareaRef.current;
//     if (textarea) {
//       textarea.style.height = "auto";
//       const newHeight = Math.min(textarea.scrollHeight, 200);
//       textarea.style.height = `${newHeight}px`;
//     }
//   }, [input]);

//   // Responsive layout
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobile(mobile);
//       if (!mobile) setShowSidebar(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   // Auto-scroll logic
//   useEffect(() => {
//     if (
//       shouldAutoScroll ||
//       (messages.length > 0 && messages[messages.length - 1]?.role === "user")
//     ) {
//       messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     }
//   }, [messages, shouldAutoScroll]);

//   // Focus input on load
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   // Handle incoming prompts
//   useEffect(() => {
//     if (prompt && !promptHandled.current) {
//       promptHandled.current = true;
//       handleUserMessage(prompt);
//     }
//   }, [prompt]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       abortControllerRef.current?.abort();
//     };
//   }, []);

//   // Message action handlers
//   const handleCopy = (text) => {
//     navigator.clipboard.writeText(text).catch(console.error);
//   };

//   const handleRegenerate = (messageId) => {
//     console.log("Regenerating message:", messageId);
//   };

//   const handleLike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, liked: !msg.liked, disliked: false }
//           : msg
//       )
//     );
//   };

//   const handleDislike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, disliked: !msg.disliked, liked: false }
//           : msg
//       )
//     );
//   };

//   const handleShare = (message) => {
//     if (navigator.share) {
//       navigator
//         .share({
//           title: "AI Response",
//           text: message.content,
//           url: window.location.href,
//         })
//         .catch(console.error);
//     } else {
//       handleCopy(message.content);
//     }
//   };

//   // HTML Preview functions
//   const runHtmlCode = (code, language = "html") => {
//     let fullHtml = code;

//     if (
//       language === "html" &&
//       !code.trim().toLowerCase().startsWith("<!doctype html>") &&
//       !code.includes("<html>") &&
//       !code.includes("<head>")
//     ) {
//       fullHtml = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>HTML Preview</title>
//   <style>
//     body {
//       font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//       line-height: 1.6;
//       padding: 20px;
//       max-width: 100%;
//       margin: 0 auto;
//       background-color: #f8f9fa;
//     }
//     .container {
//       max-width: 1200px;
//       margin: 0 auto;
//     }
//     a, button {
//       pointer-events: auto !important;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     ${code}
//   </div>
// </body>
// </html>`;
//     }

//     setHtmlPreview({
//       isOpen: true,
//       content: fullHtml,
//       title: "HTML Preview",
//       activeTab: "Preview", // Ensure Preview tab is selected
//       viewportSize: "Desktop",
//     });
//   };

//   const closeHtmlPreview = () => {
//     setHtmlPreview((prev) => ({ ...prev, isOpen: false }));
//   };

//   const downloadHtml = () => {
//     const blob = new Blob([htmlPreview.content], { type: "text/html" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "preview.html";
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   const reloadPreview = () => {
//     if (previewIframeRef.current) {
//       previewIframeRef.current.contentWindow.location.reload();
//     }
//   };

//   // Chat functions
//   const fetchAIResponse = async (userPrompt) => {
//     try {
//       setIsTyping(true);
//       setError(null);
//       abortControllerRef.current = new AbortController();

//       const messageId = Date.now();
//       setMessages((prev) => [
//         ...prev,
//         {
//           id: messageId,
//           role: "ai",
//           content: "",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           streaming: true,
//         },
//       ]);

//       const token = localStorage.getItem("token");
//       const response = await fetch(`${apiURL}/api/chatResponse`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",

//          },
//         body: JSON.stringify({
//           prompt: userPrompt,
//           stream: true,
//           model: selectedModel,
//           userId: user ? user._id : null,
//         }),
//         signal: abortControllerRef.current.signal,
//       });

//       if (!response.ok)
//         throw new Error(`HTTP error! status: ${response.status}`);

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";
//       let fullContent = "";

//       try {
//         while (true) {
//           const { done, value } = await reader.read();
//           if (done) break;

//           buffer += decoder.decode(value, { stream: true });
//           const lines = buffer.split("\n");
//           buffer = lines.pop() || "";

//           for (const line of lines) {
//             const trimmedLine = line.trim();
//             if (!trimmedLine || trimmedLine.startsWith(":")) continue;

//             if (trimmedLine.startsWith("data: ")) {
//               const dataString = trimmedLine.slice(6);
//               if (dataString === "[DONE]") {
//                 setIsTyping(false);
//                 setMessages((prev) =>
//                   prev.map((msg) =>
//                     msg.id === messageId ? { ...msg, streaming: false } : msg
//                   )
//                 );
//                 return;
//               }

//               try {
//                 const data = JSON.parse(dataString);
//                 if (data.content) {
//                   fullContent += data.content;
//                   setMessages((prev) =>
//                     prev.map((msg) =>
//                       msg.id === messageId
//                         ? { ...msg, content: fullContent }
//                         : msg
//                     )
//                   );
//                 }
//               } catch (parseError) {
//                 console.error("Error parsing streaming data:", parseError);
//               }
//             }
//           }
//         }
//       } finally {
//         reader.releaseLock();
//       }
//     } catch (error) {
//       console.error("Failed to fetch AI response:", error);
//       if (error.name === "AbortError") return;

//       const errorMessage = error.message.includes("fetch")
//         ? "Network error. Please check your connection and try again."
//         : "Server is busy. Please try again later.";

//       setError(errorMessage);
//       setMessages((prev) => {
//         const filtered = prev.filter((msg) => !msg.streaming);
//         return [
//           ...filtered,
//           {
//             role: "ai",
//             content: errorMessage,
//             timestamp: new Date().toLocaleTimeString([], {
//               hour: "2-digit",
//               minute: "2-digit",
//             }),
//             isError: true,
//           },
//         ];
//       });
//     } finally {
//       setIsTyping(false);
//       abortControllerRef.current = null;
//     }
//   };

//   const handleUserMessage = async (userMessage) => {
//     if (!userMessage.trim()) return;

//     abortControllerRef.current?.abort();
//     setShouldAutoScroll(true);

//     setMessages((prev) => [
//       ...prev,
//       {
//         role: "user",
//         content: userMessage,
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//     ]);

//     await fetchAIResponse(userMessage);
//   };

//   const handleSend = () => {
//     if (!user) {
//       navigate("/login");
//       return;
//     }

//     if (!input.trim() || isTyping) return;

//     const userMessage = input.trim();
//     setInput("");
//     handleUserMessage(userMessage);
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleStop = () => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       setIsTyping(false);
//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//                 ...msg,
//                 content: msg.content + "\n\n*Response stopped by user*",
//                 streaming: false,
//               }
//             : msg
//         )
//       );
//     }
//   };

//   const clearChat = () => {
//     abortControllerRef.current?.abort();
//     setMessages([
//       {
//         role: "ai",
//         content: "Hello! How can I assist you today?",
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//     ]);
//     setError(null);
//     setShowSettings(false);
//     setIsTyping(false);
//     setShouldAutoScroll(true);
//   };

//   const copyToClipboard = async (text, id) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedCode(id);
//       setTimeout(() => setCopiedCode(null), 2000);
//     } catch (error) {
//       console.error("Failed to copy:", error);
//     }
//   };

//   const toggleSidebar = () => {
//     setShowSidebar(!showSidebar);
//   };

//   const scrollToBottom = () => {
//     setShouldAutoScroll(true);
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   // Markdown components
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const isHtml = language === "html" || language === "htm";

//       if (inline) {
//         return (
//           <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
//             <span className="text-xs font-mono text-gray-400 break-words">
//               {language || "code"}
//             </span>
//             <div className="flex gap-1 self-start sm:self-auto">
//               {isHtml && (
//                 <button
//                   onClick={() => runHtmlCode(code, language)}
//                   className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full cursor-pointer hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
//                   title="Run HTML"
//                 >
//                   Run
//                   <Play size={14} />
//                 </button>
//               )}
//               <button
//                 onClick={() => copyToClipboard(code, code)}
//                 className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
//                 title="Copy code"
//               >
//                 {copiedCode === code ? (
//                   <Check size={16} className="text-green-400" />
//                 ) : (
//                   <Copy size={16} />
//                 )}
//               </button>
//             </div>
//           </div>

//           <div className="overflow-x-auto">
//             <SyntaxHighlighter
//               language={language}
//               style={vscDarkPlus}
//               customStyle={{
//                 margin: 0,
//                 padding: "1rem",
//                 borderRadius: 0,
//                 background: "#000000",
//                 fontSize: "0.8rem",
//                 minWidth: "100%",
//               }}
//               wrapLongLines={true}
//             >
//               {code}
//             </SyntaxHighlighter>
//           </div>
//         </div>
//       );
//     },
//   };

//   return (
//     <>
//       <AppSideBar />
//       <Helmet>
//         <title>Chat Assistant - Devplex</title>
//       </Helmet>

//       {upgradeModalOpen && (
//         <UpgradePopup
//           isOpen={upgradeModalOpen}
//           onClose={() => setUpgradeModalOpen(false)}
//           button="model"
//         />
//       )}

//       {/* HTML Preview Modal - Full Screen */}
//       {htmlPreview.isOpen && (
//         <div className="fixed inset-0 z-50 flex flex-col bg-black">
//           {/* Header */}
//           <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
//             <div className="flex items-center space-x-4">
//               <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
//                 {["Preview", "Code"].map((tab) => (
//                   <button
//                     key={tab}
//                     className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
//                       htmlPreview.activeTab === tab
//                         ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 shadow-sm"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
//                     }
//                   >
//                     {tab}
//                   </button>
//                 ))}
//               </div>

//               {/* Viewport Size Controls */}
//               <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
//                 {["Mobile", "Tablet", "Desktop"].map((size) => (
//                   <button
//                     key={size}
//                     className={`px-3 py-1 text-xs rounded-md transition-colors ${
//                       htmlPreview.viewportSize === size
//                         ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({
//                         ...prev,
//                         viewportSize: size,
//                       }))
//                     }
//                   >
//                     {size}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={downloadHtml}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Download HTML"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={reloadPreview}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Reload Preview"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={closeHtmlPreview}
//                 className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 aria-label="Close preview"
//               >
//                 <X size={20} />
//               </button>
//             </div>
//           </div>

//           {/* Content Area - Full Screen */}
//           <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-zinc-800">
//             {htmlPreview.activeTab === "Preview" && (
//               <div className="h-full flex items-center justify-center p-4">
//                 <div
//                   className={`bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300 ${
//                     htmlPreview.viewportSize === "Mobile"
//                       ? "w-full max-w-md h-[80vh]"
//                       : htmlPreview.viewportSize === "Tablet"
//                       ? "w-full max-w-2xl h-[80vh]"
//                       : "w-full h-full"
//                   }`}
//                 >
//                   <iframe
//                     ref={previewIframeRef}
//                     srcDoc={htmlPreview.content}
//                     title="HTML Preview"
//                     className="w-full h-full border-0"
//                     sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
//                     // Added allow-popups to handle links and buttons
//                   />
//                 </div>
//               </div>
//             )}

//             {htmlPreview.activeTab === "Code" && (
//               <div className="h-full bg-zinc-900 p-6 overflow-auto">
//                 <SyntaxHighlighter
//                   language="html"
//                   style={vscDarkPlus}
//                   customStyle={{
//                     background: "transparent",
//                     padding: 0,
//                     fontSize: "0.9rem",
//                   }}
//                   wrapLongLines={false}
//                 >
//                   {htmlPreview.content}
//                 </SyntaxHighlighter>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Main Chat Interface */}
//       <div className="fixed w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//         <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
//           {/* Settings Panel */}
//           {showSettings && (
//             <div className="p-3 md:p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 border-b border-gray-200 dark:border-gray-800 shadow-sm">
//               <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
//                 <button
//                   onClick={clearChat}
//                   className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 transition-all duration-200 text-red-700 dark:text-red-300 hover:text-red-800 dark:hover:text-white border border-red-200 dark:border-red-800/50 hover:shadow-sm"
//                 >
//                   <Trash2 size={18} /> Clear Chat
//                 </button>
//                 <div className="text-xs text-gray-500 dark:text-gray-400 text-center md:text-right bg-white dark:bg-gray-800/50 py-1.5 px-3 rounded-lg">
//                   Model: Deepseek Chat V3.1 • Temperature: 0.7 • Streaming: On
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Messages Area */}
//           <main
//             ref={messagesContainerRef}
//             onScroll={handleScroll}
//             className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black"
//           >
//             {error && (
//               <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 mb-4 flex items-center backdrop-blur-sm">
//                 <AlertCircle size={18} className="flex-shrink-0 mr-2" />
//                 <div className="flex-1 text-sm md:text-base">{error}</div>
//                 <button
//                   onClick={() => setError(null)}
//                   className="text-red-500 dark:text-red-400 hover:text-red-800 dark:hover:text-white p-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800/50"
//                 >
//                   <X size={16} />
//                 </button>
//               </div>
//             )}

//             {messages.length === 0 && (
//               <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
//                 <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
//                   <Logo width={32} height={22} />
//                 </div>
//                 <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
//                   How can I help you today?
//                 </h2>
//                 <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
//                   Ask me anything about coding, debugging, or tech concepts.
//                 </p>
//                 <div className="flex flex-wrap justify-center gap-2 max-w-md">
//                   {[
//                     "Explain React hooks",
//                     "How to fix this error?",
//                     "Python best practices",
//                     "CSS layout tips",
//                   ].map((suggestion, i) => (
//                     <button
//                       key={i}
//                       onClick={() => setInput(suggestion)}
//                       className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
//                       disabled={isTyping}
//                     >
//                       {suggestion}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {messages.map((msg, idx) => (
//               <div
//                 key={msg.id || idx}
//                 className={`flex ${
//                   msg.role === "user" ? "justify-end" : "justify-start"
//                 }`}
//               >
//                 <div
//                   className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
//                     msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                   } items-start gap-3 md:gap-4`}
//                 >
//                   <div
//                     className={`flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 ${
//                       msg.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-900/30"
//                         : "bg-gray-100 dark:bg-gray-800"
//                     }`}
//                   >
//                     {msg.role === "user" ? (
//                       user?.name ? (
//                         <CustomAvatar user={user?.name} />
//                       ) : (
//                         <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                           <CustomAvatar user="user" />
//                         </div>
//                       )
//                     ) : (
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     )}
//                   </div>

//                   <div
//                     className={`flex flex-col ${
//                       msg.role === "user" ? "items-end" : "items-start"
//                     }`}
//                   >
//                     <div
//                       className={`px-4 py-3 max-w-4xl md:px-8 md:py-3 rounded-lg ${
//                         msg.role === "user"
//                           ? "bg-white dark:bg-zinc-900 shadow-sm"
//                           : msg.isError
//                           ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
//                           : "bg-transparent"
//                       } backdrop-blur-sm`}
//                     >
//                       {msg.role === "ai" ? (
//                         <div
//                           className={`prose prose-invert max-w-none text-sm md:text-base ${
//                             msg.isError
//                               ? "text-red-700 dark:text-red-300"
//                               : "text-gray-800 dark:text-gray-200"
//                           }`}
//                         >
//                           <ReactMarkdown
//                             remarkPlugins={[remarkGfm]}
//                             components={components}
//                           >
//                             {msg.content || ""}
//                           </ReactMarkdown>
//                         </div>
//                       ) : (
//                         <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                           {msg.content}
//                         </div>
//                       )}
//                     </div>

//                     <div
//                       className={`flex gap-3 mt-2 ${
//                         msg.role === "user" ? "justify-end" : "justify-start"
//                       }`}
//                     >
//                       {/* User message actions */}
//                       {msg.role === "user" && (
//                         <>
//                           {/* Copy Button for all messages */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             title="Edit message"
//                           >
//                             <Edit3
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}

//                       {/* AI message actions */}
//                       {!isTyping && msg.role === "ai" && (
//                         <>
//                           {/* Copy Button for all messages */}
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleRegenerate(msg.id)}
//                             title="Regenerate response"
//                           >
//                             <RotateCw
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleLike(msg.id)}
//                             title="Like response"
//                           >
//                             <ThumbsUp
//                               size={16}
//                               className={
//                                 msg.liked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleDislike(msg.id)}
//                             title="Dislike response"
//                           >
//                             <ThumbsDown
//                               size={16}
//                               className={
//                                 msg.disliked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleShare(msg)}
//                             title="Share message"
//                           >
//                             <Share2
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}
//                     </div>

//                     {isTyping &&
//                       idx === messages.length - 1 &&
//                       msg.role === "ai" &&
//                       msg.streaming && (
//                         <div className="mt-2">
//                           <div className="flex space-x-2">
//                             <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                             <div
//                               className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.2s" }}
//                             ></div>
//                             <div
//                               className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.4s" }}
//                             ></div>
//                           </div>
//                         </div>
//                       )}
//                   </div>
//                 </div>
//               </div>
//             ))}

//             {isTyping &&
//               messages.length > 0 &&
//               messages[messages.length - 1].role === "user" && (
//                 <div className="flex justify-start">
//                   <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
//                     <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     </div>
//                     <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
//                       <div className="flex space-x-2">
//                         <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.2s" }}
//                         ></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.4s" }}
//                         ></div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}

//             {!shouldAutoScroll && messages.length > 0 && (
//               <div className="absolute bottom-20 md:bottom-34 left-[50%]">
//                 <button
//                   onClick={scrollToBottom}
//                   className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
//                   title="Scroll to bottom"
//                 >
//                   <ArrowDown size={20} />
//                 </button>
//               </div>
//             )}

//             <div ref={messagesEndRef} />
//           </main>

//           {/* Input Area */}
//           <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl">
//             <div className="flex gap-2 items-center">
//               <textarea
//                 ref={(el) => {
//                   inputRef.current = el;
//                   textareaRef.current = el;
//                 }}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 rows={1}
//                 className="w-full relative p-2 md:p-0 resize-none focus:outline-none text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all"
//                 placeholder={
//                   isTyping ? "AI is responding..." : "Ask anything..."
//                 }
//                 style={{
//                   minHeight: isMobile ? "48px" : "56px",
//                   maxHeight: "200px",
//                 }}
//                 disabled={isTyping}
//               />
//             </div>
//             <div className="flex mt-2 items-center justify-between gap-3">
//               <div className="flex items-center gap-2">
//                 <motion.label
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
//                 >
//                   <Paperclip
//                     size={18}
//                     className="text-gray-600 -rotate-45 dark:text-zinc-300"
//                   />
//                   <input type="file" className="hidden" ref={fileInputRef} />
//                 </motion.label>
//                 <ModelSelectorDropdown
//                   agent="chat"
//                   onModelSelect={handleModelSelect}
//                   onUpgradeRequest={() => setUpgradeModalOpen(true)}
//                 />
//               </div>

//               <div className="flex items-center gap-3 md:gap-4">
//                 <div className="flex items-center">
//                   {isTyping ? (
//                     <button
//                       onClick={handleStop}
//                       className="flex items-center shadow-lg gap-2 px-3 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-full transition-colors text-sm"
//                     >
//                       <CircleStop size={18} />
//                     </button>
//                   ) : (
//                     <button
//                       onClick={handleSend}
//                       disabled={!input.trim()}
//                       className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
//                         input.trim()
//                           ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer text-white"
//                           : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                       }`}
//                     >
//                       <ArrowUpFromDot
//                         className="rotate-90"
//                         size={isMobile ? 16 : 20}
//                       />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// import { useState, useRef, useEffect } from "react";
// import {
//   SendHorizontal,
//   Trash2,
//   Copy,
//   Check,
//   User,
//   X,
//   AlertCircle,
//   CircleStop,
//   ArrowDown,
//   Square,
//   Play,
//   Paperclip,
//   ArrowUpFromDot,
//   ThumbsUp,
//   ThumbsDown,
//   Share2,
//   RotateCw,
//   Edit3,
//   Plus,
//   CircleFadingPlus,
// } from "lucide-react";
// import { useLocation, useNavigate, useParams } from "react-router-dom";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
// import Layout from "../layout/layout";
// import Logo from "../components/globalComponents/Logo";
// import { userData } from "../context/UserDetailContext";
// import { useSelector } from "react-redux";
// import { Helmet } from "react-helmet";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";
// import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
// import { motion } from "framer-motion";
// import UpgradePopup from "../components/modals/UpgradePopup";
// import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
// import { DropdownMenu } from "../components/globalComponents/Dropdown";

// export default function ChatAssistant() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { sessionId } = useParams(); // Get sessionId from URL
//   const { prompt } = location.state || {};
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const { user } = useSelector((state) => state.auth);

//   // State management
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [showSettings, setShowSettings] = useState(false);
//   const [error, setError] = useState(null);
//   const [copiedCode, setCopiedCode] = useState(null);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
//   const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
//   const [currentSessionId, setCurrentSessionId] = useState(sessionId || null);

//   const [selectedModel, setSelectedModel] = useState("deepseek/deepseek-r1");
//   const [htmlPreview, setHtmlPreview] = useState({
//     isOpen: false,
//     content: "",
//     title: "HTML Preview",
//     activeTab: "Preview",
//     viewportSize: "Desktop",
//   });

//   // Refs
//   const previewIframeRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const messagesEndRef = useRef(null);
//   const messagesContainerRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   // Load existing session messages
//   useEffect(() => {
//     if (sessionId && user) {
//       loadSessionMessages(sessionId);
//     }
//   }, [sessionId, user]);

//   const loadSessionMessages = async (sid) => {
//     try {
//       const response = await fetch(`${apiURL}/api/chat-sessions/${sid}`, {
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//       });

//       if (response.ok) {
//         const data = await response.json();
//         const formattedMessages = data.messages.map((msg) => ({
//           id: msg._id,
//           role: msg.role === "assistant" ? "ai" : msg.role,
//           content: msg.content,
//           model: msg.model,
//           usage: msg.usage,
//           timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//         }));
//         setMessages(formattedMessages);
//       }
//     } catch (error) {
//       console.error("Failed to load session messages:", error);
//     }
//   };

//   // Check if user is at bottom of chat
//   const isAtBottom = () => {
//     if (!messagesContainerRef.current) return true;
//     const container = messagesContainerRef.current;
//     const threshold = 100;
//     return (
//       container.scrollTop + container.clientHeight >=
//       container.scrollHeight - threshold
//     );
//   };

//   // Handle scroll events
//   const handleScroll = () => {
//     setShouldAutoScroll(isAtBottom());
//   };

//   // Model selection handler
//   const handleModelSelect = (modelId) => {
//     setSelectedModel(modelId);
//   };

//   // Auto-resize textarea
//   useEffect(() => {
//     const textarea = textareaRef.current;
//     if (textarea) {
//       textarea.style.height = "auto";
//       const newHeight = Math.min(textarea.scrollHeight, 200);
//       textarea.style.height = `${newHeight}px`;
//     }
//   }, [input]);

//   // Responsive layout
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobile(mobile);
//       if (!mobile) setShowSidebar(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   // Auto-scroll logic
//   useEffect(() => {
//     if (
//       shouldAutoScroll ||
//       (messages.length > 0 && messages[messages.length - 1]?.role === "user")
//     ) {
//       messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     }
//   }, [messages, shouldAutoScroll]);

//   // Focus input on load
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   // Handle incoming prompts
//   // useEffect(() => {
//   //   if (prompt && !promptHandled.current) {
//   //     promptHandled.current = true;
//   //     handleUserMessage(prompt);
//   //   }
//   // }, [prompt]);
// useEffect(() => {
//   const { state } = location;

//   if (state?.prompt && state?.autoStart && !promptHandled.current) {
//     promptHandled.current = true;

//     // Use setTimeout to ensure component is fully mounted
//     setTimeout(() => {
//       console.log("Auto-starting chat with prompt:", state.prompt);
//       handleUserMessage(state.prompt);
//     }, 100);
//   }
// }, [location.state]);
//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       abortControllerRef.current?.abort();
//     };
//   }, []);

//   // Message action handlers
//   const handleCopy = (text) => {
//     navigator.clipboard.writeText(text).catch(console.error);
//   };

//   const handleRegenerate = (messageId) => {
//     console.log("Regenerating message:", messageId);
//   };

//   const handleLike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, liked: !msg.liked, disliked: false }
//           : msg
//       )
//     );
//   };

//   const handleDislike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, disliked: !msg.disliked, liked: false }
//           : msg
//       )
//     );
//   };

//   const handleShare = (message) => {
//     if (navigator.share) {
//       navigator
//         .share({
//           title: "AI Response",
//           text: message.content,
//           url: window.location.href,
//         })
//         .catch(console.error);
//     } else {
//       handleCopy(message.content);
//     }
//   };

//   // HTML Preview functions
//   const runHtmlCode = (code, language = "html") => {
//     let fullHtml = code;

//     if (
//       language === "html" &&
//       !code.trim().toLowerCase().startsWith("<!doctype html>") &&
//       !code.includes("<html>") &&
//       !code.includes("<head>")
//     ) {
//       fullHtml = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>HTML Preview</title>
//   <style>
//     body {
//       font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//       line-height: 1.6;
//       padding: 20px;
//       max-width: 100%;
//       margin: 0 auto;
//       background-color: #f8f9fa;
//     }
//     .container {
//       max-width: 1200px;
//       margin: 0 auto;
//     }
//     a, button {
//       pointer-events: auto !important;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     ${code}
//   </div>
// </body>
// </html>`;
//     }

//     setHtmlPreview({
//       isOpen: true,
//       content: fullHtml,
//       title: "HTML Preview",
//       activeTab: "Preview",
//       viewportSize: "Desktop",
//     });
//   };

//   const closeHtmlPreview = () => {
//     setHtmlPreview((prev) => ({ ...prev, isOpen: false }));
//   };

//   const downloadHtml = () => {
//     const blob = new Blob([htmlPreview.content], { type: "text/html" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "preview.html";
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   const reloadPreview = () => {
//     if (previewIframeRef.current) {
//       previewIframeRef.current.contentWindow.location.reload();
//     }
//   };

//   // Chat functions
//   // const fetchAIResponse = async (userPrompt) => {
//   //   try {
//   //     setIsTyping(true);
//   //     setError(null);
//   //     abortControllerRef.current = new AbortController();

//   //     const messageId = Date.now();
//   //     setMessages((prev) => [
//   //       ...prev,
//   //       {
//   //         id: messageId,
//   //         role: "ai",
//   //         content: "",
//   //         timestamp: new Date().toLocaleTimeString([], {
//   //           hour: "2-digit",
//   //           minute: "2-digit",
//   //         }),
//   //         streaming: true,
//   //       },
//   //     ]);

//   //     const response = await fetch(`${apiURL}/api/chatResponse`, {
//   //       method: "POST",
//   //       headers: {
//   //         "Content-Type": "application/json",
//   //       },
//   //       body: JSON.stringify({
//   //         prompt: userPrompt,
//   //         stream: true,
//   //         model: selectedModel,
//   //         userId: user ? user._id : null,
//   //         sessionId: currentSessionId,
//   //       }),
//   //       signal: abortControllerRef.current.signal,
//   //     });

//   //     if (!response.ok)
//   //       throw new Error(`HTTP error! status: ${response.status}`);

//   //     const reader = response.body.getReader();
//   //     const decoder = new TextDecoder();
//   //     let buffer = "";
//   //     let fullContent = "";
//   //     let newSessionId = currentSessionId;

//   //     try {
//   //       while (true) {
//   //         const { done, value } = await reader.read();
//   //         if (done) break;

//   //         buffer += decoder.decode(value, { stream: true });
//   //         const lines = buffer.split("\n");
//   //         buffer = lines.pop() || "";

//   //         for (const line of lines) {
//   //           const trimmedLine = line.trim();
//   //           if (!trimmedLine || trimmedLine.startsWith(":")) continue;

//   //           if (trimmedLine.startsWith("data: ")) {
//   //             const dataString = trimmedLine.slice(6);
//   //             if (
//   //               dataString === "[DONE]" ||
//   //               dataString.includes('"type":"done"')
//   //             ) {
//   //               setIsTyping(false);
//   //               setMessages((prev) =>
//   //                 prev.map((msg) =>
//   //                   msg.id === messageId ? { ...msg, streaming: false } : msg
//   //                 )
//   //               );
//   //               return;
//   //             }

//   //             try {
//   //               const data = JSON.parse(dataString);

//   //               // Handle session ID from server
//   //               if (data.sessionId && !currentSessionId) {
//   //                 newSessionId = data.sessionId;
//   //                 setCurrentSessionId(data.sessionId);
//   //                 // Redirect to session URL
//   //                 navigate(`/chatbot/${data.sessionId}`, { replace: true });
//   //               }

//   //               if (data.content || data.type === "content") {
//   //                 const content = data.content || "";
//   //                 fullContent += content;
//   //                 setMessages((prev) =>
//   //                   prev.map((msg) =>
//   //                     msg.id === messageId
//   //                       ? { ...msg, content: fullContent }
//   //                       : msg
//   //                   )
//   //                 );
//   //               }
//   //             } catch (parseError) {
//   //               console.error("Error parsing streaming data:", parseError);
//   //             }
//   //           }
//   //         }
//   //       }
//   //     } finally {
//   //       reader.releaseLock();
//   //     }
//   //   } catch (error) {
//   //     console.error("Failed to fetch AI response:", error);
//   //     if (error.name === "AbortError") return;

//   //     const errorMessage = error.message.includes("fetch")
//   //       ? "Network error. Please check your connection and try again."
//   //       : "Server is busy. Please try again later.";

//   //     setError(errorMessage);
//   //     setMessages((prev) => {
//   //       const filtered = prev.filter((msg) => !msg.streaming);
//   //       return [
//   //         ...filtered,
//   //         {
//   //           role: "ai",
//   //           content: errorMessage,
//   //           timestamp: new Date().toLocaleTimeString([], {
//   //             hour: "2-digit",
//   //             minute: "2-digit",
//   //           }),
//   //           isError: true,
//   //         },
//   //       ];
//   //     });
//   //   } finally {
//   //     setIsTyping(false);
//   //     abortControllerRef.current = null;
//   //   }
//   // };

// //with DB improved streaming and error handling
// // const fetchAIResponse = async (userPrompt) => {
// //   try {
// //     setIsTyping(true);
// //     setError(null);
// //     abortControllerRef.current = new AbortController();

// //     const tempUserMessageId = `user-${Date.now()}`;
// //     const tempAiMessageId = `ai-${Date.now()}`;

// //     // Add user message immediately for better UX
// //     const userMessageObj = {
// //       id: tempUserMessageId,
// //       role: "user",
// //       content: userPrompt,
// //       timestamp: new Date().toLocaleTimeString([], {
// //         hour: "2-digit",
// //         minute: "2-digit",
// //       }),
// //     };

// //     // Add AI placeholder for streaming
// //     const aiMessageObj = {
// //       id: tempAiMessageId,
// //       role: "ai",
// //       content: "",
// //       timestamp: new Date().toLocaleTimeString([], {
// //         hour: "2-digit",
// //         minute: "2-digit",
// //       }),
// //       streaming: true,
// //     };

// //     setMessages((prev) => [...prev, userMessageObj, aiMessageObj]);

// //     const response = await fetch(`${apiURL}/api/chatResponse`, {
// //       method: "POST",
// //       headers: {
// //         "Content-Type": "application/json",
// //         Authorization: `Bearer ${localStorage.getItem("token")}`,
// //       },
// //       body: JSON.stringify({
// //         prompt: userPrompt,
// //         stream: true,
// //         model: selectedModel,
// //         userId: user ? user._id : null,
// //         sessionId: currentSessionId,
// //       }),
// //       signal: abortControllerRef.current.signal,
// //     });

// //     if (!response.ok) {
// //       throw new Error(`HTTP error! status: ${response.status}`);
// //     }

// //     if (!response.body) {
// //       throw new Error("ReadableStream not supported in this browser.");
// //     }

// //     const reader = response.body.getReader();
// //     const decoder = new TextDecoder();
// //     let buffer = "";
// //     let fullContent = "";
// //     let newSessionId = currentSessionId;

// //     try {
// //       while (true) {
// //         const { done, value } = await reader.read();

// //         if (done) {
// //           console.log("Stream completed");
// //           break;
// //         }

// //         // Decode the chunk and add to buffer
// //         buffer += decoder.decode(value, { stream: true });

// //         // Process complete lines from buffer
// //         const lines = buffer.split("\n");
// //         buffer = lines.pop() || ""; // Keep incomplete line in buffer

// //         for (const line of lines) {
// //           const trimmedLine = line.trim();

// //           // Skip empty lines and comments
// //           if (!trimmedLine || trimmedLine.startsWith(":")) continue;

// //           // Handle SSE format
// //           if (trimmedLine.startsWith("data: ")) {
// //             const dataString = trimmedLine.slice(6).trim();

// //             // Skip empty data and [DONE] marker
// //             if (!dataString || dataString === "[DONE]") continue;

// //             try {
// //               const data = JSON.parse(dataString);
// //               console.log("Received data:", data);

// //               // Handle session ID
// //               if (data.sessionId && !currentSessionId) {
// //                 newSessionId = data.sessionId;
// //                 setCurrentSessionId(data.sessionId);
// //                 // Update URL without reload
// //                 window.history.replaceState(
// //                   null,
// //                   "",
// //                   `/chatbot/${data.sessionId}`
// //                 );
// //               }

// //               // Handle content updates
// //               if (data.type === "content" && data.content) {
// //                 fullContent += data.content;
// //                 setMessages((prev) =>
// //                   prev.map((msg) =>
// //                     msg.id === tempAiMessageId
// //                       ? { ...msg, content: fullContent }
// //                       : msg
// //                   )
// //                 );
// //               }

// //               // Handle complete message
// //               if (data.type === "complete") {
// //                 console.log("Stream complete with usage:", data.usage);
// //               }

// //               // Handle done signal
// //               if (data.type === "done") {
// //                 console.log("Stream done");
// //                 loadSessionMessages(newSessionId);
// //                 setIsTyping(false);
// //                 setMessages((prev) =>
// //                   prev.map((msg) =>
// //                     msg.id === tempAiMessageId
// //                       ? { ...msg, streaming: false }
// //                       : msg
// //                   )
// //                 );
// //                 return;
// //               }

// //               // Handle direct content (fallback for different response formats)
// //               if (data.content && !data.type) {
// //                 fullContent += data.content;
// //                 setMessages((prev) =>
// //                   prev.map((msg) =>
// //                     msg.id === tempAiMessageId
// //                       ? { ...msg, content: fullContent }
// //                       : msg
// //                   )
// //                 );
// //               }
// //             } catch (parseError) {
// //               console.error(
// //                 "Error parsing JSON:",
// //                 parseError,
// //                 "Raw data:",
// //                 dataString
// //               );

// //               // If it's not JSON, treat it as direct content (fallback)
// //               if (dataString && dataString !== "[DONE]") {
// //                 fullContent += dataString + "\n";
// //                 setMessages((prev) =>
// //                   prev.map((msg) =>
// //                     msg.id === tempAiMessageId
// //                       ? { ...msg, content: fullContent }
// //                       : msg
// //                   )
// //                 );
// //               }
// //             }
// //           } else {
// //             // Handle non-SSE format (direct text)
// //             if (trimmedLine && trimmedLine !== "[DONE]") {
// //               try {
// //                 const data = JSON.parse(trimmedLine);
// //                 if (data.content) {
// //                   fullContent += data.content;
// //                   setMessages((prev) =>
// //                     prev.map((msg) =>
// //                       msg.id === tempAiMessageId
// //                         ? { ...msg, content: fullContent }
// //                         : msg
// //                     )
// //                   );
// //                 }
// //               } catch {
// //                 // If it's not JSON, treat as direct content
// //                 fullContent += trimmedLine + "\n";
// //                 setMessages((prev) =>
// //                   prev.map((msg) =>
// //                     msg.id === tempAiMessageId
// //                       ? { ...msg, content: fullContent }
// //                       : msg
// //                   )
// //                 );
// //               }
// //             }
// //           }
// //         }
// //       }
// //     } finally {
// //       reader.releaseLock();
// //     }

// //     // If we get here without a "done" signal, finalize the message
// //     setIsTyping(false);
// //     setMessages((prev) =>
// //       prev.map((msg) =>
// //         msg.id === tempAiMessageId
// //           ? {
// //               ...msg,
// //               streaming: false,
// //               content: fullContent || "No response received",
// //             }
// //           : msg
// //       )
// //     );
// //   } catch (error) {
// //     console.error("Failed to fetch AI response:", error);

// //     if (error.name === "AbortError") {
// //       console.log("Request was aborted");
// //       return;
// //     }

// //     const errorMessage = error.message.includes("fetch")
// //       ? "Network error. Please check your connection and try again."
// //       : "Server is busy. Please try again later.";

// //     setError(errorMessage);
// //     setIsTyping(false);

// //     // Update the AI message with error
// //     setMessages((prev) =>
// //       prev.map((msg) =>
// //         msg.streaming
// //           ? {
// //               ...msg,
// //               content: errorMessage,
// //               streaming: false,
// //               isError: true,
// //             }
// //           : msg
// //       )
// //     );
// //   } finally {
// //     abortControllerRef.current = null;
// //   }
//   // };

//   // Update fetchAIResponse to handle session creation properly
// const fetchAIResponse = async (userPrompt) => {
//   try {
//     setIsTyping(true);
//     abortControllerRef.current = new AbortController();

//     const tempUserMessageId = `user-${Date.now()}`;
//     const tempAiMessageId = `ai-${Date.now()}`;

//     // Add user message and AI placeholder
//     setMessages((prev) => [
//       ...prev,
//       {
//         id: tempUserMessageId,
//         role: "user",
//         content: userPrompt,
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//       {
//         id: tempAiMessageId,
//         role: "ai",
//         content: "",
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//         streaming: true,
//       }
//     ]);

//     const response = await fetch(`${apiURL}/api/chatResponse`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${localStorage.getItem("token")}`,
//       },
//       body: JSON.stringify({
//         prompt: userPrompt,
//         stream: true, // Use streaming for real-time response
//         model: selectedModel,
//         userId: user ? user._id : null,
//         sessionId: currentSessionId, // This can be null - backend will create session
//       }),
//       signal: abortControllerRef.current.signal,
//     });

//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }

//     if (!response.body) {
//       throw new Error("ReadableStream not supported in this browser.");
//     }

//     const reader = response.body.getReader();
//     const decoder = new TextDecoder();
//     let buffer = "";
//     let fullContent = "";
//     let newSessionId = currentSessionId;

//     try {
//       while (true) {
//         const { done, value } = await reader.read();

//         if (done) {
//           console.log("Stream completed");
//           break;
//         }

//         buffer += decoder.decode(value, { stream: true });
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           const trimmedLine = line.trim();
//           if (!trimmedLine || trimmedLine.startsWith(":")) continue;

//           if (trimmedLine.startsWith("data: ")) {
//             const dataString = trimmedLine.slice(6).trim();

//             if (!dataString || dataString === "[DONE]") continue;

//             try {
//               const data = JSON.parse(dataString);
//               console.log("Received data:", data);

//               // Handle session ID from backend
//               if (data.type === "session" && data.sessionId && !currentSessionId) {
//                 newSessionId = data.sessionId;
//                 setCurrentSessionId(data.sessionId);
//                 // Update URL to include session ID
//                 window.history.replaceState(
//                   null,
//                   "",
//                   `/chatbot/${data.sessionId}`
//                 );
//               }

//               // Handle content updates
//               if (data.type === "content" && data.content) {
//                 fullContent += data.content;
//                 setMessages((prev) =>
//                   prev.map((msg) =>
//                     msg.id === tempAiMessageId
//                       ? { ...msg, content: fullContent }
//                       : msg
//                   )
//                 );
//               }

//               // Handle complete message
//               if (data.type === "complete") {
//                 console.log("Stream complete with usage:", data.usage);
//               }

//               // Handle done signal
//               if (data.type === "done") {
//                 console.log("Stream done, finalizing message");
//                 setIsTyping(false);
//                 setMessages((prev) =>
//                   prev.map((msg) =>
//                     msg.id === tempAiMessageId
//                       ? {
//                           ...msg,
//                           streaming: false,
//                           model: selectedModel,
//                           usage: data.usage
//                         }
//                       : msg
//                   )
//                 );

//                 // Load the session messages to ensure consistency
//                 if (newSessionId) {
//                   loadSessionMessages(newSessionId);
//                 }
//                 return;
//               }

//             } catch (parseError) {
//               console.error("Error parsing JSON:", parseError, "Raw data:", dataString);
//             }
//           }
//         }
//       }
//     } finally {
//       reader.releaseLock();
//     }

//   } catch (error) {
//     console.error("Failed to fetch AI response:", error);

//     if (error.name === "AbortError") {
//       console.log("Request was aborted");
//       return;
//     }

//     const errorMessage = error.message.includes("fetch")
//       ? "Network error. Please check your connection and try again."
//       : "Server is busy. Please try again later.";

//     setError(errorMessage);
//     setIsTyping(false);

//     // Update the AI message with error
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.streaming
//           ? {
//               ...msg,
//               content: errorMessage,
//               streaming: false,
//               isError: true,
//             }
//           : msg
//       )
//     );
//   } finally {
//     abortControllerRef.current = null;
//   }
//   };

//   // Add this useEffect to reset promptHandled when component unmounts or location changes
// useEffect(() => {
//   return () => {
//     promptHandled.current = false;
//   };
// }, []);

// // Reset when sessionId changes
// useEffect(() => {
//   promptHandled.current = false;
// }, [sessionId]);

// // const handleUserMessage = async (userMessage) => {
// //   if (!userMessage.trim()) return;

// //   // Prevent multiple simultaneous requests
// //   if (isTyping) {
// //     console.log("Already typing, please wait...");
// //     return;
// //   }

// //   abortControllerRef.current?.abort();
// //   setShouldAutoScroll(true);

// //   await fetchAIResponse(userMessage);
// // };

//   const handleUserMessage = async (userMessage) => {
//   if (!userMessage.trim()) return;

//   // Prevent multiple simultaneous requests
//   if (isTyping) {
//     console.log("Already processing a message, please wait...");
//     return;
//   }

//   // Clear any previous abort controller
//   if (abortControllerRef.current) {
//     abortControllerRef.current.abort();
//   }

//   setShouldAutoScroll(true);
//   setError(null);

//   await fetchAIResponse(userMessage);
//   };

//  const handleSend = () => {
//   if (!user) {
//     navigate("/login");
//     return;
//   }

//   if (!input.trim() || isTyping) return;

//   const userMessage = input.trim();
//   setInput("");

//   // Clear input immediately to prevent double sending
//   setTimeout(() => {
//     handleUserMessage(userMessage);
//   }, 0);
// };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleStop = () => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       setIsTyping(false);
//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//                 ...msg,
//                 content: msg.content + "\n\n*Response stopped by user*",
//                 streaming: false,
//               }
//             : msg
//         )
//       );
//     }
//   };

//   const handleNewChat = () => {
//     // Clear current session and navigate to base chat route
//     abortControllerRef.current?.abort();
//     setCurrentSessionId(null);
//     setMessages([]);
//     setError(null);
//     setShowSettings(false);
//     setIsTyping(false);
//     setShouldAutoScroll(true);
//     navigate("/chatbot");
//   };

//   const clearChat = () => {
//     handleNewChat();
//   };

//   const copyToClipboard = async (text, id) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedCode(id);
//       setTimeout(() => setCopiedCode(null), 2000);
//     } catch (error) {
//       console.error("Failed to copy:", error);
//     }
//   };

//   const toggleSidebar = () => {
//     setShowSidebar(!showSidebar);
//   };

//   const scrollToBottom = () => {
//     setShouldAutoScroll(true);
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   // Markdown components
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const isHtml = language === "html" || language === "htm";

//       if (inline) {
//         return (
//           <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
//             <span className="text-xs font-mono text-gray-400 break-words">
//               {language || "code"}
//             </span>
//             <div className="flex gap-1 self-start sm:self-auto">
//               {isHtml && (
//                 <button
//                   onClick={() => runHtmlCode(code, language)}
//                   className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full cursor-pointer hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
//                   title="Run HTML"
//                 >
//                   Run
//                   <Play size={14} />
//                 </button>
//               )}
//               <button
//                 onClick={() => copyToClipboard(code, code)}
//                 className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
//                 title="Copy code"
//               >
//                 {copiedCode === code ? (
//                   <Check size={16} className="text-green-400" />
//                 ) : (
//                   <Copy size={16} />
//                 )}
//               </button>
//             </div>
//           </div>

//           <div className="overflow-x-auto">
//             <SyntaxHighlighter
//               language={language}
//               style={vscDarkPlus}
//               customStyle={{
//                 margin: 0,
//                 padding: "1rem",
//                 borderRadius: 0,
//                 background: "#000000",
//                 fontSize: "0.8rem",
//                 minWidth: "100%",
//               }}
//               wrapLongLines={true}
//             >
//               {code}
//             </SyntaxHighlighter>
//           </div>
//         </div>
//       );
//     },
//   };

//   // ModelBadge component (create this as a separate component)
// function ModelBadge({ modelId, showLogo = true, className = "" }) {
//   const modelData = {
//     "anthropic/claude-3.7-sonnet": {
//       name: "Claude Sonnet 3.7",
//       logo: "/assets/AiProvidersIcons/claude.png",
//       provider: "Anthropic"
//     },
//     "anthropic/claude-sonnet-4.5": {
//       name: "Claude Sonnet 4.5",
//       logo: "/assets/AiProvidersIcons/claude.png",
//       provider: "Anthropic"
//     },
//     "anthropic/claude-sonnet-4": {
//       name: "Claude Sonnet 4",
//       logo: "/assets/AiProvidersIcons/claude.png",
//       provider: "Anthropic"
//     },
//     "openai/gpt-5": {
//       name: "GPT-5",
//       logo: "/assets/AiProvidersIcons/openaidark.png",
//       provider: "OpenAI"
//     },
//     "google/gemini-2.5-pro": {
//       name: "Gemini 2.5 Pro",
//       logo: "/assets/AiProvidersIcons/gemini.png",
//       provider: "Google"
//     },
//     "perplexity/sonar": {
//       name: "Sonar",
//       logo: "/assets/AiProvidersIcons/perplexity.png",
//       provider: "Perplexity"
//     },
//     "deepseek/deepseek-r1": {
//       name: "DeepSeek R1",
//       logo: "/assets/AiProvidersIcons/deepseek.png",
//       provider: "DeepSeek"
//     }
//   };

//   const data = modelData[modelId] || {
//     name: modelId.split('/').pop() || modelId,
//     logo: null,
//     provider: "Unknown"
//   };

//   return (
//     <div className={`flex items-center gap-1.5 text-xs appearance-none  px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800  ${className}`}>
//       {showLogo && data.logo && (
//         <img
//           src={data.logo}
//           alt={data.provider}
//           className="w-5 h-5 object-contain"
//         />
//       )}
//       <span>{data.name}</span>
//     </div>
//   );
// }

//   return (
//     <>
//       <AppSideBar defaultTab = "chats"/>
//       <Helmet>
//         <title>Chat Assistant - Devplex</title>
//       </Helmet>

//       {upgradeModalOpen && (
//         <UpgradePopup
//           isOpen={upgradeModalOpen}
//           onClose={() => setUpgradeModalOpen(false)}
//           button="model"
//         />
//       )}

//       {/* HTML Preview Modal */}
//       {htmlPreview.isOpen && (
//         <div className="fixed inset-0 z-50 flex flex-col bg-black">
//           <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
//             <div className="flex items-center space-x-4">
//               <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
//                 {["Preview", "Code"].map((tab) => (
//                   <button
//                     key={tab}
//                     className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
//                       htmlPreview.activeTab === tab
//                         ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 shadow-sm"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
//                     }
//                   >
//                     {tab}
//                   </button>
//                 ))}
//               </div>

//               <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
//                 {["Mobile", "Tablet", "Desktop"].map((size) => (
//                   <button
//                     key={size}
//                     className={`px-3 py-1 text-xs rounded-md transition-colors ${
//                       htmlPreview.viewportSize === size
//                         ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({
//                         ...prev,
//                         viewportSize: size,
//                       }))
//                     }
//                   >
//                     {size}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={downloadHtml}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Download HTML"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={reloadPreview}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Reload Preview"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={closeHtmlPreview}
//                 className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 aria-label="Close preview"
//               >
//                 <X size={20} />
//               </button>
//             </div>
//           </div>

//           <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-zinc-800">
//             {htmlPreview.activeTab === "Preview" && (
//               <div className="h-full flex items-center justify-center p-4">
//                 <div
//                   className={`bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300 ${
//                     htmlPreview.viewportSize === "Mobile"
//                       ? "w-full max-w-md h-[80vh]"
//                       : htmlPreview.viewportSize === "Tablet"
//                       ? "w-full max-w-2xl h-[80vh]"
//                       : "w-full h-full"
//                   }`}
//                 >
//                   <iframe
//                     ref={previewIframeRef}
//                     srcDoc={htmlPreview.content}
//                     title="HTML Preview"
//                     className="w-full h-full border-0"
//                     sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
//                   />
//                 </div>
//               </div>
//             )}

//             {htmlPreview.activeTab === "Code" && (
//               <div className="h-full bg-zinc-900 p-6 overflow-auto">
//                 <SyntaxHighlighter
//                   language="html"
//                   style={vscDarkPlus}
//                   customStyle={{
//                     background: "transparent",
//                     padding: 0,
//                     fontSize: "0.9rem",
//                   }}
//                   wrapLongLines={false}
//                 >
//                   {htmlPreview.content}
//                 </SyntaxHighlighter>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Main Chat Interface */}
//       <div className="fixed w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//         <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
//           {/* Header with New Chat Button */}
//           <div className="flex items-center bg-gray-100 dark:bg-zinc-900 p-2 rounded-full justify-between mb-2">
//             <button
//               onClick={handleNewChat}
//               className="flex items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800 transition-all duration-200  hover:shadow-lg"
//             >
//               <CircleFadingPlus size={18} />
//               <span className="hidden sm:inline">New Chat</span>
//             </button>

//             <div className="flex items-center gap-2">
//               <TokenCounter />
//               <DropdownMenu username={user?.name} />
//             </div>
//           </div>

//           {/* Messages Area */}
//           <main
//             ref={messagesContainerRef}
//             onScroll={handleScroll}
//             className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black"
//           >
//             {messages.length === 0 && (
//               <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
//                 <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
//                   <Logo width={32} height={22} />
//                 </div>
//                 <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
//                   How can I help you today?
//                 </h2>
//                 <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
//                   Ask me anything about coding, debugging, or tech concepts.
//                 </p>
//                 <div className="flex flex-wrap justify-center gap-2 max-w-md">
//                   {[
//                     "Explain React hooks",
//                     "How to fix this error?",
//                     "Python best practices",
//                     "CSS layout tips",
//                   ].map((suggestion, i) => (
//                     <button
//                       key={i}
//                       onClick={() => setInput(suggestion)}
//                       className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
//                       disabled={isTyping}
//                     >
//                       {suggestion}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {messages.map((msg, idx) => (
//               <div
//                 key={msg.id || idx}
//                 className={`flex ${
//                   msg.role === "user" ? "justify-end" : "justify-start"
//                 }`}
//               >
//                 <div
//                   className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
//                     msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                   } items-start gap-3 md:gap-4`}
//                 >
//                   <div
//                     className={`flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 ${
//                       msg.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-900/30"
//                         : "bg-gray-100 dark:bg-gray-800"
//                     }`}
//                   >
//                     {msg.role === "user" ? (
//                       user?.name ? (
//                         <CustomAvatar user={user?.name} />
//                       ) : (
//                         <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                           <CustomAvatar user="user" />
//                         </div>
//                       )
//                     ) : (
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     )}
//                   </div>

//                   <div
//                     className={`flex flex-col ${
//                       msg.role === "user" ? "items-end" : "items-start"
//                     }`}
//                   >
//                     <div
//                       className={`px-4 py-3 max-w-4xl md:px-8 md:py-3 rounded-xl ${
//                         msg.role === "user"
//                           ? "bg-white dark:bg-zinc-800 shadow-sm"
//                           : msg.isError
//                           ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
//                           : "bg-transparent"
//                       } backdrop-blur-sm`}
//                     >
//                       {msg.role === "ai" ? (
//                         <div
//                           className={`prose prose-invert max-w-none text-sm md:text-base ${
//                             msg.isError
//                               ? "text-red-700 dark:text-red-300"
//                               : "text-gray-800 dark:text-gray-200"
//                           }`}
//                         >
//                           <ReactMarkdown
//                             remarkPlugins={[remarkGfm]}
//                             components={components}
//                           >
//                             {msg.content || ""}
//                           </ReactMarkdown>
//                         </div>
//                       ) : (
//                         <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                           {msg.content}
//                         </div>
//                       )}
//                     </div>

//                     {msg.role === "ai" && msg.model && !msg.streaming && (
//                       <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
//                         <ModelBadge modelId={msg.model} />

//                         {msg.usage && (
//                           <span
//                             className="appearance-none text-xs px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800"
//                           >
//                             Tokens:{" "}
//                             {msg.usage.total_tokens || msg.usage.totalTokens}
//                           </span>
//                         )}
//                       </div>
//                     )}

//                     <div
//                       className={`flex gap-3 mt-2 ${
//                         msg.role === "user" ? "justify-end" : "justify-start"
//                       }`}
//                     >
//                       {msg.role === "user" && (
//                         <>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           {/* <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             title="Edit message"
//                           >
//                             <Edit3
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div> */}
//                         </>
//                       )}

//                       {!isTyping && msg.role === "ai" && (
//                         <>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           {/* <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleRegenerate(msg.id)}
//                             title="Regenerate response"
//                           >
//                             <RotateCw
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div> */}
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleLike(msg.id)}
//                             title="Like response"
//                           >
//                             <ThumbsUp
//                               size={16}
//                               className={
//                                 msg.liked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleDislike(msg.id)}
//                             title="Dislike response"
//                           >
//                             <ThumbsDown
//                               size={16}
//                               className={
//                                 msg.disliked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleShare(msg)}
//                             title="Share message"
//                           >
//                             <Share2
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}
//                     </div>

//                     {isTyping &&
//                       idx === messages.length - 1 &&
//                       msg.role === "ai" &&
//                       msg.streaming && (
//                         <div className="mt-2">
//                           <div className="flex space-x-2">
//                             <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                             <div
//                               className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.2s" }}
//                             ></div>
//                             <div
//                               className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                               style={{ animationDelay: "0.4s" }}
//                             ></div>
//                           </div>
//                         </div>
//                       )}
//                   </div>
//                 </div>
//               </div>
//             ))}

//             {isTyping &&
//               messages.length > 0 &&
//               messages[messages.length - 1].role === "user" && (
//                 <div className="flex justify-start">
//                   <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
//                     <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     </div>
//                     <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
//                       <div className="flex space-x-2">
//                         <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.2s" }}
//                         ></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.4s" }}
//                         ></div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}

//             {!shouldAutoScroll && messages.length > 0 && (
//               <div className="absolute bottom-20 md:bottom-34 left-[50%]">
//                 <button
//                   onClick={scrollToBottom}
//                   className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
//                   title="Scroll to bottom"
//                 >
//                   <ArrowDown size={20} />
//                 </button>
//               </div>
//             )}

//             <div ref={messagesEndRef} />
//           </main>

//           {/* Input Area */}
//           <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl">
//             <div className="flex gap-2 items-center">
//               <textarea
//                 ref={(el) => {
//                   inputRef.current = el;
//                   textareaRef.current = el;
//                 }}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 rows={1}
//                 className="w-full relative p-2 md:p-0 resize-none focus:outline-none text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all"
//                 placeholder={
//                   isTyping ? "AI is responding..." : "Ask anything..."
//                 }
//                 style={{
//                   minHeight: isMobile ? "48px" : "56px",
//                   maxHeight: "200px",
//                 }}
//                 disabled={isTyping}
//               />
//             </div>
//             <div className="flex mt-2 items-center justify-between gap-3">
//               <div className="flex items-center gap-2">
//                 <motion.label
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
//                 >
//                   <Paperclip
//                     size={18}
//                     className="text-gray-600 -rotate-45 dark:text-zinc-300"
//                   />
//                   <input type="file" className="hidden" ref={fileInputRef} />
//                 </motion.label>
//                 <ModelSelectorDropdown
//                   agent="chat"
//                   onModelSelect={handleModelSelect}
//                   onUpgradeRequest={() => setUpgradeModalOpen(true)}
//                 />
//               </div>

//               <div className="flex items-center gap-3 md:gap-4">
//                 <div className="flex items-center">
//                   {isTyping ? (
//                     <button
//                       onClick={handleStop}
//                       className="flex items-center shadow-lg gap-2 px-3 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-full transition-colors text-sm"
//                     >
//                       <CircleStop size={18} />
//                     </button>
//                   ) : (
//                     <button
//                       onClick={handleSend}
//                       disabled={!input.trim()}
//                       className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
//                         input.trim()
//                           ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer text-white"
//                           : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                       }`}
//                     >
//                       <ArrowUpFromDot
//                         className="rotate-90"
//                         size={isMobile ? 16 : 20}
//                       />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//    </>
//   );
// }

// import { useState, useRef, useEffect } from "react";
// import {
//   SendHorizontal,
//   Trash2,
//   Copy,
//   Check,
//   User,
//   X,
//   AlertCircle,
//   CircleStop,
//   ArrowDown,
//   Square,
//   Play,
//   Paperclip,
//   ArrowUpFromDot,
//   ThumbsUp,
//   ThumbsDown,
//   Share2,
//   RotateCw,
//   Edit3,
//   Plus,
//   CircleFadingPlus,
//   Search,
//   Bot,
//   Globe,
// } from "lucide-react";
// import { useLocation, useNavigate, useParams } from "react-router-dom";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
// import Layout from "../layout/layout";
// import Logo from "../components/globalComponents/Logo";
// import { userData } from "../context/UserDetailContext";
// import { useSelector } from "react-redux";
// import { Helmet } from "react-helmet";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";
// import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
// import { motion } from "framer-motion";
// import UpgradePopup from "../components/modals/UpgradePopup";
// import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
// import { DropdownMenu } from "../components/globalComponents/Dropdown";
// import axios from "axios";
// import WebsitePreview from "../components/globalComponents/LiveWebsitePreview";
// import SourceSlider from "../components/ChatAsistantComponent/SourceSlider";

// export default function ChatAssistant() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { sessionId } = useParams();
//   const { prompt } = location.state || {};
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const { user } = useSelector((state) => state.auth);

//   // State management
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [showSettings, setShowSettings] = useState(false);
//   const [error, setError] = useState(null);
//   const [copiedCode, setCopiedCode] = useState(null);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
//   const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
//   const [currentSessionId, setCurrentSessionId] = useState(sessionId || null);
//   const [selectedModel, setSelectedModel] = useState("deepseek/deepseek-r1");
//   const [searchMode, setSearchMode] = useState(false);
//   const [htmlPreview, setHtmlPreview] = useState({
//     isOpen: false,
//     content: "",
//     title: "HTML Preview",
//     activeTab: "Preview",
//     viewportSize: "Desktop",
//   });

//   // Refs
//   const previewIframeRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const messagesEndRef = useRef(null);
//   const messagesContainerRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   // Load existing session messages
//   useEffect(() => {
//     if (sessionId && user) {
//       loadSessionMessages(sessionId);
//     }
//   }, [sessionId, user]);

// const loadSessionMessages = async (sid) => {
//   try {
//     const response = await fetch(`${apiURL}/api/chat-sessions/${sid}`, {
//       headers: {
//         Authorization: `Bearer ${localStorage.getItem("token")}`,
//       },
//     });

//     if (response.ok) {
//       const data = await response.json();
//       const formattedMessages = data.messages.map((msg) => {
//         const isSearchMessage =
//           msg.role === "search" ||
//           (msg.searchData &&
//             (msg.searchData.sources?.length > 0 ||
//               msg.searchData.images?.length > 0));

//         return {
//           id: msg._id,
//           role:
//             msg.role === "assistant" || msg.role === "search" ? "ai" : msg.role,
//           content: msg.content,
//           model: msg.model,
//           usage: msg.usage,
//           sources: msg.searchData?.sources || [],
//           images: msg.searchData?.images || [],
//           videos: msg.searchData?.videos || [],
//           timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           isSearch: isSearchMessage,
//         };
//       });
//       console.log("Formatted messages:", formattedMessages);
//       setMessages(formattedMessages);
//     }
//   } catch (error) {
//     console.error("Failed to load session messages:", error);
//   }
// };

//   // const loadSessionMessages = async (sid) => {
//   //   try {
//   //     const response = await fetch(`${apiURL}/api/chat-sessions/${sid}`, {
//   //       headers: {
//   //         Authorization: `Bearer ${localStorage.getItem("token")}`,
//   //       },
//   //     });

//   //     if (response.ok) {
//   //       const data = await response.json();
//   //       const formattedMessages = data.messages.map((msg) => ({
//   //         id: msg._id,
//   //         role: msg.role === "assistant" ? "ai" : msg.role,
//   //         content: msg.content,
//   //         model: msg.model,
//   //         usage: msg.usage,
//   //         sources: msg.searchData?.sources || [],
//   //         images: msg.searchData?.images || [],
//   //         timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
//   //           hour: "2-digit",
//   //           minute: "2-digit",
//   //         }),
//   //       }));
//   //       console.log(formattedMessages)
//   //       setMessages(formattedMessages);
//   //     }
//   //   } catch (error) {
//   //     console.error("Failed to load session messages:", error);
//   //   }
//   // };

//   // Check if user is at bottom of chat
//   const isAtBottom = () => {
//     if (!messagesContainerRef.current) return true;
//     const container = messagesContainerRef.current;
//     const threshold = 100;
//     return (
//       container.scrollTop + container.clientHeight >=
//       container.scrollHeight - threshold
//     );
//   };

//   // Handle scroll events
//   const handleScroll = () => {
//     setShouldAutoScroll(isAtBottom());
//   };

//   // Model selection handler
//   const handleModelSelect = (modelId) => {
//     setSelectedModel(modelId);
//   };

//   // Auto-resize textarea
//   useEffect(() => {
//     const textarea = textareaRef.current;
//     if (textarea) {
//       textarea.style.height = "auto";
//       const newHeight = Math.min(textarea.scrollHeight, 200);
//       textarea.style.height = `${newHeight}px`;
//     }
//   }, [input]);

//   // Responsive layout
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobile(mobile);
//       if (!mobile) setShowSidebar(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   // Auto-scroll logic
//   useEffect(() => {
//     if (
//       shouldAutoScroll ||
//       (messages.length > 0 && messages[messages.length - 1]?.role === "user")
//     ) {
//       messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     }
//   }, [messages, shouldAutoScroll]);

//   // Focus input on load
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   // Handle incoming prompts
//   useEffect(() => {
//     const { state } = location;

//     if (state?.prompt && state?.autoStart && !promptHandled.current) {
//       promptHandled.current = true;

//       setTimeout(() => {
//         console.log("Auto-starting chat with prompt:", state.prompt);
//         handleUserMessage(state.prompt);
//       }, 100);
//     }
//   }, [location.state]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       abortControllerRef.current?.abort();
//     };
//   }, []);

//   // Reset promptHandled when component unmounts or location changes
//   useEffect(() => {
//     return () => {
//       promptHandled.current = false;
//     };
//   }, []);

//   // Reset when sessionId changes
//   useEffect(() => {
//     promptHandled.current = false;
//   }, [sessionId]);

//   // Message action handlers
//   const handleCopy = (text) => {
//     navigator.clipboard.writeText(text).catch(console.error);
//   };

//   const handleRegenerate = (messageId) => {
//     console.log("Regenerating message:", messageId);
//   };

//   const handleLike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, liked: !msg.liked, disliked: false }
//           : msg
//       )
//     );
//   };

//   const handleDislike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, disliked: !msg.disliked, liked: false }
//           : msg
//       )
//     );
//   };

//   const handleShare = (message) => {
//     if (navigator.share) {
//       navigator
//         .share({
//           title: "AI Response",
//           text: message.content,
//           url: window.location.href,
//         })
//         .catch(console.error);
//     } else {
//       handleCopy(message.content);
//     }
//   };

//   // HTML Preview functions
//   const runHtmlCode = (code, language = "html") => {
//     let fullHtml = code;

//     if (
//       language === "html" &&
//       !code.trim().toLowerCase().startsWith("<!doctype html>") &&
//       !code.includes("<html>") &&
//       !code.includes("<head>")
//     ) {
//       fullHtml = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>HTML Preview</title>
//   <style>
//     body {
//       font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//       line-height: 1.6;
//       padding: 20px;
//       max-width: 100%;
//       margin: 0 auto;
//       background-color: #f8f9fa;
//     }
//     .container {
//       max-width: 1200px;
//       margin: 0 auto;
//     }
//     a, button {
//       pointer-events: auto !important;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     ${code}
//   </div>
// </body>
// </html>`;
//     }

//     setHtmlPreview({
//       isOpen: true,
//       content: fullHtml,
//       title: "HTML Preview",
//       activeTab: "Preview",
//       viewportSize: "Desktop",
//     });
//   };

//   const closeHtmlPreview = () => {
//     setHtmlPreview((prev) => ({ ...prev, isOpen: false }));
//   };

//   const downloadHtml = () => {
//     const blob = new Blob([htmlPreview.content], { type: "text/html" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "preview.html";
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   const reloadPreview = () => {
//     if (previewIframeRef.current) {
//       previewIframeRef.current.contentWindow.location.reload();
//     }
//   };

//   // Fetch AI Response (Regular Chat)
//   const fetchAIResponse = async (userPrompt) => {
//     try {
//       setIsTyping(true);
//       abortControllerRef.current = new AbortController();

//       const tempUserMessageId = `user-${Date.now()}`;
//       const tempAiMessageId = `ai-${Date.now()}`;

//       setMessages((prev) => [
//         ...prev,
//         {
//           id: tempUserMessageId,
//           role: "user",
//           content: userPrompt,
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//         },
//         {
//           id: tempAiMessageId,
//           role: "ai",
//           content: "",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           streaming: true,
//           isSearch: false,
//         },
//       ]);

//       const response = await fetch(`${apiURL}/api/chatResponse`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//         body: JSON.stringify({
//           prompt: userPrompt,
//           stream: true,
//           model: selectedModel,
//           userId: user ? user._id : null,
//           sessionId: currentSessionId,
//         }),
//         signal: abortControllerRef.current.signal,
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       if (!response.body) {
//         throw new Error("ReadableStream not supported in this browser.");
//       }

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";
//       let fullContent = "";
//       let newSessionId = currentSessionId;

//       try {
//         while (true) {
//           const { done, value } = await reader.read();

//           if (done) {
//             console.log("Stream completed");
//             break;
//           }

//           buffer += decoder.decode(value, { stream: true });
//           const lines = buffer.split("\n");
//           buffer = lines.pop() || "";

//           for (const line of lines) {
//             const trimmedLine = line.trim();
//             if (!trimmedLine || trimmedLine.startsWith(":")) continue;

//             if (trimmedLine.startsWith("data: ")) {
//               const dataString = trimmedLine.slice(6).trim();

//               if (!dataString || dataString === "[DONE]") continue;

//               try {
//                 const data = JSON.parse(dataString);

//                 if (
//                   data.type === "session" &&
//                   data.sessionId &&
//                   !currentSessionId
//                 ) {
//                   newSessionId = data.sessionId;
//                   setCurrentSessionId(data.sessionId);
//                   window.history.replaceState(
//                     null,
//                     "",
//                     `/chatbot/${data.sessionId}`
//                   );
//                 }

//                 if (data.type === "content" && data.content) {
//                   fullContent += data.content;
//                   setMessages((prev) =>
//                     prev.map((msg) =>
//                       msg.id === tempAiMessageId
//                         ? { ...msg, content: fullContent }
//                         : msg
//                     )
//                   );
//                 }

//                 if (data.type === "done") {
//                   setIsTyping(false);
//                   setMessages((prev) =>
//                     prev.map((msg) =>
//                       msg.id === tempAiMessageId
//                         ? {
//                           ...msg,
//                           streaming: false,
//                           model: selectedModel,
//                           usage: data.usage,
//                         }
//                         : msg
//                     )
//                   );

//                   if (newSessionId) {
//                     loadSessionMessages(newSessionId);
//                   }
//                   return;
//                 }
//               } catch (parseError) {
//                 console.error("Error parsing JSON:", parseError);
//               }
//             }
//           }
//         }
//       } finally {
//         reader.releaseLock();
//       }
//     } catch (error) {
//       console.error("Failed to fetch AI response:", error);

//       if (error.name === "AbortError") return;

//       const errorMessage = error.message.includes("fetch")
//         ? "Network error. Please check your connection and try again."
//         : "Server is busy. Please try again later.";

//       setError(errorMessage);
//       setIsTyping(false);

//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//               ...msg,
//               content: errorMessage,
//               streaming: false,
//               isError: true,
//             }
//             : msg
//         )
//       );
//     } finally {
//       abortControllerRef.current = null;
//     }
//   };

//   // Fetch Web Search Response (Perplexity)
// // const fetchSearchResponse = async (userPrompt) => {
// //   try {
// //     setIsTyping(true);
// //     abortControllerRef.current = new AbortController();

// //     const tempUserMessageId = `user-${Date.now()}`;
// //     const tempAiMessageId = `ai-${Date.now()}`;

// //     setMessages((prev) => [
// //       ...prev,
// //       {
// //         id: tempUserMessageId,
// //         role: "user",
// //         content: userPrompt,
// //         timestamp: new Date().toLocaleTimeString([], {
// //           hour: "2-digit",
// //           minute: "2-digit",
// //         }),
// //       },
// //       {
// //         id: tempAiMessageId,
// //         role: "ai",
// //         content: "",
// //         timestamp: new Date().toLocaleTimeString([], {
// //           hour: "2-digit",
// //           minute: "2-digit",
// //         }),
// //         streaming: true,
// //         isSearch: true,
// //         sources: [],
// //         images: [],
// //       },
// //     ]);

// //     const response = await axios.post(
// //       `${apiURL}/api/web-search/search`,
// //       {
// //         query: userPrompt,
// //       },
// //       {
// //         headers: {
// //           "Content-Type": "application/json",
// //           Authorization: `Bearer ${localStorage.getItem("token")}`,
// //         },
// //         signal: abortControllerRef.current.signal,
// //       }
// //     );

// //     // FIX: Remove the response.ok check - axios doesn't have .ok property
// //     // axios automatically throws errors for non-2xx status codes
// //     // If you want to handle non-2xx responses manually, use:
// //     if (response.status < 200 || response.status >= 300) {
// //       throw new Error(`HTTP error! status: ${response.status}`);
// //     }
// //     console.log(response.data.data.results);

// //     const data = response.data; // FIX: axios response data is in .data property

// //     if (data.success && data.data) {
// //       const result = data.data.results.results;

// //       setMessages((prev) =>
// //         prev.map((msg) =>
// //           msg.id === tempAiMessageId
// //             ? {
// //                 ...msg,
// //                 content: result.answer || "No answer found",
// //                 streaming: false,
// //                 sources: result.sources || [],
// //                 images: result.images || [],
// //                 model: result.model || "sonar",
// //                 usage: result.usage,
// //                 citations: result.rawResponse?.citations || [],
// //                 // FIX: Add search results for display
// //                 searchResults: result.rawResponse?.search_results || [],
// //               }
// //             : msg
// //         )
// //       );

// //       setIsTyping(false);

// //       if (data.data.sessionId) {
// //         loadSessionMessages(data.data.sessionId);
// //       }
// //     } else {
// //       throw new Error("Invalid response format");
// //     }
// //   } catch (error) {
// //     console.error("Failed to fetch search response:", error);

// //     if (error.name === "AbortError") return;

// //     const errorMessage =
// //       error.message.includes("fetch") || error.message.includes("network")
// //         ? "Network error. Please check your connection and try again."
// //         : "Search failed. Please try again later.";

// //     setError(errorMessage);
// //     setIsTyping(false);

// //     setMessages((prev) =>
// //       prev.map((msg) =>
// //         msg.streaming
// //           ? {
// //               ...msg,
// //               content: errorMessage,
// //               streaming: false,
// //               isError: true,
// //             }
// //           : msg
// //       )
// //     );
// //   } finally {
// //     abortControllerRef.current = null;
// //   }
// // };

// const fetchSearchResponse = async (userPrompt) => {
//   try {
//     setIsTyping(true);
//     abortControllerRef.current = new AbortController();

//     const tempUserMessageId = `user-${Date.now()}`;
//     const tempAiMessageId = `ai-${Date.now()}`;

//     setMessages((prev) => [
//       ...prev,
//       {
//         id: tempUserMessageId,
//         role: "user",
//         content: userPrompt,
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//       {
//         id: tempAiMessageId,
//         role: "ai",
//         content: "",
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//         streaming: true,
//         isSearch: true,
//         sources: [],
//         images: [],
//         videos: [],
//       },
//     ]);

//     const response = await axios.post(
//       `${apiURL}/api/web-search/search`,
//       {
//         query: userPrompt,
//         userId: user ? user._id : null,
//         model: "sonar", // Optional: can be passed from UI
//         maxResults: 5, // Optional: can be passed from UI
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//         signal: abortControllerRef.current.signal,
//       }
//     );

//     console.log("Search Response:", response.data);

//     const data = response.data;

//     if (data.success && data.data) {
//       // Updated path based on your backend response structure
//       const result = data.data;

//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.id === tempAiMessageId
//             ? {
//                 ...msg,
//                 content: result.answer || "No answer found",
//                 streaming: false,
//                 sources: result.sources || [],
//                 images: result.images || [],
//                 videos: result.videos || [],
//                 model: result.model || "sonar",
//                 usage: result.usage,
//               }
//             : msg
//         )
//       );

//       setIsTyping(false);

//       // Load session messages if sessionId is provided
//       if (data.data.sessionId) {
//         loadSessionMessages(data.data.sessionId);
//       }
//     } else {
//       throw new Error(data.error || "Invalid response format");
//     }
//   } catch (error) {
//     console.error("Failed to fetch search response:", error);

//     // Handle abort error (when user cancels the request)
//     if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
//       return;
//     }

//     // Extract error message from axios error response
//     const errorMessage =
//       error.response?.data?.message ||
//       error.response?.data?.error ||
//       error.message.includes("network")
//         ? "Network error. Please check your connection and try again."
//         : "Search failed. Please try again later.";

//     setError(errorMessage);
//     setIsTyping(false);

//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.streaming
//           ? {
//               ...msg,
//               content: errorMessage,
//               streaming: false,
//               isError: true,
//             }
//           : msg
//       )
//     );
//   } finally {
//     abortControllerRef.current = null;
//   }
// };
//   const handleUserMessage = async (userMessage) => {
//     if (!userMessage.trim()) return;

//     if (isTyping) {
//       console.log("Already processing a message, please wait...");
//       return;
//     }

//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }

//     setShouldAutoScroll(true);
//     setError(null);

//     if (searchMode) {
//       await fetchSearchResponse(userMessage);
//     } else {
//       await fetchAIResponse(userMessage);
//     }
//   };

//   const handleSend = () => {
//     if (!user) {
//       navigate("/login");
//       return;
//     }

//     if (!input.trim() || isTyping) return;

//     const userMessage = input.trim();
//     setInput("");

//     setTimeout(() => {
//       handleUserMessage(userMessage);
//     }, 0);
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleStop = () => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       setIsTyping(false);
//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//               ...msg,
//               content: msg.content + "\n\n*Response stopped by user*",
//               streaming: false,
//             }
//             : msg
//         )
//       );
//     }
//   };

//   const handleNewChat = () => {
//     abortControllerRef.current?.abort();
//     setCurrentSessionId(null);
//     setMessages([]);
//     setError(null);
//     setShowSettings(false);
//     setIsTyping(false);
//     setShouldAutoScroll(true);
//     navigate("/chatbot");
//   };

//   const clearChat = () => {
//     handleNewChat();
//   };

//   const copyToClipboard = async (text, id) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedCode(id);
//       setTimeout(() => setCopiedCode(null), 2000);
//     } catch (error) {
//       console.error("Failed to copy:", error);
//     }
//   };

//   const toggleSidebar = () => {
//     setShowSidebar(!showSidebar);
//   };

//   const scrollToBottom = () => {
//     setShouldAutoScroll(true);
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   // Markdown components
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const isHtml = language === "html" || language === "htm";

//       if (inline) {
//         return (
//           <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
//             <span className="text-xs font-mono text-gray-400 break-words">
//               {language || "code"}
//             </span>
//             <div className="flex gap-1 self-start sm:self-auto">
//               {isHtml && (
//                 <button
//                   onClick={() => runHtmlCode(code, language)}
//                   className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full cursor-pointer hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
//                   title="Run HTML"
//                 >
//                   Run
//                   <Play size={14} />
//                 </button>
//               )}
//               <button
//                 onClick={() => copyToClipboard(code, code)}
//                 className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
//                 title="Copy code"
//               >
//                 {copiedCode === code ? (
//                   <Check size={16} className="text-green-400" />
//                 ) : (
//                   <Copy size={16} />
//                 )}
//               </button>
//             </div>
//           </div>

//           <div className="overflow-x-auto">
//             <SyntaxHighlighter
//               language={language}
//               style={vscDarkPlus}
//               customStyle={{
//                 margin: 0,
//                 padding: "1rem",
//                 borderRadius: 0,
//                 background: "#000000",
//                 fontSize: "0.8rem",
//                 minWidth: "100%",
//               }}
//               wrapLongLines={true}
//             >
//               {code}
//             </SyntaxHighlighter>
//           </div>
//         </div>
//       );
//     },
//   };

//   // ModelBadge component
//   function ModelBadge({ modelId, showLogo = true, className = "" }) {
//     const modelData = {
//       "anthropic/claude-3.7-sonnet": {
//         name: "Claude Sonnet 3.7",
//         logo: "/assets/AiProvidersIcons/claude.png",
//         provider: "Anthropic",
//       },
//       "anthropic/claude-sonnet-4.5": {
//         name: "Claude Sonnet 4.5",
//         logo: "/assets/AiProvidersIcons/claude.png",
//         provider: "Anthropic",
//       },
//       "anthropic/claude-sonnet-4": {
//         name: "Claude Sonnet 4",
//         logo: "/assets/AiProvidersIcons/claude.png",
//         provider: "Anthropic",
//       },
//       "openai/gpt-5": {
//         name: "GPT-5",
//         logo: "/assets/AiProvidersIcons/openaidark.png",
//         provider: "OpenAI",
//       },
//       "google/gemini-2.5-pro": {
//         name: "Gemini 2.5 Pro",
//         logo: "/assets/AiProvidersIcons/gemini.png",
//         provider: "Google",
//       },
//       "perplexity/sonar": {
//         name: "Sonar",
//         logo: "/assets/AiProvidersIcons/perplexity.png",
//         provider: "Perplexity",
//       },
//       "deepseek/deepseek-r1": {
//         name: "DeepSeek R1",
//         logo: "/assets/AiProvidersIcons/deepseek.png",
//         provider: "DeepSeek",
//       },
//       sonar: {
//         name: "Sonar",
//         logo: "/assets/AiProvidersIcons/perplexity.png",
//         provider: "Perplexity",
//       },
//     };

//     const data = modelData[modelId] || {
//       name: modelId.split("/").pop() || modelId,
//       logo: null,
//       provider: "Unknown",
//     };

//     return (
//       <div
//         className={`flex items-center gap-1.5 text-xs appearance-none px-4 py-3 shadow-lg rounded-full
//                       text-gray-900 dark:text-zinc-300 font-medium
//                      bg-gray-50 dark:bg-zinc-800 ${className}`}
//       >
//         {showLogo && data.logo && (
//           <img
//             src={data.logo}
//             alt={data.provider}
//             className="w-5 h-5 object-contain"
//           />
//         )}
//         <span>{data.name}</span>
//       </div>
//     );
//   }

//   return (
//     <>
//       <AppSideBar defaultTab="chats" />
//       <Helmet>
//         <title>Chat Assistant - Devplex</title>
//       </Helmet>

//       {upgradeModalOpen && (
//         <UpgradePopup
//           isOpen={upgradeModalOpen}
//           onClose={() => setUpgradeModalOpen(false)}
//           button="model"
//         />
//       )}

//       {/* HTML Preview Modal */}
//       {htmlPreview.isOpen && (
//         <div className="fixed inset-0 z-50 flex flex-col bg-black">
//           <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
//             <div className="flex items-center space-x-4">
//               <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
//                 {["Preview", "Code"].map((tab) => (
//                   <button
//                     key={tab}
//                     className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
//                       htmlPreview.activeTab === tab
//                         ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 shadow-sm"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
//                     }
//                   >
//                     {tab}
//                   </button>
//                 ))}
//               </div>

//               <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
//                 {["Mobile", "Tablet", "Desktop"].map((size) => (
//                   <button
//                     key={size}
//                     className={`px-3 py-1 text-xs rounded-md transition-colors ${
//                       htmlPreview.viewportSize === size
//                         ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({
//                         ...prev,
//                         viewportSize: size,
//                       }))
//                     }
//                   >
//                     {size}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={downloadHtml}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Download HTML"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={reloadPreview}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Reload Preview"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={closeHtmlPreview}
//                 className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 aria-label="Close preview"
//               >
//                 <X size={20} />
//               </button>
//             </div>
//           </div>

//           <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-zinc-800">
//             {htmlPreview.activeTab === "Preview" && (
//               <div className="h-full flex items-center justify-center p-4">
//                 <div
//                   className={`bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300 ${
//                     htmlPreview.viewportSize === "Mobile"
//                       ? "w-full max-w-md h-[80vh]"
//                       : htmlPreview.viewportSize === "Tablet"
//                       ? "w-full max-w-2xl h-[80vh]"
//                       : "w-full h-full"
//                   }`}
//                 >
//                   <iframe
//                     ref={previewIframeRef}
//                     srcDoc={htmlPreview.content}
//                     title="HTML Preview"
//                     className="w-full h-full border-0"
//                     sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
//                   />
//                 </div>
//               </div>
//             )}

//             {htmlPreview.activeTab === "Code" && (
//               <div className="h-full bg-zinc-900 p-6 overflow-auto">
//                 <SyntaxHighlighter
//                   language="html"
//                   style={vscDarkPlus}
//                   customStyle={{
//                     background: "transparent",
//                     padding: 0,
//                     fontSize: "0.9rem",
//                   }}
//                   wrapLongLines={false}
//                 >
//                   {htmlPreview.content}
//                 </SyntaxHighlighter>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Main Chat Interface */}
//       <div className="fixed w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//         <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
//           {/* Header */}
//           <div className="flex items-center bg-gray-100 dark:bg-zinc-900 p-2 rounded-full justify-between mb-2">
//             <button
//               onClick={handleNewChat}
//               className="flex items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800 transition-all duration-200 hover:shadow-lg"
//             >
//               <CircleFadingPlus size={18} />
//               <span className="hidden sm:inline">New Chat</span>
//             </button>

//             <div className="flex items-center gap-2">
//               <TokenCounter />

//               <DropdownMenu username={user?.name} />
//             </div>
//           </div>

//           {/* Messages Area */}
//           <main
//             ref={messagesContainerRef}
//             onScroll={handleScroll}
//             className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black"
//           >
//             {messages.length === 0 && (
//               <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
//                 <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
//                   <Logo width={32} height={22} />
//                 </div>
//                 <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
//                   How can I help you today?
//                 </h2>
//                 <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
//                   {searchMode
//                     ? "Search the web for real-time information and answers"
//                     : "Ask me anything about coding, debugging, or tech concepts"}
//                 </p>
//                 <div className="flex flex-wrap justify-center gap-2 max-w-md">
//                   {(searchMode
//                     ? [
//                         "Latest AI news",
//                         "Best React practices 2025",
//                         "Node.js performance tips",
//                         "Web development trends",
//                       ]
//                     : [
//                         "Explain React hooks",
//                         "How to fix this error?",
//                         "Python best practices",
//                         "CSS layout tips",
//                       ]
//                   ).map((suggestion, i) => (
//                     <button
//                       key={i}
//                       onClick={() => setInput(suggestion)}
//                       className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
//                       disabled={isTyping}
//                     >
//                       {suggestion}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {messages.map((msg, idx) => (
//               <div
//                 key={msg.id || idx}
//                 className={`flex ${
//                   msg.role === "user" ? "justify-end" : "justify-start"
//                 }`}
//               >
//                 <div
//                   className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
//                     msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                   } items-start gap-3 md:gap-4`}
//                 >
//                   <div
//                     className={`flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 ${
//                       msg.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-900/30"
//                         : "bg-gray-100 dark:bg-gray-800"
//                     }`}
//                   >
//                     {msg.role === "user" ? (
//                       user?.name ? (
//                         <CustomAvatar user={user?.name} />
//                       ) : (
//                         <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                           <CustomAvatar user="user" />
//                         </div>
//                       )
//                     ) : (
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     )}
//                   </div>

//                   <div
//                     className={`flex flex-col ${
//                       msg.role === "user" ? "items-end" : "items-start"
//                     }`}
//                   >
//                     {/* Display Sources FIRST for Search Results */}
//                     {msg.role === "ai" &&
//                       msg.isSearch &&
//                       msg.sources &&
//                       msg.sources.length > 0 && (
//                         <div className="mb-3 w-full">
//                           <SourceSlider sources={msg.sources} />
//                         </div>
//                       )}

//                     <div
//                       className={`max-w-lg md:max-w-2xl lg:max-w-4xl  rounded-xl ${
//                         msg.role === "user"
//                           ? "bg-white px-4 py-3 md:px-8 md:py-3 dark:bg-zinc-800 shadow-sm"
//                           : msg.isError
//                           ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
//                           : "bg-transparent"
//                       } backdrop-blur-sm`}
//                     >
//                       {msg.role === "ai" ? (
//                         <div
//                           className={`prose prose-invert max-w-none text-sm md:text-base ${
//                             msg.isError
//                               ? "text-red-700 dark:text-red-300"
//                               : "text-gray-800 dark:text-gray-200"
//                           }`}
//                         >
//                           <ReactMarkdown
//                             remarkPlugins={[remarkGfm]}
//                             components={{
//                               ...components,
//                               table: ({ node, ...props }) => (
//                                 <div className="overflow-x-auto my-4">
//                                   <table
//                                     className="min-w-full border-collapse border border-gray-300 dark:border-gray-700"
//                                     {...props}
//                                   />
//                                 </div>
//                               ),
//                               thead: ({ node, ...props }) => (
//                                 <thead
//                                   className="bg-gray-100 dark:bg-gray-800"
//                                   {...props}
//                                 />
//                               ),
//                               tbody: ({ node, ...props }) => (
//                                 <tbody
//                                   className="divide-y divide-gray-200 dark:divide-gray-700"
//                                   {...props}
//                                 />
//                               ),
//                               tr: ({ node, ...props }) => (
//                                 <tr
//                                   className="border-b border-gray-200 dark:border-gray-700"
//                                   {...props}
//                                 />
//                               ),
//                               th: ({ node, ...props }) => (
//                                 <th
//                                   className="px-4 py-2 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
//                                   {...props}
//                                 />
//                               ),
//                               td: ({ node, ...props }) => (
//                                 <td
//                                   className="px-4 py-2 text-sm text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600"
//                                   {...props}
//                                 />
//                               ),
//                             }}
//                           >
//                             {msg.content || ""}
//                           </ReactMarkdown>

//                           {/* Display Images for Search Results */}
//                           {msg.isSearch &&
//                             msg.images &&
//                             msg.images.length > 0 && (
//                               <div className="mt-4">
//                                 <h4 className="text-sm font-semibold mb-2 text-gray-300">
//                                   Related Images:
//                                 </h4>
//                                 <div className="flex items-center flex-wrap gap-4">
//                                   {msg.images.slice(0, 6).map((img, idx) => (
//                                     <a
//                                       key={idx}
//                                       href={img.origin_url || img.image_url}
//                                       target="_blank"
//                                       rel="noopener noreferrer"
//                                       className="block"
//                                     >
//                                       <img
//                                         src={img.image_url}
//                                         alt={img.title || "Search result"}
//                                         className="w-auto h-44 object-cover  border border-zinc-700 rounded-lg hover:opacity-80 transition-opacity"
//                                         loading="lazy"
//                                       />
//                                     </a>
//                                   ))}
//                                 </div>
//                               </div>
//                             )}
//                         </div>
//                       ) : (
//                         <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                           {msg.content}
//                         </div>
//                       )}
//                     </div>

//                     {msg.role === "ai" && msg.model && !msg.streaming && (
//                       <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
//                         <ModelBadge modelId={msg.model} />

//                         {msg.usage && (
//                           <span
//                             className="appearance-none text-xs px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800"
//                           >
//                             Tokens:{" "}
//                             {msg.usage.total_tokens || msg.usage.totalTokens}
//                           </span>
//                         )}
//                       </div>
//                     )}

//                     <div
//                       className={`flex gap-3 mt-2 ${
//                         msg.role === "user" ? "justify-end" : "justify-start"
//                       }`}
//                     >
//                       {msg.role === "user" && (
//                         <>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}

//                       {!isTyping && msg.role === "ai" && (
//                         <>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleLike(msg.id)}
//                             title="Like response"
//                           >
//                             <ThumbsUp
//                               size={16}
//                               className={
//                                 msg.liked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleDislike(msg.id)}
//                             title="Dislike response"
//                           >
//                             <ThumbsDown
//                               size={16}
//                               className={
//                                 msg.disliked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleShare(msg)}
//                             title="Share message"
//                           >
//                             <Share2
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}
//                     </div>

//                     {isTyping &&
//                       idx === messages.length - 1 &&
//                       msg.role === "ai" &&
//                       msg.streaming && (
//                         <div className="mt-2">
//                           {!searchMode ? (
//                             <div className="flex space-x-2">
//                               <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                               <div
//                                 className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                                 style={{ animationDelay: "0.2s" }}
//                               ></div>
//                               <div
//                                 className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                                 style={{ animationDelay: "0.4s" }}
//                               ></div>
//                             </div>
//                           ) : (
//                             <div className="text-gray-500 dark:text-gray-400  animate-pulse">
//                               Searching...
//                             </div>
//                           )}
//                         </div>
//                       )}
//                   </div>
//                 </div>
//               </div>
//             ))}
//             {isTyping &&
//               messages.length > 0 &&
//               messages[messages.length - 1].role === "user" && (
//                 <div className="flex justify-start">
//                   <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
//                     <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     </div>
//                     <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
//                       <div className="flex space-x-2">
//                         <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.2s" }}
//                         ></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.4s" }}
//                         ></div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}

//             {!shouldAutoScroll && messages.length > 0 && (
//               <div className="absolute bottom-20 md:bottom-34 left-[50%]">
//                 <button
//                   onClick={scrollToBottom}
//                   className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
//                   title="Scroll to bottom"
//                 >
//                   <ArrowDown size={20} />
//                 </button>
//               </div>
//             )}

//             <div ref={messagesEndRef} />
//           </main>

//           {/* Input Area */}
//           <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl">
//             <div className="flex gap-2 items-center">
//               <textarea
//                 ref={(el) => {
//                   inputRef.current = el;
//                   textareaRef.current = el;
//                 }}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 rows={1}
//                 className="w-full relative p-2 md:p-0 resize-none focus:outline-none text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all"
//                 placeholder={
//                   isTyping
//                     ? searchMode
//                       ? "Searching the web..."
//                       : "AI is responding..."
//                     : searchMode
//                     ? "Search the web..."
//                     : "Ask anything..."
//                 }
//                 style={{
//                   minHeight: isMobile ? "48px" : "56px",
//                   maxHeight: "200px",
//                 }}
//                 disabled={isTyping}
//               />
//             </div>
//             <div className="flex mt-2 items-center justify-between gap-3">
//               <div className="flex items-center gap-2">
//                 <motion.label
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
//                 >
//                   <Paperclip
//                     size={18}
//                     className="text-gray-600 -rotate-45 dark:text-zinc-300"
//                   />
//                   <input type="file" className="hidden" ref={fileInputRef} />
//                 </motion.label>

//                 <button
//                   onClick={() => setSearchMode(!searchMode)}
//                   className={`flex cursor-pointer items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full font-medium transition-all duration-200 ${
//                     searchMode
//                       ? "bg-blue-600 text-white hover:bg-blue-700"
//                       : "bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-zinc-300 hover:shadow-lg"
//                   }`}
//                   title={
//                     searchMode ? "Switch to AI Chat" : "Switch to Web Search"
//                   }
//                 >
//                   <Globe size={18} />
//                   <span className="hidden sm:inline">Search</span>
//                 </button>

//                 <ModelSelectorDropdown
//                   agent={searchMode ? "search" : "chat"}
//                   onModelSelect={handleModelSelect}
//                   onUpgradeRequest={() => setUpgradeModalOpen(true)}
//                 />
//               </div>

//               <div className="flex items-center gap-3 md:gap-4">
//                 <div className="flex items-center">
//                   {isTyping ? (
//                     <button
//                       onClick={handleStop}
//                       className="flex items-center shadow-lg gap-2 px-3 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-full transition-colors text-sm"
//                     >
//                       <CircleStop size={18} />
//                     </button>
//                   ) : (
//                     <button
//                       onClick={handleSend}
//                       disabled={!input.trim()}
//                       className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
//                         input.trim()
//                           ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer text-white"
//                           : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                       }`}
//                     >
//                       <ArrowUpFromDot
//                         className="rotate-90"
//                         size={isMobile ? 16 : 20}
//                       />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// import { useState, useRef, useEffect } from "react";
// import {
//   Copy,
//   Check,
//   X,
//   CircleStop,
//   ArrowDown,
//   Play,
//   Paperclip,
//   ArrowUpFromDot,
//   ThumbsUp,
//   ThumbsDown,
//   Share2,
//   CircleFadingPlus,
//   Globe,
// } from "lucide-react";
// import { useLocation, useNavigate, useParams } from "react-router-dom";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
// import Layout from "../layout/layout";
// import Logo from "../components/globalComponents/Logo";
// import { useSelector } from "react-redux";
// import { Helmet } from "react-helmet";
// import AppSideBar from "../components/globalComponents/AppSideBar";
// import CustomAvatar from "../components/globalComponents/CustomAvatar";
// import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
// import { motion } from "framer-motion";
// import UpgradePopup from "../components/modals/UpgradePopup";
// import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
// import { DropdownMenu } from "../components/globalComponents/Dropdown";
// import axios from "axios";
// import SourceSlider from "../components/ChatAsistantComponent/SourceSlider";

// export default function ChatAssistant() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { sessionId } = useParams();
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const { user } = useSelector((state) => state.auth);

//   // State management
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [error, setError] = useState(null);
//   const [copiedCode, setCopiedCode] = useState(null);
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
//   const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
//   const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
//   const [currentSessionId, setCurrentSessionId] = useState(sessionId || null);
//   const [selectedModel, setSelectedModel] = useState("deepseek/deepseek-r1");
//   const [searchMode, setSearchMode] = useState(false);
//   const [htmlPreview, setHtmlPreview] = useState({
//     isOpen: false,
//     content: "",
//     title: "HTML Preview",
//     activeTab: "Preview",
//     viewportSize: "Desktop",
//   });

//   // Refs
//   const previewIframeRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const messagesEndRef = useRef(null);
//   const messagesContainerRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   // Load existing session messages
//   useEffect(() => {
//     if (sessionId && user) {
//       loadSessionMessages(sessionId);
//     }
//   }, [sessionId, user]);

//   const loadSessionMessages = async (sid) => {
//     try {
//       const response = await fetch(`${apiURL}/api/chat-sessions/${sid}`, {
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//       });

//       if (response.ok) {
//         const data = await response.json();
//         const formattedMessages = data.messages.map((msg) => {
//           // Enhanced search message detection
//           const hasValidSearchData =
//             msg.searchData &&
//             ((Array.isArray(msg.searchData.sources) &&
//               msg.searchData.sources.length > 0) ||
//               (Array.isArray(msg.searchData.images) &&
//                 msg.searchData.images.length > 0) ||
//               (Array.isArray(msg.searchData.videos) &&
//                 msg.searchData.videos.length > 0));

//           const isSearchMessage =
//             msg.role === "search" ||
//             msg.model === "sonar" ||
//             msg.model === "perplexity/sonar" ||
//             (msg.model && msg.model.includes("perplexity")) ||
//             hasValidSearchData;

//           return {
//             id: msg._id,
//             role:
//               msg.role === "assistant" || msg.role === "search"
//                 ? "ai"
//                 : msg.role,
//             content: msg.content || "",
//             model: msg.model,
//             usage: msg.usage,
//             sources: msg.searchData?.sources || [],
//             images: msg.searchData?.images || [],
//             videos: msg.searchData?.videos || [],
//             timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
//               hour: "2-digit",
//               minute: "2-digit",
//             }),
//             isSearch: isSearchMessage,
//           };
//         });

//         console.log("Loaded messages:", formattedMessages);
//         setMessages(formattedMessages);
//       }
//     } catch (error) {
//       console.error("Failed to load session messages:", error);
//     }
//   };

//   // Check if user is at bottom of chat
//   const isAtBottom = () => {
//     if (!messagesContainerRef.current) return true;
//     const container = messagesContainerRef.current;
//     const threshold = 100;
//     return (
//       container.scrollTop + container.clientHeight >=
//       container.scrollHeight - threshold
//     );
//   };

//   // Handle scroll events
//   const handleScroll = () => {
//     setShouldAutoScroll(isAtBottom());
//   };

//   // Model selection handler
//   const handleModelSelect = (modelId) => {
//     setSelectedModel(modelId);
//   };

//   // Auto-resize textarea
//   useEffect(() => {
//     const textarea = textareaRef.current;
//     if (textarea) {
//       textarea.style.height = "auto";
//       const newHeight = Math.min(textarea.scrollHeight, 200);
//       textarea.style.height = `${newHeight}px`;
//     }
//   }, [input]);

//   // Responsive layout
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobile(mobile);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   // Auto-scroll logic
//   useEffect(() => {
//     if (
//       shouldAutoScroll ||
//       (messages.length > 0 && messages[messages.length - 1]?.role === "user")
//     ) {
//       messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     }
//   }, [messages, shouldAutoScroll]);

//   // Focus input on load
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

// useEffect(() => {
//   const { state } = location;

//   if (state?.prompt && state?.autoStart && !promptHandled.current) {
//     promptHandled.current = true;

//     // Store values before clearing state
//     const prompt = state.prompt;
//     const mode = state.mode;

//     // Clear state immediately
//     window.history.replaceState({}, document.title);

//     // Set search mode
//     if (mode === "search") {
//       setSearchMode(true);
//     }

//     // Call API with stored values
//     setTimeout(() => {
//       console.log("Auto-starting with prompt:", prompt);
//       if (mode === "search") {
//         fetchSearchResponse(prompt);
//       } else {
//         fetchAIResponse(prompt);
//       }
//     }, 100);
//   }
// }, []); // Empty array - run only once on mount
//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       abortControllerRef.current?.abort();
//     };
//   }, []);

//   // Message action handlers
//   const handleCopy = (text) => {
//     navigator.clipboard.writeText(text).catch(console.error);
//   };

//   const handleLike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, liked: !msg.liked, disliked: false }
//           : msg
//       )
//     );
//   };

//   const handleDislike = (messageId) => {
//     setMessages((prev) =>
//       prev.map((msg) =>
//         msg.id === messageId
//           ? { ...msg, disliked: !msg.disliked, liked: false }
//           : msg
//       )
//     );
//   };

//   const handleShare = (message) => {
//     if (navigator.share) {
//       navigator
//         .share({
//           title: "AI Response",
//           text: message.content,
//           url: window.location.href,
//         })
//         .catch(console.error);
//     } else {
//       handleCopy(message.content);
//     }
//   };

//   // HTML Preview functions
//   const runHtmlCode = (code, language = "html") => {
//     let fullHtml = code;

//     if (
//       language === "html" &&
//       !code.trim().toLowerCase().startsWith("<!doctype html>") &&
//       !code.includes("<html>") &&
//       !code.includes("<head>")
//     ) {
//       fullHtml = `<!DOCTYPE html>
// <html>
// <head>
//   <meta charset="UTF-8">
//   <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   <title>HTML Preview</title>
//   <style>
//     body {
//       font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
//       line-height: 1.6;
//       padding: 20px;
//       max-width: 100%;
//       margin: 0 auto;
//       background-color: #f8f9fa;
//     }
//     .container {
//       max-width: 1200px;
//       margin: 0 auto;
//     }
//   </style>
// </head>
// <body>
//   <div class="container">
//     ${code}
//   </div>
// </body>
// </html>`;
//     }

//     setHtmlPreview({
//       isOpen: true,
//       content: fullHtml,
//       title: "HTML Preview",
//       activeTab: "Preview",
//       viewportSize: "Desktop",
//     });
//   };

//   const closeHtmlPreview = () => {
//     setHtmlPreview((prev) => ({ ...prev, isOpen: false }));
//   };

//   const downloadHtml = () => {
//     const blob = new Blob([htmlPreview.content], { type: "text/html" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "preview.html";
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   const reloadPreview = () => {
//     if (previewIframeRef.current) {
//       previewIframeRef.current.contentWindow.location.reload();
//     }
//   };

//   // Fetch AI Response (Regular Chat)
//   const fetchAIResponse = async (userPrompt) => {
//     try {
//       setIsTyping(true);
//       abortControllerRef.current = new AbortController();

//       const tempUserMessageId = `user-${Date.now()}`;
//       const tempAiMessageId = `ai-${Date.now()}`;

//       setMessages((prev) => [
//         ...prev,
//         {
//           id: tempUserMessageId,
//           role: "user",
//           content: userPrompt,
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//         },
//         {
//           id: tempAiMessageId,
//           role: "ai",
//           content: "",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           streaming: true,
//           isSearch: false,
//         },
//       ]);

//       const response = await fetch(`${apiURL}/api/chatResponse`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("token")}`,
//         },
//         body: JSON.stringify({
//           prompt: userPrompt,
//           stream: true,
//           model: selectedModel,
//           userId: user ? user._id : null,
//           sessionId: currentSessionId,
//         }),
//         signal: abortControllerRef.current.signal,
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       if (!response.body) {
//         throw new Error("ReadableStream not supported in this browser.");
//       }

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";
//       let fullContent = "";
//       let newSessionId = currentSessionId;

//       try {
//         while (true) {
//           const { done, value } = await reader.read();

//           if (done) {
//             console.log("Stream completed");
//             break;
//           }

//           buffer += decoder.decode(value, { stream: true });
//           const lines = buffer.split("\n");
//           buffer = lines.pop() || "";

//           for (const line of lines) {
//             const trimmedLine = line.trim();
//             if (!trimmedLine || trimmedLine.startsWith(":")) continue;

//             if (trimmedLine.startsWith("data: ")) {
//               const dataString = trimmedLine.slice(6).trim();

//               if (!dataString || dataString === "[DONE]") continue;

//               try {
//                 const data = JSON.parse(dataString);

//                 if (
//                   data.type === "session" &&
//                   data.sessionId &&
//                   !currentSessionId
//                 ) {
//                   newSessionId = data.sessionId;
//                   setCurrentSessionId(data.sessionId);
//                   window.history.replaceState(
//                     null,
//                     "",
//                     `/chatbot/${data.sessionId}`
//                   );
//                 }

//                 if (data.type === "content" && data.content) {
//                   fullContent += data.content;
//                   setMessages((prev) =>
//                     prev.map((msg) =>
//                       msg.id === tempAiMessageId
//                         ? { ...msg, content: fullContent }
//                         : msg
//                     )
//                   );
//                 }

//                 if (data.type === "done") {
//                   setIsTyping(false);
//                   setMessages((prev) =>
//                     prev.map((msg) =>
//                       msg.id === tempAiMessageId
//                         ? {
//                             ...msg,
//                             streaming: false,
//                             model: selectedModel,
//                             usage: data.usage,
//                           }
//                         : msg
//                     )
//                   );

//                   if (newSessionId) {
//                     loadSessionMessages(newSessionId);
//                   }
//                   return;
//                 }
//               } catch (parseError) {
//                 console.error("Error parsing JSON:", parseError);
//               }
//             }
//           }
//         }
//       } finally {
//         reader.releaseLock();
//       }
//     } catch (error) {
//       console.error("Failed to fetch AI response:", error);

//       if (error.name === "AbortError") return;

//       const errorMessage = error.message.includes("fetch")
//         ? "Network error. Please check your connection and try again."
//         : "Server is busy. Please try again later.";

//       setError(errorMessage);
//       setIsTyping(false);

//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//                 ...msg,
//                 content: errorMessage,
//                 streaming: false,
//                 isError: true,
//               }
//             : msg
//         )
//       );
//     } finally {
//       abortControllerRef.current = null;
//     }
//   };

//   // Fetch Web Search Response (Perplexity)
//   const fetchSearchResponse = async (userPrompt) => {
//     try {
//       setIsTyping(true);
//       abortControllerRef.current = new AbortController();

//       const tempUserMessageId = `user-${Date.now()}`;
//       const tempAiMessageId = `ai-${Date.now()}`;

//       setMessages((prev) => [
//         ...prev,
//         {
//           id: tempUserMessageId,
//           role: "user",
//           content: userPrompt,
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//         },
//         {
//           id: tempAiMessageId,
//           role: "ai",
//           content: "",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           streaming: true,
//           isSearch: true,
//           sources: [],
//           images: [],
//           videos: [],
//         },
//       ]);

//       const response = await axios.post(
//         `${apiURL}/api/web-search/search`,
//         {
//           query: userPrompt,
//           userId: user ? user._id : null,
//           sessionId: currentSessionId,
//           model: "sonar",
//           maxResults: 5,
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("token")}`,
//           },
//           signal: abortControllerRef.current.signal,
//         }
//       );

//       console.log("Search Response:", response.data);

//       const data = response.data;

//       if (data.success && data.data) {
//         const result = data.data;

//         setMessages((prev) =>
//           prev.map((msg) =>
//             msg.id === tempAiMessageId
//               ? {
//                   ...msg,
//                   content: result.answer || "No answer found",
//                   streaming: false,
//                   sources: result.sources || [],
//                   images: result.images || [],
//                   videos: result.videos || [],
//                   model: result.model || "sonar",
//                   usage: result.usage,
//                   isSearch: true, // Explicitly set to true
//                 }
//               : msg
//           )
//         );

//         setIsTyping(false);

//         // Update session ID and reload if new session created
//         if (result.sessionId && result.sessionId !== currentSessionId) {
//           setCurrentSessionId(result.sessionId);
//           window.history.replaceState(null, "", `/chatbot/${result.sessionId}`);
//           // Reload to get proper message IDs from database
//           setTimeout(() => {
//             loadSessionMessages(result.sessionId);
//           }, 500);
//         }
//       } else {
//         throw new Error(data.error || "Invalid response format");
//       }
//     } catch (error) {
//       console.error("Failed to fetch search response:", error);

//       if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
//         return;
//       }

//       const errorMessage =
//         error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message.includes("network")
//           ? "Network error. Please check your connection and try again."
//           : "Search failed. Please try again later.";

//       setError(errorMessage);
//       setIsTyping(false);

//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//                 ...msg,
//                 content: errorMessage,
//                 streaming: false,
//                 isError: true,
//               }
//             : msg
//         )
//       );
//     } finally {
//       abortControllerRef.current = null;
//     }
//   };

//   const handleUserMessage = async (userMessage) => {
//     if (!userMessage.trim()) return;

//     if (isTyping) {
//       console.log("Already processing a message, please wait...");
//       return;
//     }

//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }

//     setShouldAutoScroll(true);
//     setError(null);

//     if (searchMode) {
//       await fetchSearchResponse(userMessage);
//     } else {
//       await fetchAIResponse(userMessage);
//     }
//   };

//   const handleSend = () => {
//     if (!user) {
//       navigate("/login");
//       return;
//     }

//     if (!input.trim() || isTyping) return;

//     const userMessage = input.trim();
//     setInput("");

//     setTimeout(() => {
//       handleUserMessage(userMessage);
//     }, 0);
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleStop = () => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       setIsTyping(false);
//       setMessages((prev) =>
//         prev.map((msg) =>
//           msg.streaming
//             ? {
//                 ...msg,
//                 content: msg.content + "\n\n*Response stopped by user*",
//                 streaming: false,
//               }
//             : msg
//         )
//       );
//     }
//   };

//   const handleNewChat = () => {
//     abortControllerRef.current?.abort();
//     setCurrentSessionId(null);
//     setMessages([]);
//     setError(null);
//     setIsTyping(false);
//     setShouldAutoScroll(true);
//     navigate("/chatbot");
//   };

//   const copyToClipboard = async (text, id) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedCode(id);
//       setTimeout(() => setCopiedCode(null), 2000);
//     } catch (error) {
//       console.error("Failed to copy:", error);
//     }
//   };

//   const scrollToBottom = () => {
//     setShouldAutoScroll(true);
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   // Markdown components
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const isHtml = language === "html" || language === "htm";

//       if (inline) {
//         return (
//           <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
//             <span className="text-xs font-mono text-gray-400 break-words">
//               {language || "code"}
//             </span>
//             <div className="flex gap-1 self-start sm:self-auto">
//               {isHtml && (
//                 <button
//                   onClick={() => runHtmlCode(code, language)}
//                   className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full cursor-pointer hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
//                   title="Run HTML"
//                 >
//                   Run
//                   <Play size={14} />
//                 </button>
//               )}
//               <button
//                 onClick={() => copyToClipboard(code, code)}
//                 className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
//                 title="Copy code"
//               >
//                 {copiedCode === code ? (
//                   <Check size={16} className="text-green-400" />
//                 ) : (
//                   <Copy size={16} />
//                 )}
//               </button>
//             </div>
//           </div>

//           <div className="overflow-x-auto">
//             <SyntaxHighlighter
//               language={language}
//               style={vscDarkPlus}
//               customStyle={{
//                 margin: 0,
//                 padding: "1rem",
//                 borderRadius: 0,
//                 background: "#000000",
//                 fontSize: "0.8rem",
//                 minWidth: "100%",
//               }}
//               wrapLongLines={true}
//             >
//               {code}
//             </SyntaxHighlighter>
//           </div>
//         </div>
//       );
//     },
//   };

//   // ModelBadge component
//   function ModelBadge({ modelId, showLogo = true, className = "" }) {
//     const modelData = {
//       "anthropic/claude-3.7-sonnet": {
//         name: "Claude Sonnet 3.7",
//         logo: "/assets/AiProvidersIcons/claude.png",
//         provider: "Anthropic",
//       },
//       "anthropic/claude-sonnet-4.5": {
//         name: "Claude Sonnet 4.5",
//         logo: "/assets/AiProvidersIcons/claude.png",
//         provider: "Anthropic",
//       },
//       "anthropic/claude-sonnet-4": {
//         name: "Claude Sonnet 4",
//         logo: "/assets/AiProvidersIcons/claude.png",
//         provider: "Anthropic",
//       },
//       "openai/gpt-5": {
//         name: "GPT-5",
//         logo: "/assets/AiProvidersIcons/openaidark.png",
//         provider: "OpenAI",
//       },
//       "google/gemini-2.5-pro": {
//         name: "Gemini 2.5 Pro",
//         logo: "/assets/AiProvidersIcons/gemini.png",
//         provider: "Google",
//       },
//       "perplexity/sonar": {
//         name: "Sonar",
//         logo: "/assets/AiProvidersIcons/perplexity.png",
//         provider: "Perplexity",
//       },
//       "deepseek/deepseek-r1": {
//         name: "DeepSeek R1",
//         logo: "/assets/AiProvidersIcons/deepseek.png",
//         provider: "DeepSeek",
//       },
//       sonar: {
//         name: "Sonar",
//         logo: "/assets/AiProvidersIcons/perplexity.png",
//         provider: "Perplexity",
//       },
//     };

//     const data = modelData[modelId] || {
//       name: modelId.split("/").pop() || modelId,
//       logo: null,
//       provider: "Unknown",
//     };

//     return (
//       <div
//         className={`flex items-center gap-1.5 text-xs appearance-none px-4 py-3 shadow-lg rounded-full
//                       text-gray-900 dark:text-zinc-300 font-medium
//                      bg-gray-50 dark:bg-zinc-800 ${className}`}
//       >
//         {showLogo && data.logo && (
//           <img
//             src={data.logo}
//             alt={data.provider}
//             className="w-5 h-5 object-contain"
//           />
//         )}
//         <span>{data.name}</span>
//       </div>
//     );
//   }

//   return (
//     <>
//       <AppSideBar defaultTab="chats" />
//       <Helmet>
//         <title>Chat Assistant - Devplex</title>
//       </Helmet>

//       {upgradeModalOpen && (
//         <UpgradePopup
//           isOpen={upgradeModalOpen}
//           onClose={() => setUpgradeModalOpen(false)}
//           button="model"
//         />
//       )}

//       {/* HTML Preview Modal */}
//       {htmlPreview.isOpen && (
//         <div className="fixed inset-0 z-50 flex flex-col bg-black">
//           <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
//             <div className="flex items-center space-x-4">
//               <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
//                 {["Preview", "Code"].map((tab) => (
//                   <button
//                     key={tab}
//                     className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
//                       htmlPreview.activeTab === tab
//                         ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 shadow-sm"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
//                     }
//                   >
//                     {tab}
//                   </button>
//                 ))}
//               </div>

//               <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
//                 {["Mobile", "Tablet", "Desktop"].map((size) => (
//                   <button
//                     key={size}
//                     className={`px-3 py-1 text-xs rounded-md transition-colors ${
//                       htmlPreview.viewportSize === size
//                         ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
//                         : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
//                     }`}
//                     onClick={() =>
//                       setHtmlPreview((prev) => ({
//                         ...prev,
//                         viewportSize: size,
//                       }))
//                     }
//                   >
//                     {size}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={downloadHtml}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Download HTML"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={reloadPreview}
//                 className="p-2 text-gray-600 dark:text-zinc-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 title="Reload Preview"
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-5 w-5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//                   />
//                 </svg>
//               </button>

//               <button
//                 onClick={closeHtmlPreview}
//                 className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//                 aria-label="Close preview"
//               >
//                 <X size={20} />
//               </button>
//             </div>
//           </div>

//           <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-zinc-800">
//             {htmlPreview.activeTab === "Preview" && (
//               <div className="h-full flex items-center justify-center p-4">
//                 <div
//                   className={`bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300 ${
//                     htmlPreview.viewportSize === "Mobile"
//                       ? "w-full max-w-md h-[80vh]"
//                       : htmlPreview.viewportSize === "Tablet"
//                       ? "w-full max-w-2xl h-[80vh]"
//                       : "w-full h-full"
//                   }`}
//                 >
//                   <iframe
//                     ref={previewIframeRef}
//                     srcDoc={htmlPreview.content}
//                     title="HTML Preview"
//                     className="w-full h-full border-0"
//                     sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
//                   />
//                 </div>
//               </div>
//             )}

//             {htmlPreview.activeTab === "Code" && (
//               <div className="h-full bg-zinc-900 p-6 overflow-auto">
//                 <SyntaxHighlighter
//                   language="html"
//                   style={vscDarkPlus}
//                   customStyle={{
//                     background: "transparent",
//                     padding: 0,
//                     fontSize: "0.9rem",
//                   }}
//                   wrapLongLines={false}
//                 >
//                   {htmlPreview.content}
//                 </SyntaxHighlighter>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Main Chat Interface */}
//       <div className="fixed w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//         <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
//           {/* Header */}
//           <div className="flex items-center bg-gray-100 dark:bg-zinc-900 p-2 rounded-full justify-between mb-2">
//             <button
//               onClick={handleNewChat}
//               className="flex items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800 transition-all duration-200 hover:shadow-lg"
//             >
//               <CircleFadingPlus size={18} />
//               <span className="hidden sm:inline">New Chat</span>
//             </button>

//             <div className="flex items-center gap-2">
//               <TokenCounter />
//               <DropdownMenu username={user?.name} />
//             </div>
//           </div>

//           {/* Messages Area */}
//           <main
//             ref={messagesContainerRef}
//             onScroll={handleScroll}
//             className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black"
//           >
//             {messages.length === 0 && (
//               <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
//                 <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
//                   <Logo width={32} height={22} />
//                 </div>
//                 <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
//                   How can I help you today?
//                 </h2>
//                 <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
//                   {searchMode
//                     ? "Search the web for real-time information and answers"
//                     : "Ask me anything about coding, debugging, or tech concepts"}
//                 </p>
//                 <div className="flex flex-wrap justify-center gap-2 max-w-md">
//                   {(searchMode
//                     ? [
//                         "Latest AI news",
//                         "Best React practices 2025",
//                         "Node.js performance tips",
//                         "Web development trends",
//                       ]
//                     : [
//                         "Explain React hooks",
//                         "How to fix this error?",
//                         "Python best practices",
//                         "CSS layout tips",
//                       ]
//                   ).map((suggestion, i) => (
//                     <button
//                       key={i}
//                       onClick={() => setInput(suggestion)}
//                       className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
//                       disabled={isTyping}
//                     >
//                       {suggestion}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {messages.map((msg, idx) => (
//               <div
//                 key={msg.id || idx}
//                 className={`flex ${
//                   msg.role === "user" ? "justify-end" : "justify-start"
//                 }`}
//               >
//                 <div
//                   className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
//                     msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                   } items-start gap-3 md:gap-4`}
//                 >
//                   <div
//                     className={`flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 ${
//                       msg.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-900/30"
//                         : "bg-gray-100 dark:bg-gray-800"
//                     }`}
//                   >
//                     {msg.role === "user" ? (
//                       user?.name ? (
//                         <CustomAvatar user={user?.name} />
//                       ) : (
//                         <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                           <CustomAvatar user="user" />
//                         </div>
//                       )
//                     ) : (
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     )}
//                   </div>

//                   <div
//                     className={`flex flex-col ${
//                       msg.role === "user" ? "items-end" : "items-start"
//                     }`}
//                   >
//                     {/* Display Sources FIRST for Search Results */}
//                     {msg.role === "ai" &&
//                       msg.isSearch &&
//                       msg.sources &&
//                       msg.sources.length > 0 && (
//                         <div className="mb-3 w-full">
//                           <SourceSlider sources={msg.sources} />
//                         </div>
//                       )}

//                     <div
//                       className={`max-w-lg md:max-w-2xl lg:max-w-4xl rounded-xl ${
//                         msg.role === "user"
//                           ? "bg-white px-4 py-3 md:px-8 md:py-3 dark:bg-zinc-800 shadow-sm"
//                           : msg.isError
//                           ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
//                           : "bg-transparent"
//                       } backdrop-blur-sm`}
//                     >
//                       {msg.role === "ai" ? (
//                         <div
//                           className={`prose prose-invert max-w-none text-sm md:text-base ${
//                             msg.isError
//                               ? "text-red-700 dark:text-red-300"
//                               : "text-gray-800 dark:text-gray-200"
//                           }`}
//                         >
//                           <ReactMarkdown
//                             remarkPlugins={[remarkGfm]}
//                             components={{
//                               ...components,
//                               table: ({ node, ...props }) => (
//                                 <div className="overflow-x-auto my-4">
//                                   <table
//                                     className="min-w-full border-collapse border border-gray-300 dark:border-gray-700"
//                                     {...props}
//                                   />
//                                 </div>
//                               ),
//                               thead: ({ node, ...props }) => (
//                                 <thead
//                                   className="bg-gray-100 dark:bg-gray-800"
//                                   {...props}
//                                 />
//                               ),
//                               tbody: ({ node, ...props }) => (
//                                 <tbody
//                                   className="divide-y divide-gray-200 dark:divide-gray-700"
//                                   {...props}
//                                 />
//                               ),
//                               tr: ({ node, ...props }) => (
//                                 <tr
//                                   className="border-b border-gray-200 dark:border-gray-700"
//                                   {...props}
//                                 />
//                               ),
//                               th: ({ node, ...props }) => (
//                                 <th
//                                   className="px-4 py-2 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
//                                   {...props}
//                                 />
//                               ),
//                               td: ({ node, ...props }) => (
//                                 <td
//                                   className="px-4 py-2 text-sm text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600"
//                                   {...props}
//                                 />
//                               ),
//                             }}
//                           >
//                             {msg.content || ""}
//                           </ReactMarkdown>

//                           {/* Display Images for Search Results */}
//                           {msg.isSearch &&
//                             msg.images &&
//                             msg.images.length > 0 && (
//                               <div className="mt-4">
//                                 <h4 className="text-sm font-semibold mb-2 text-gray-300">
//                                   Related Images:
//                                 </h4>
//                                 <div className="flex items-center flex-wrap gap-4">
//                                   {msg.images.slice(0, 6).map((img, idx) => (
//                                     <a
//                                       key={idx}
//                                       href={img.origin_url || img.image_url}
//                                       target="_blank"
//                                       rel="noopener noreferrer"
//                                       className="block"
//                                     >
//                                       <img
//                                         src={img.image_url}
//                                         alt={img.title || "Search result"}
//                                         className="w-auto h-44 object-cover border border-zinc-700 rounded-lg hover:opacity-80 transition-opacity"
//                                         loading="lazy"
//                                       />
//                                     </a>
//                                   ))}
//                                 </div>
//                               </div>
//                             )}
//                         </div>
//                       ) : (
//                         <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                           {msg.content}
//                         </div>
//                       )}
//                     </div>

//                     {msg.role === "ai" && msg.model && !msg.streaming && (
//                       <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
//                         <ModelBadge modelId={msg.model} />

//                         {msg.usage && (
//                           <span
//                             className="appearance-none text-xs px-4 py-3 shadow-lg rounded-full
//                     text-gray-900 dark:text-zinc-300 font-medium
//                    bg-gray-50 dark:bg-zinc-800"
//                           >
//                             Tokens:{" "}
//                             {msg.usage.total_tokens || msg.usage.totalTokens}
//                           </span>
//                         )}
//                       </div>
//                     )}

//                     <div
//                       className={`flex gap-3 mt-2 ${
//                         msg.role === "user" ? "justify-end" : "justify-start"
//                       }`}
//                     >
//                       {msg.role === "user" && (
//                         <>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}

//                       {!isTyping && msg.role === "ai" && (
//                         <>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleCopy(msg.content)}
//                             title="Copy message"
//                           >
//                             <Copy
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleLike(msg.id)}
//                             title="Like response"
//                           >
//                             <ThumbsUp
//                               size={16}
//                               className={
//                                 msg.liked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer transition-colors p-1 rounded"
//                             onClick={() => handleDislike(msg.id)}
//                             title="Dislike response"
//                           >
//                             <ThumbsDown
//                               size={16}
//                               className={
//                                 msg.disliked
//                                   ? "text-gray-300 fill-current"
//                                   : "text-gray-400 dark:hover:text-white hover:text-gray-700"
//                               }
//                             />
//                           </div>
//                           <div
//                             className="cursor-pointer hover:text-white transition-colors p-1 rounded"
//                             onClick={() => handleShare(msg)}
//                             title="Share message"
//                           >
//                             <Share2
//                               size={16}
//                               className="text-gray-400 dark:hover:text-white hover:text-gray-700"
//                             />
//                           </div>
//                         </>
//                       )}
//                     </div>

//                     {isTyping &&
//                       idx === messages.length - 1 &&
//                       msg.role === "ai" &&
//                       msg.streaming && (
//                         <div className="mt-2">
//                           {!searchMode ? (
//                             <div className="flex space-x-2">
//                               <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                               <div
//                                 className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                                 style={{ animationDelay: "0.2s" }}
//                               ></div>
//                               <div
//                                 className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                                 style={{ animationDelay: "0.4s" }}
//                               ></div>
//                             </div>
//                           ) : (
//                             <div className="text-gray-500 dark:text-gray-400 animate-pulse">
//                               Searching...
//                             </div>
//                           )}
//                         </div>
//                       )}
//                   </div>
//                 </div>
//               </div>
//             ))}

//             {isTyping &&
//               messages.length > 0 &&
//               messages[messages.length - 1].role === "user" && (
//                 <div className="flex justify-start">
//                   <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
//                     <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     </div>
//                     <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
//                       <div className="flex space-x-2">
//                         <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.2s" }}
//                         ></div>
//                         <div
//                           className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                           style={{ animationDelay: "0.4s" }}
//                         ></div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}

//             {!shouldAutoScroll && messages.length > 0 && (
//               <div className="absolute bottom-20 md:bottom-34 left-[50%]">
//                 <button
//                   onClick={scrollToBottom}
//                   className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
//                   title="Scroll to bottom"
//                 >
//                   <ArrowDown size={20} />
//                 </button>
//               </div>
//             )}

//             <div ref={messagesEndRef} />
//           </main>

//           {/* Input Area */}
//           <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl">
//             <div className="flex gap-2 items-center">
//               <textarea
//                 ref={(el) => {
//                   inputRef.current = el;
//                   textareaRef.current = el;
//                 }}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 rows={1}
//                 className="w-full relative p-2 md:p-0 resize-none focus:outline-none text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all"
//                 placeholder={
//                   isTyping
//                     ? searchMode
//                       ? "Searching the web..."
//                       : "AI is responding..."
//                     : searchMode
//                     ? "Search the web..."
//                     : "Ask anything..."
//                 }
//                 style={{
//                   minHeight: isMobile ? "48px" : "56px",
//                   maxHeight: "200px",
//                 }}
//                 disabled={isTyping}
//               />
//             </div>
//             <div className="flex mt-2 items-center justify-between gap-3">
//               <div className="flex items-center gap-2">
//                 <motion.label
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
//                 >
//                   <Paperclip
//                     size={18}
//                     className="text-gray-600 -rotate-45 dark:text-zinc-300"
//                   />
//                   <input type="file" className="hidden" ref={fileInputRef} />
//                 </motion.label>

//                 <button
//                   onClick={() => setSearchMode(!searchMode)}
//                   className={`flex cursor-pointer items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full font-medium transition-all duration-200 ${
//                     searchMode
//                       ? "bg-blue-600 text-white hover:bg-blue-700"
//                       : "bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-zinc-300 hover:shadow-lg"
//                   }`}
//                   title={
//                     searchMode ? "Switch to AI Chat" : "Switch to Web Search"
//                   }
//                 >
//                   <Globe size={18} />
//                   <span className="hidden sm:inline">Search</span>
//                 </button>

//                 <ModelSelectorDropdown
//                   agent={searchMode ? "search" : "chat"}
//                   onModelSelect={handleModelSelect}
//                   onUpgradeRequest={() => setUpgradeModalOpen(true)}
//                 />
//               </div>

//               <div className="flex items-center gap-3 md:gap-4">
//                 <div className="flex items-center">
//                   {isTyping ? (
//                     <button
//                       onClick={handleStop}
//                       className="flex items-center shadow-lg gap-2 px-3 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-full transition-colors text-sm"
//                     >
//                       <CircleStop size={18} />
//                     </button>
//                   ) : (
//                     <button
//                       onClick={handleSend}
//                       disabled={!input.trim()}
//                       className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
//                         input.trim()
//                           ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer text-white"
//                           : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                       }`}
//                     >
//                       <ArrowUpFromDot
//                         className="rotate-90"
//                         size={isMobile ? 16 : 20}
//                       />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

import { useState, useRef, useEffect } from "react";
import {
  Copy,
  Check,
  X,
  CircleStop,
  ArrowDown,
  Play,
  Paperclip,
  ArrowUpFromDot,
  ThumbsUp,
  ThumbsDown,
  Share2,
  CircleFadingPlus,
  Globe,
  AlertTriangle,
} from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import Layout from "../layout/layout";
import Logo from "../components/globalComponents/Logo";
import { useSelector } from "react-redux";
import { Helmet } from "react-helmet";
import AppSideBar from "../components/globalComponents/AppSideBar";
import CustomAvatar from "../components/globalComponents/CustomAvatar";
import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
import { motion } from "framer-motion";
import UpgradePopup from "../components/modals/UpgradePopup";
import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
import { DropdownMenu } from "../components/globalComponents/Dropdown";
import axios from "axios";
import SourceSlider from "../components/ChatAsistantComponent/SourceSlider";

// ============================================================================
// COMPONENT: ModelBadge
// Displays model information with logo and name
// ============================================================================
function ModelBadge({ modelId, showLogo = true, className = "" }) {
  const modelData = {
    "anthropic/claude-3.7-sonnet": {
      name: "Claude Sonnet 3.7",
      logo: "/assets/AiProvidersIcons/claude.png",
      provider: "Anthropic",
    },
    "anthropic/claude-sonnet-4.5": {
      name: "Claude Sonnet 4.5",
      logo: "/assets/AiProvidersIcons/claude.png",
      provider: "Anthropic",
    },
    "anthropic/claude-sonnet-4": {
      name: "Claude Sonnet 4",
      logo: "/assets/AiProvidersIcons/claude.png",
      provider: "Anthropic",
    },
    "openai/gpt-5": {
      name: "GPT-5",
      logo: "/assets/AiProvidersIcons/openaidark.png",
      provider: "OpenAI",
    },
    "google/gemini-2.5-pro": {
      name: "Gemini 2.5 Pro",
      logo: "/assets/AiProvidersIcons/gemini.png",
      provider: "Google",
    },
    "perplexity/sonar": {
      name: "Perplexity Sonar",
      logo: "/assets/AiProvidersIcons/perplexity.png",
      provider: "Perplexity",
    },
    "deepseek/deepseek-r1": {
      name: "DeepSeek R1",
      logo: "/assets/AiProvidersIcons/deepseek.png",
      provider: "DeepSeek",
    },
    sonar: {
      name: "Perplexity Sonar",
      logo: "/assets/AiProvidersIcons/perplexity.png",
      provider: "Perplexity",
    },
  };

  const data = modelData[modelId] || {
    name: modelId.split("/").pop() || modelId,
    logo: null,
    provider: "Unknown",
  };

  return (
    <div
      className={`flex items-center gap-1.5 text-xs appearance-none px-4 py-3 shadow-lg rounded-full
                  text-gray-900 dark:text-zinc-300 font-medium
                 bg-gray-50 dark:bg-zinc-800 ${className}`}
    >
      {showLogo && data.logo && (
        <img
          src={data.logo}
          alt={data.provider}
          className="w-5 h-5 object-contain"
        />
      )}
      <span>{data.name}</span>
    </div>
  );
}

// ============================================================================
// COMPONENT: CodeBlock
// Custom code block with syntax highlighting and copy/run functionality
// ============================================================================
function CodeBlock({
  node,
  inline,
  className,
  children,
  copiedCode,
  onCopy,
  onRun,
}) {
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "";
  const code = String(children).replace(/\n$/, "");
  const isHtml = language === "html" || language === "htm";

  if (inline) {
    return (
      <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
        {children}
      </code>
    );
  }

  return (
    <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
        <span className="text-xs font-mono text-gray-400 break-words">
          {language || "code"}
        </span>
        <div className="flex gap-1 self-start sm:self-auto">
          {isHtml && (
            <button
              onClick={() => onRun(code, language)}
              className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full cursor-pointer hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
              title="Run HTML"
            >
              Run
              <Play size={14} />
            </button>
          )}
          <button
            onClick={() => onCopy(code, code)}
            className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
            title="Copy code"
          >
            {copiedCode === code ? (
              <Check size={16} className="text-green-400" />
            ) : (
              <Copy size={16} />
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: "1rem",
            borderRadius: 0,
            background: "#000000",
            fontSize: "0.8rem",
            minWidth: "100%",
          }}
          wrapLongLines={true}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: MessageActions
// Action buttons for messages (copy, like, dislike, share)
// ============================================================================
function MessageActions({
  message,
  isTyping,
  onCopy,
  onLike,
  onDislike,
  onShare,
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex gap-3 mt-2 justify-end">
        <div
          className="cursor-pointer hover:text-white transition-colors p-1 rounded"
          onClick={() => onCopy(message.content)}
          title="Copy message"
        >
          <Copy
            size={16}
            className="text-gray-400 dark:hover:text-white hover:text-gray-700"
          />
        </div>
      </div>
    );
  }

  if (isTyping) return null;

  return (
    <div className="flex gap-3 mt-2 justify-start">
      <div
        className="cursor-pointer hover:text-white transition-colors p-1 rounded"
        onClick={() => onCopy(message.content)}
        title="Copy message"
      >
        <Copy
          size={16}
          className="text-gray-400 dark:hover:text-white hover:text-gray-700"
        />
      </div>
      <div
        className="cursor-pointer transition-colors p-1 rounded"
        onClick={() => onLike(message.id)}
        title="Like response"
      >
        <ThumbsUp
          size={16}
          className={
            message.liked
              ? "text-gray-300 fill-current"
              : "text-gray-400 dark:hover:text-white hover:text-gray-700"
          }
        />
      </div>
      <div
        className="cursor-pointer transition-colors p-1 rounded"
        onClick={() => onDislike(message.id)}
        title="Dislike response"
      >
        <ThumbsDown
          size={16}
          className={
            message.disliked
              ? "text-gray-300 fill-current"
              : "text-gray-400 dark:hover:text-white hover:text-gray-700"
          }
        />
      </div>
      <div
        className="cursor-pointer hover:text-white transition-colors p-1 rounded"
        onClick={() => onShare(message)}
        title="Share message"
      >
        <Share2
          size={16}
          className="text-gray-400 dark:hover:text-white hover:text-gray-700"
        />
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: TypingIndicator
// Animated typing indicator for AI responses
// ============================================================================
function TypingIndicator({ searchMode }) {
  if (searchMode) {
    return (
      <div className="text-gray-500 dark:text-gray-400 animate-pulse">
        Searching...
      </div>
    );
  }

  return (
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
  );
}

// ============================================================================
// COMPONENT: EmptyState
// Initial screen shown when no messages exist
// ============================================================================
function EmptyState({ searchMode, isTyping, onSuggestionClick }) {
  const suggestions = searchMode
    ? [
        "Latest AI news",
        "Best React practices 2025",
        "Node.js performance tips",
        "Web development trends",
      ]
    : [
        "Explain React hooks",
        "How to fix this error?",
        "Python best practices",
        "CSS layout tips",
      ];

  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
        <Logo width={32} height={22} />
      </div>
      <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
        How can I help you today?
      </h2>
      <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
        {searchMode
          ? "Search the web for real-time information and answers"
          : "Ask me anything about coding, debugging, or tech concepts"}
      </p>
      <div className="flex flex-wrap justify-center gap-2 max-w-md">
        {suggestions.map((suggestion, i) => (
          <button
            key={i}
            onClick={() => onSuggestionClick(suggestion)}
            className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
            disabled={isTyping}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: MessageAvatar
// Displays user or AI avatar
// ============================================================================
function MessageAvatar({ role, user }) {
  if (role === "user") {
    return (
      <div className="flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 bg-blue-100 dark:bg-blue-900/30">
        {user?.name ? (
          <CustomAvatar user={user?.name} />
        ) : (
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
            <CustomAvatar user="user" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 bg-gray-100 dark:bg-gray-800">
      <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
        <Logo />
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: SearchImages
// Displays related images from search results
// ============================================================================
function SearchImages({ images }) {
  if (!images || images.length === 0) return null;

  return (
    <div className="mt-4">
      <h4 className="text-sm font-semibold mb-2 text-gray-300">
        Related Images:
      </h4>
      <div className="flex items-center flex-wrap gap-4">
        {images.slice(0, 6).map((img, idx) => (
          <a
            key={idx}
            href={img.origin_url || img.image_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <img
              src={img.image_url}
              alt={img.title || "Search result"}
              className="w-auto h-44 object-cover border border-zinc-700 rounded-lg hover:opacity-80 transition-opacity"
              loading="lazy"
            />
          </a>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: HtmlPreviewModal
// Modal for previewing HTML code with tabs and viewport controls
// ============================================================================
function HtmlPreviewModal({
  htmlPreview,
  previewIframeRef,
  onClose,
  onDownload,
  onReload,
  onTabChange,
  onViewportChange,
}) {
  if (!htmlPreview.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="flex items-center space-x-4">
          {/* Tab Selector */}
          <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
            {["Preview", "Code"].map((tab) => (
              <button
                key={tab}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  htmlPreview.activeTab === tab
                    ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 shadow-sm"
                    : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
                }`}
                onClick={() => onTabChange(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Viewport Selector */}
          <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
            {["Mobile", "Tablet", "Desktop"].map((size) => (
              <button
                key={size}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  htmlPreview.viewportSize === size
                    ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
                }`}
                onClick={() => onViewportChange(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onDownload}
            className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            title="Download HTML"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>

          <button
            onClick={onReload}
            className="p-2 text-gray-600 dark:text-zinc-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            title="Reload Preview"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Close preview"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-zinc-800">
        {htmlPreview.activeTab === "Preview" ? (
          <div className="h-full flex items-center justify-center p-4">
            <div
              className={`bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300 ${
                htmlPreview.viewportSize === "Mobile"
                  ? "w-full max-w-md h-[80vh]"
                  : htmlPreview.viewportSize === "Tablet"
                  ? "w-full max-w-2xl h-[80vh]"
                  : "w-full h-full"
              }`}
            >
              <iframe
                ref={previewIframeRef}
                srcDoc={htmlPreview.content}
                title="HTML Preview"
                className="w-full h-full border-0"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
              />
            </div>
          </div>
        ) : (
          <div className="h-full bg-zinc-900 p-6 overflow-auto">
            <SyntaxHighlighter
              language="html"
              style={vscDarkPlus}
              customStyle={{
                background: "transparent",
                padding: 0,
                fontSize: "0.9rem",
              }}
              wrapLongLines={false}
            >
              {htmlPreview.content}
            </SyntaxHighlighter>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT: ChatAssistant
// Main chat interface with AI and web search capabilities
// ============================================================================
export default function ChatAssistant() {
  // ========== Router & API Setup ==========
  const location = useLocation();
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { user } = useSelector((state) => state.auth);

  // ========== State Management ==========
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(sessionId || null);
  const [selectedModel, setSelectedModel] = useState("deepseek/deepseek-r1");
  const [searchMode, setSearchMode] = useState(false);
  const [htmlPreview, setHtmlPreview] = useState({
    isOpen: false,
    content: "",
    title: "HTML Preview",
    activeTab: "Preview",
    viewportSize: "Desktop",
  });

  // ========== Refs ==========
  const previewIframeRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const promptHandled = useRef(false);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  // ========== Session Management ==========

  // Load existing session messages on mount or session change
  useEffect(() => {
    if (sessionId && user) {
      loadSessionMessages(sessionId);
    }
  }, [sessionId, user]);

  // Load messages from a specific session
  const loadSessionMessages = async (sid) => {
    try {
      const response = await fetch(`${apiURL}/api/chat-sessions/${sid}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedMessages = data.messages.map((msg) => {
          // Check if message has valid search data
          const hasValidSearchData =
            msg.searchData &&
            ((Array.isArray(msg.searchData.sources) &&
              msg.searchData.sources.length > 0) ||
              (Array.isArray(msg.searchData.images) &&
                msg.searchData.images.length > 0) ||
              (Array.isArray(msg.searchData.videos) &&
                msg.searchData.videos.length > 0));

          const isSearchMessage =
            msg.role === "search" ||
            msg.model === "sonar" ||
            msg.model === "perplexity/sonar" ||
            (msg.model && msg.model.includes("perplexity")) ||
            hasValidSearchData;

          return {
            id: msg._id,
            role:
              msg.role === "assistant" || msg.role === "search"
                ? "ai"
                : msg.role,
            content: msg.content || "",
            model: msg.model,
            usage: msg.usage,
            sources: msg.searchData?.sources || [],
            images: msg.searchData?.images || [],
            videos: msg.searchData?.videos || [],
            timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            isSearch: isSearchMessage,
          };
        });

        console.log("Loaded messages:", formattedMessages);
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error("Failed to load session messages:", error);
    }
  };

  // ========== Scroll Management ==========

  // Check if user is at the bottom of chat
  const isAtBottom = () => {
    if (!messagesContainerRef.current) return true;
    const container = messagesContainerRef.current;
    const threshold = 100;
    return (
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - threshold
    );
  };

  // Handle scroll events to determine auto-scroll behavior
  const handleScroll = () => {
    setShouldAutoScroll(isAtBottom());
  };

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    setShouldAutoScroll(true);
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Auto-scroll when messages change
  useEffect(() => {
    if (
      shouldAutoScroll ||
      (messages.length > 0 && messages[messages.length - 1]?.role === "user")
    ) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, shouldAutoScroll]);

  // ========== UI Management ==========

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 200);
      textarea.style.height = `${newHeight}px`;
    }
  }, [input]);

  // Handle responsive layout changes
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Focus input on component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ========== Auto-start Prompt Handling ==========

  // Handle auto-start prompts from navigation state
  useEffect(() => {
    const { state } = location;

    if (state?.prompt && state?.autoStart && !promptHandled.current) {
      promptHandled.current = true;

      const prompt = state.prompt;
      const mode = state.mode;

      // Clear navigation state
      window.history.replaceState({}, document.title);

      // Set search mode if needed
      if (mode === "search") {
        setSearchMode(true);
      }

      // Start appropriate API call
      setTimeout(() => {
        console.log("Auto-starting with prompt:", prompt);
        if (mode === "search") {
          fetchSearchResponse(prompt);
        } else {
          fetchAIResponse(prompt);
        }
      }, 100);
    }
  }, []);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // ========== Message Actions ==========

  // Copy text to clipboard
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).catch(console.error);
  };

  // Toggle like status on message
  const handleLike = (messageId) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, liked: !msg.liked, disliked: false }
          : msg
      )
    );
  };

  // Toggle dislike status on message
  const handleDislike = (messageId) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, disliked: !msg.disliked, liked: false }
          : msg
      )
    );
  };

  // Share message via native share or copy
  const handleShare = (message) => {
    if (navigator.share) {
      navigator
        .share({
          title: "AI Response",
          text: message.content,
          url: window.location.href,
        })
        .catch(console.error);
    } else {
      handleCopy(message.content);
    }
  };

  // Copy code to clipboard with visual feedback
  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  // ========== HTML Preview Management ==========

  // Open HTML preview modal with code
  const runHtmlCode = (code, language = "html") => {
    let fullHtml = code;

    // Wrap incomplete HTML with boilerplate
    if (
      language === "html" &&
      !code.trim().toLowerCase().startsWith("<!doctype html>") &&
      !code.includes("<html>") &&
      !code.includes("<head>")
    ) {
      fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HTML Preview</title>
  <style>
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      line-height: 1.6;
      padding: 20px;
      max-width: 100%;
      margin: 0 auto;
      background-color: #f8f9fa;
    }
    .container { 
      max-width: 1200px; 
      margin: 0 auto; 
    }
  </style>
</head>
<body>
  <div class="container">
    ${code}
  </div>
</body>
</html>`;
    }

    setHtmlPreview({
      isOpen: true,
      content: fullHtml,
      title: "HTML Preview",
      activeTab: "Preview",
      viewportSize: "Desktop",
    });
  };

  // Close HTML preview modal
  const closeHtmlPreview = () => {
    setHtmlPreview((prev) => ({ ...prev, isOpen: false }));
  };

  // Download HTML content as file
  const downloadHtml = () => {
    const blob = new Blob([htmlPreview.content], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "preview.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Reload preview iframe
  const reloadPreview = () => {
    if (previewIframeRef.current) {
      previewIframeRef.current.contentWindow.location.reload();
    }
  };

  // ========== API Calls ==========

  // Fetch regular AI chat response with streaming
  const fetchAIResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      abortControllerRef.current = new AbortController();

      // Create temporary message placeholders
      const tempUserMessageId = `user-${Date.now()}`;
      const tempAiMessageId = `ai-${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        {
          id: tempUserMessageId,
          role: "user",
          content: userPrompt,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        {
          id: tempAiMessageId,
          role: "ai",
          content: "",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          streaming: true,
          isSearch: false,
        },
      ]);

      // Make streaming API request
      const response = await fetch(`${apiURL}/api/chatResponse`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          prompt: userPrompt,
          stream: true,
          model: selectedModel,
          userId: user ? user._id : null,
          sessionId: currentSessionId,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        if (response.status === 429) {
          let limitMessage = "Too many requests. Please wait before trying again.";

          try {
            const data = await response.json();
            if (data?.message) {
              limitMessage = data.message;
            }
          } catch (parseError) {
            console.warn("Failed to parse 429 response:", parseError);
          }

          setIsTyping(false);
          setError(limitMessage);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === tempAiMessageId
                ? {
                    ...msg,
                    content: limitMessage,
                    streaming: false,
                    isError: true,
                  }
                : msg
            )
          );
          return;
        }

        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("ReadableStream not supported in this browser.");
      }

      // Process streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullContent = "";
      let newSessionId = currentSessionId;

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            console.log("Stream completed");
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine || trimmedLine.startsWith(":")) continue;

            if (trimmedLine.startsWith("data: ")) {
              const dataString = trimmedLine.slice(6).trim();

              if (!dataString || dataString === "[DONE]") continue;

              try {
                const data = JSON.parse(dataString);

                // Handle session creation
                if (
                  data.type === "session" &&
                  data.sessionId &&
                  !currentSessionId
                ) {
                  newSessionId = data.sessionId;
                  setCurrentSessionId(data.sessionId);
                  window.history.replaceState(
                    null,
                    "",
                    `/chatbot/${data.sessionId}`
                  );
                }

                // Handle content streaming
                if (data.type === "content" && data.content) {
                  fullContent += data.content;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === tempAiMessageId
                        ? { ...msg, content: fullContent }
                        : msg
                    )
                  );
                }

                // Handle completion
                if (data.type === "done") {
                  setIsTyping(false);
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === tempAiMessageId
                        ? {
                            ...msg,
                            streaming: false,
                            model: selectedModel,
                            usage: data.usage,
                          }
                        : msg
                    )
                  );

                  if (newSessionId) {
                    loadSessionMessages(newSessionId);
                  }
                  return;
                }
              } catch (parseError) {
                console.error("Error parsing JSON:", parseError);
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      console.error("Failed to fetch AI response:", error);

      if (error.name === "AbortError") return;

      const errorMessage = error.message.includes("fetch")
        ? "Network error. Please check your connection and try again."
        : "Server is busy. Please try again later.";

      setError(errorMessage);
      setIsTyping(false);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.streaming
            ? {
                ...msg,
                content: errorMessage,
                streaming: false,
                isError: true,
              }
            : msg
        )
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  // Fetch web search response using Perplexity
  const fetchSearchResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      abortControllerRef.current = new AbortController();

      // Create temporary message placeholders
      const tempUserMessageId = `user-${Date.now()}`;
      const tempAiMessageId = `ai-${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        {
          id: tempUserMessageId,
          role: "user",
          content: userPrompt,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        {
          id: tempAiMessageId,
          role: "ai",
          content: "",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          streaming: true,
          isSearch: true,
          sources: [],
          images: [],
          videos: [],
        },
      ]);

      // Make search API request
      const response = await axios.post(
        `${apiURL}/api/web-search/search`,
        {
          query: userPrompt,
          userId: user ? user._id : null,
          sessionId: currentSessionId,
          model: "sonar",
          maxResults: 5,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          signal: abortControllerRef.current.signal,
        }
      );

      console.log("Search Response:", response.data);

      const data = response.data;

      if (data.success && data.data) {
        const result = data.data;

        // Update message with search results
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempAiMessageId
              ? {
                  ...msg,
                  content: result.answer || "No answer found",
                  streaming: false,
                  sources: result.sources || [],
                  images: result.images || [],
                  videos: result.videos || [],
                  model: result.model || "sonar",
                  usage: result.usage,
                  isSearch: true,
                }
              : msg
          )
        );

        setIsTyping(false);

        // Update session if new one was created
        if (result.sessionId && result.sessionId !== currentSessionId) {
          setCurrentSessionId(result.sessionId);
          window.history.replaceState(null, "", `/chatbot/${result.sessionId}`);
          setTimeout(() => {
            loadSessionMessages(result.sessionId);
          }, 500);
        }
      } else {
        throw new Error(data.error || "Invalid response format");
      }
    } catch (error) {
      console.error("Failed to fetch search response:", error);

      if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
        return;
      }

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message.includes("network")
          ? "Network error. Please check your connection and try again."
          : "Search failed. Please try again later.";

      setError(errorMessage);
      setIsTyping(false);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.streaming
            ? {
                ...msg,
                content: errorMessage,
                streaming: false,
                isError: true,
              }
            : msg
        )
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  // ========== User Input Handling ==========

  // Process user message and route to appropriate API
  const handleUserMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

    if (isTyping) {
      console.log("Already processing a message, please wait...");
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setShouldAutoScroll(true);
    setError(null);

    // Route to search or chat based on mode
    if (searchMode) {
      await fetchSearchResponse(userMessage);
    } else {
      await fetchAIResponse(userMessage);
    }
  };

  // Handle send button click
  const handleSend = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");

    setTimeout(() => {
      handleUserMessage(userMessage);
    }, 0);
  };

  // Handle Enter key press in textarea
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Stop ongoing AI response
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.streaming
            ? {
                ...msg,
                content: msg.content + "\n\n*Response stopped by user*",
                streaming: false,
              }
            : msg
        )
      );
    }
  };

  // Start new chat session
  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    setCurrentSessionId(null);
    setMessages([]);
    setError(null);
    setIsTyping(false);
    setShouldAutoScroll(true);
    navigate("/chatbot");
  };

  // Handle model selection
  const handleModelSelect = (modelId) => {
    setSelectedModel(modelId);
  };

  // ========== Markdown Components Configuration ==========

  const markdownComponents = {
    code: (props) => (
      <CodeBlock
        {...props}
        copiedCode={copiedCode}
        onCopy={copyToClipboard}
        onRun={runHtmlCode}
      />
    ),
    table: ({ node, ...props }) => (
      <div className="overflow-x-auto my-4">
        <table
          className="min-w-full border-collapse border border-gray-300 dark:border-gray-700"
          {...props}
        />
      </div>
    ),
    thead: ({ node, ...props }) => (
      <thead className="bg-gray-100 dark:bg-gray-800" {...props} />
    ),
    tbody: ({ node, ...props }) => (
      <tbody
        className="divide-y divide-gray-200 dark:divide-gray-700"
        {...props}
      />
    ),
    tr: ({ node, ...props }) => (
      <tr
        className="border-b border-gray-200 dark:border-gray-700"
        {...props}
      />
    ),
    th: ({ node, ...props }) => (
      <th
        className="px-4 py-2 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
        {...props}
      />
    ),
    td: ({ node, ...props }) => (
      <td
        className="px-4 py-2 text-sm text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600"
        {...props}
      />
    ),
  };

  // ========== Render ==========

  return (
    <>
      <AppSideBar defaultTab="chats" />
      <Helmet>
        <title>Chat Assistant - Devplex</title>
      </Helmet>

      {/* Modals */}
      {upgradeModalOpen && (
        <UpgradePopup
          isOpen={upgradeModalOpen}
          onClose={() => setUpgradeModalOpen(false)}
          button="model"
        />
      )}

      <HtmlPreviewModal
        htmlPreview={htmlPreview}
        previewIframeRef={previewIframeRef}
        onClose={closeHtmlPreview}
        onDownload={downloadHtml}
        onReload={reloadPreview}
        onTabChange={(tab) =>
          setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
        }
        onViewportChange={(size) =>
          setHtmlPreview((prev) => ({ ...prev, viewportSize: size }))
        }
      />

      {/* Main Chat Interface */}
      <div className="fixed w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
        <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
          {/* Header */}
          <div className="flex items-center bg-gray-100 dark:bg-zinc-900 p-2 rounded-full justify-between mb-2">
            <button
              onClick={handleNewChat}
              className="flex items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full
                    text-gray-900 dark:text-zinc-300 font-medium
                   bg-gray-50 dark:bg-zinc-800 transition-all duration-200 hover:shadow-lg"
            >
              <CircleFadingPlus size={18} />
              <span className="hidden sm:inline">New Chat</span>
            </button>

            <div className="flex items-center gap-2">
              <TokenCounter />
              <DropdownMenu username={user?.name} />
            </div>
          </div>

        {error && (
          <div className="mb-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm dark:border-orange-900/40 dark:bg-orange-900/30 dark:text-orange-200">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <p className="flex-1 leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={() => setError(null)}
                className="rounded-full p-1 text-orange-700/80 transition-colors hover:text-orange-900 dark:text-orange-300 dark:hover:text-orange-100"
                aria-label="Dismiss warning"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

          {/* Messages Area */}
          <main
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black"
          >
            {/* Empty State */}
            {messages.length === 0 && (
              <EmptyState
                searchMode={searchMode}
                isTyping={isTyping}
                onSuggestionClick={setInput}
              />
            )}

            {/* Message List */}
            {messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  } items-start gap-3 md:gap-4`}
                >
                  {/* Avatar */}
                  <MessageAvatar role={msg.role} user={user} />

                  <div
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    {/* Sources (shown first for search results) */}
                    {msg.role === "ai" &&
                      msg.isSearch &&
                      msg.sources &&
                      msg.sources.length > 0 && (
                        <div className="mb-3 w-full">
                          <SourceSlider sources={msg.sources} />
                        </div>
                      )}

                    {/* Message Content */}
                    <div
                      className={`max-w-lg md:max-w-2xl lg:max-w-4xl rounded-xl ${
                        msg.role === "user"
                          ? "bg-white px-4 py-3 md:px-8 md:py-3 dark:bg-zinc-800 shadow-sm"
                          : msg.isError
                          ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
                          : "bg-transparent"
                      } backdrop-blur-sm`}
                    >
                      {msg.role === "ai" ? (
                        <div
                          className={`prose prose-invert max-w-none text-sm md:text-base ${
                            msg.isError
                              ? "text-red-700 dark:text-red-300"
                              : "text-gray-800 dark:text-gray-200"
                          }`}
                        >
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={markdownComponents}
                          >
                            {msg.content || ""}
                          </ReactMarkdown>

                          {/* Search Result Images */}
                          <SearchImages
                            images={msg.isSearch ? msg.images : null}
                          />
                        </div>
                      ) : (
                        <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
                          {msg.content}
                        </div>
                      )}
                    </div>

                    {/* Model Badge and Usage Info */}
                    {msg.role === "ai" && msg.model && !msg.streaming && (
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <ModelBadge modelId={msg.model} />

                        {msg.usage && (
                          <span className="appearance-none text-xs px-4 py-3 shadow-lg rounded-full text-gray-900 dark:text-zinc-300 font-medium bg-gray-50 dark:bg-zinc-800">
                            Tokens:{" "}
                            {msg.usage.total_tokens || msg.usage.totalTokens}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Message Actions */}
                    <MessageActions
                      message={msg}
                      isTyping={isTyping}
                      onCopy={handleCopy}
                      onLike={handleLike}
                      onDislike={handleDislike}
                      onShare={handleShare}
                    />

                    {/* Typing Indicator */}
                    {isTyping &&
                      idx === messages.length - 1 &&
                      msg.role === "ai" &&
                      msg.streaming && (
                        <div className="mt-2">
                          <TypingIndicator searchMode={searchMode} />
                        </div>
                      )}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator for New Messages */}
            {isTyping &&
              messages.length > 0 &&
              messages[messages.length - 1].role === "user" && (
                <div className="flex justify-start">
                  <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
                    <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                        <Logo />
                      </div>
                    </div>
                    <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
                      <TypingIndicator searchMode={false} />
                    </div>
                  </div>
                </div>
              )}

            {/* Scroll to Bottom Button */}
            {!shouldAutoScroll && messages.length > 0 && (
              <div className="absolute bottom-20 md:bottom-34 left-[50%]">
                <button
                  onClick={scrollToBottom}
                  className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
                  title="Scroll to bottom"
                >
                  <ArrowDown size={20} />
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </main>

          {/* Input Area */}
          <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl">
            <div className="flex gap-2 items-center">
              <textarea
                ref={(el) => {
                  inputRef.current = el;
                  textareaRef.current = el;
                }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                className="w-full relative p-2 md:p-0 resize-none focus:outline-none text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all"
                placeholder={
                  isTyping
                    ? searchMode
                      ? "Searching the web..."
                      : "AI is responding..."
                    : searchMode
                    ? "Search the web..."
                    : "Ask anything..."
                }
                style={{
                  minHeight: isMobile ? "48px" : "56px",
                  maxHeight: "200px",
                }}
                disabled={isTyping}
              />
            </div>

            <div className="flex mt-2 items-center justify-between gap-3">
              {/* Left Side Controls */}
              <div className="flex items-center gap-2">
                {/* File Attachment */}
                <motion.label
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
                >
                  <Paperclip
                    size={18}
                    className="text-gray-600 -rotate-45 dark:text-zinc-300"
                  />
                  <input type="file" className="hidden" ref={fileInputRef} />
                </motion.label>

                {/* Search Mode Toggle */}
                <button
                  onClick={() => setSearchMode(!searchMode)}
                  className={`flex cursor-pointer items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full font-medium transition-all duration-200 ${
                    searchMode
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-zinc-300 hover:shadow-lg"
                  }`}
                  title={
                    searchMode ? "Switch to AI Chat" : "Switch to Web Search"
                  }
                >
                  <Globe size={18} />
                  <span className="hidden sm:inline">Search</span>
                </button>

                {/* Model Selector */}
                <ModelSelectorDropdown
                  agent={searchMode ? "search" : "chat"}
                  onModelSelect={handleModelSelect}
                  onUpgradeRequest={() => setUpgradeModalOpen(true)}
                />
              </div>

              {/* Right Side Controls */}
              <div className="flex items-center gap-3 md:gap-4">
                <div className="flex items-center">
                  {isTyping ? (
                    <button
                      onClick={handleStop}
                      className="flex items-center shadow-lg gap-2 px-3 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-full transition-colors text-sm"
                    >
                      <CircleStop size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={handleSend}
                      disabled={!input.trim()}
                      className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
                        input.trim()
                          ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer text-white"
                          : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                      }`}
                    >
                      <ArrowUpFromDot
                        className="rotate-90"
                        size={isMobile ? 16 : 20}
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
