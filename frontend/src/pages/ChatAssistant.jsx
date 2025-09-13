// import { useState, useRef, useEffect } from "react";
// import {
//   SendHorizontal,
//   Settings,
//   Paperclip,
//   Smile,
//   RefreshCw,
//   Trash2,
//   Copy,
//   Check,
//   Bot,
//   User,
//   Menu,
//   X,
//   AlertCircle,
// } from "lucide-react";
// import AppSideBar from "./globalComponents/AppSideBar";
// import { useLocation, useNavigate } from "react-router-dom";
// import axios from "axios";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
// import Layout from "../layout/layout";
// import Logo from "./globalComponents/Logo";
// import { userData } from "../context/UserDetailContext";
// import { useSelector } from "react-redux";
// import { Helmet } from "react-helmet";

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

//   const navigate = useNavigate();

//   const { userDetails } = userData();
//   const {user} = useSelector((state) => state.auth);

//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);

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

//   // Auto-scroll to bottom when messages change
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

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

//   // Fetch AI response
//   const fetchAIResponse = async (userPrompt) => {
//     try {
//       setIsTyping(true);
//       const response = await axios.post(
//         `${apiURL}/api/chatResponse`,
//         { prompt: userPrompt },
//         { timeout: 30000 }
//       );

//       if (response.data.error) {
//         throw new Error(response.data.error);
//       }

//       return response.data.ai.content;
//     } catch (error) {
//       console.error("Failed to fetch AI response:", error.message);
//       setError("Server is busy. Please try again later.");
//       return "Server is busy. Please try again later.";
//     } finally {
//       setIsTyping(false);
//     }
//   };

//   // Handle user message
//   const handleUserMessage = async (userMessage) => {
//     if (!userMessage.trim()) return;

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

//     const aiMessage = await fetchAIResponse(userMessage);

//     setMessages((prev) => [
//       ...prev,
//       {
//         role: "ai",
//         content: aiMessage,
//         timestamp: new Date().toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       },
//     ]);
//   };

//   const handleSend = () => {
//     if (!user) { navigate('/login'); return; }
//     else {
//       if (!input.trim()) return;
//       const userMessage = input.trim();
//       setInput("");
//       handleUserMessage(userMessage);
//     }
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const clearChat = () => {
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

//   // Custom components for markdown rendering
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");

//       if (inline) {
//         return (
//           <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative  rounded-lg overflow-hidden my-4 border border-gray-800 group">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
//             <span className="text-xs font-mono text-gray-400 break-words">
//               {language || "code"}
//             </span>
//             <button
//               onClick={() => copyToClipboard(code, code)}
//               className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors self-start sm:self-auto"
//               title="Copy code"
//               aria-label="Copy code"
//             >
//               {copiedCode === code ? (
//                 <Check size={16} className="text-green-400" />
//               ) : (
//                 <Copy size={16} />
//               )}
//             </button>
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
//                 fontSize: "0.8rem", // slightly smaller for better fit on mobile
//                 minWidth: "100%", // updated for better responsiveness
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

// return (
//   <Layout>
//     <Helmet>
//       <title>Chat Assistant - Devplex</title>
//     </Helmet>
//     <div className="fixed pt-20 w-full h-[98vh] md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//       <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden">
//         {/* Settings panel */}
//         {showSettings && (
//           <div className="p-3 md:p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 border-b border-gray-200 dark:border-gray-800 shadow-sm">
//             <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
//               <button
//                 onClick={clearChat}
//                 className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 transition-all duration-200 text-red-700 dark:text-red-300 hover:text-red-800 dark:hover:text-white border border-red-200 dark:border-red-800/50 hover:shadow-sm"
//               >
//                 <Trash2 size={18} /> Clear Chat
//               </button>
//               <div className="text-xs text-gray-500 dark:text-gray-400 text-center md:text-right bg-white dark:bg-gray-800/50 py-1.5 px-3 rounded-lg">
//                 Model: Deepseek R1 • Temperature: 0.7
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Messages area */}
//         <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-gradient-to-b from-white to-gray-50/50 dark:from-black dark:to-gray-950/50">
//           {error && (
//             <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 mb-4 flex items-center backdrop-blur-sm">
//               <AlertCircle size={18} className="flex-shrink-0 mr-2" />
//               <div className="flex-1 text-sm md:text-base">{error}</div>
//               <button
//                 onClick={() => setError(null)}
//                 className="text-red-500 dark:text-red-400 hover:text-red-800 dark:hover:text-white p-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800/50"
//               >
//                 <X size={16} />
//               </button>
//             </div>
//           )}

//           {messages.length === 0 && (
//             <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
//               <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
//                 <Logo width={32} height={22} />
//               </div>
//               <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
//                 How can I help you today?
//               </h2>
//               <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
//                 Ask me anything about coding, debugging, or tech concepts.
//               </p>
//               <div className="flex flex-wrap justify-center gap-2 max-w-md">
//                 {[
//                   "Explain React hooks",
//                   "How to fix this error?",
//                   "Python best practices",
//                   "CSS layout tips",
//                 ].map((suggestion, i) => (
//                   <button
//                     key={i}
//                     onClick={() => setInput(suggestion)}
//                     className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
//                   >
//                     {suggestion}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}

//           {messages.map((msg, idx) => (
//             <div
//               key={idx}
//               className={`flex ${
//                 msg.role === "user" ? "justify-end" : "justify-start"
//               }`}
//             >
//               <div
//                 className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
//                   msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                 } items-start gap-3 md:gap-4`}
//               >
//                 <div
//                   className={`flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 ${
//                     msg.role === "user"
//                       ? "bg-blue-100 dark:bg-blue-900/30"
//                       : "bg-gray-100 dark:bg-gray-800"
//                   }`}
//                 >
//                   {msg.role === "user" ? (
//                     userDetails?.avatar ? (
//                       <img
//                         src={userDetails.avatar}
//                         className="w-8 h-8 md:w-10 md:h-10 rounded-xl"
//                       />
//                     ) : (
//                       <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                         <User
//                           size={20}
//                           className="text-blue-600 dark:text-blue-300"
//                         />
//                       </div>
//                     )
//                   ) : (
//                     <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900  rounded-xl">
//                       <Logo />
//                     </div>
//                   )}
//                 </div>
//                 <div
//                   className={`px-4 py-3 md:px-5 md:py-2 rounded-2xl ${
//                     msg.role === "user"
//                       ? "bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-950/60 dark:to-blue-900/30 border border-blue-200 dark:border-blue-800/50 shadow-sm"
//                       : "bg-transparent"
//                   } backdrop-blur-sm`}
//                 >
//                   {msg.role === "ai" ? (
//                     <div className="prose prose-invert max-w-none text-sm md:text-base text-gray-800 dark:text-gray-200">
//                       <ReactMarkdown
//                         remarkPlugins={[remarkGfm]}
//                         components={components}
//                       >
//                         {msg.content}
//                       </ReactMarkdown>
//                     </div>
//                   ) : (
//                     <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                       {msg.content}
//                     </div>
//                   )}
//                   <div
//                     className={`text-xs mt-2 md:mt-2.5 ${
//                       msg.role === "user"
//                         ? "text-blue-600/70 dark:text-blue-400/70"
//                         : "text-gray-500 dark:text-gray-600"
//                     }`}
//                   >
//                     {msg.timestamp}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}

//           {isTyping && (
//             <div className="flex justify-start">
//               <div className="flex max-w-[85%] flex-row items-start gap-2 md:gap-3">
//                 <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900  rounded-xl">
//                   <Logo />
//                 </div>
//                 <div className="px-3 py-2 md:px-4 md:py-3 rounded-2xl bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-gray-900">
//                   <div className="flex space-x-2">
//                     <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
//                     <div
//                       className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                       style={{ animationDelay: "0.2s" }}
//                     ></div>
//                     <div
//                       className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
//                       style={{ animationDelay: "0.4s" }}
//                     ></div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           <div ref={messagesEndRef} />
//         </main>

//         {/* Input area */}
//         <div className="p-2 md:p-4 bg-gray-50 dark:bg-zinc-900 w-full rounded-xl backdrop-blur-sm">
//           <div className="relative flex gap-2 items-center">
//             <textarea
//               ref={(el) => {
//                 inputRef.current = el;
//                 textareaRef.current = el;
//               }}
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               onKeyDown={handleKeyDown}
//               rows={1}
//               className="w-full rounded-xl pl-3 pr-10 md:pl-4 md:pr-12 py-2 md:py-3 resize-none focus:outline-none bg-white dark:bg-black border border-gray-300 dark:border-gray-800 text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:border-gray-400 dark:focus:border-gray-600 focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600/30 transition-all"
//               placeholder="Ask anything..."
//               style={{
//                 minHeight: isMobile ? "48px" : "56px",
//                 maxHeight: "200px",
//               }}
//               disabled={isTyping}
//             />
//             <div className="absolute right-1.5 md:right-2 bottom-2 md:bottom-3 flex items-center space-x-1">
//               {!isMobile && (
//                 <button className="p-1.5 rounded-lg text-gray-500 dark:text-gray-600 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-900 transition-colors">
//                   <Paperclip size={20} />
//                 </button>
//               )}
//               <button
//                 onClick={() => {
//                   user ? handleSend : navigate("/login");
//                 }}
//                 disabled={!input.trim() || isTyping}
//                 className={`p-1.5 md:p-2 rounded-lg transition-colors ${
//                   input.trim() && !isTyping
//                     ? "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white"
//                     : "bg-gray-200 dark:bg-gray-900 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                 }`}
//               >
//                 <SendHorizontal size={isMobile ? 18 : 20} />
//               </button>
//             </div>
//           </div>
//           <div className="text-xs text-center text-gray-500 dark:text-gray-400 mt-1 md:mt-2">
//             {isTyping
//               ? "Assistant is typing..."
//               : "Devplex Assistant may produce inaccurate information"}
//           </div>
//         </div>
//       </div>
//     </div>
//   </Layout>
// );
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

//   const navigate = useNavigate();

//   const { userDetails } = userData();
//   const { user } = useSelector((state) => state.auth);

//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);
//   const textareaRef = useRef(null);
//   const abortControllerRef = useRef(null);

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

//   // Auto-scroll to bottom when messages change
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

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

//   // Custom components for markdown rendering
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");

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
//             <button
//               onClick={() => copyToClipboard(code, code)}
//               className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors self-start sm:self-auto"
//               title="Copy code"
//               aria-label="Copy code"
//             >
//               {copiedCode === code ? (
//                 <Check size={16} className="text-green-400" />
//               ) : (
//                 <Copy size={16} />
//               )}
//             </button>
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
//     <Layout>
//       <Helmet>
//         <title>Chat Assistant - Devplex</title>
//       </Helmet>
//       <div className="fixed pt-20 w-full h-[98vh] md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
//         <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden">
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

//           {/* Messages area */}
//           <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-gradient-to-b from-white to-gray-50/50 dark:from-black dark:to-gray-950/50">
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
//                       className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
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
//                     className={`flex-shrink-0 mt-1 hidden sm:block rounded-2xl p-1.5 md:p-2 ${
//                       msg.role === "user"
//                         ? "bg-blue-100 dark:bg-blue-900/30"
//                         : "bg-gray-100 dark:bg-gray-800"
//                     }`}
//                   >
//                     {msg.role === "user" ? (
//                       userDetails?.avatar ? (
//                         <img
//                           src={userDetails.avatar}
//                           className="w-8 h-8 md:w-10 md:h-10 rounded-xl"
//                           alt="User avatar"
//                         />
//                       ) : (
//                         <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
//                           <User
//                             size={20}
//                             className="text-blue-600 dark:text-blue-300"
//                           />
//                         </div>
//                       )
//                     ) : (
//                       <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
//                         <Logo />
//                       </div>
//                     )}
//                   </div>
//                   <div
//                     className={`px-4 py-3 md:px-5 md:py-2 rounded-2xl ${
//                       msg.role === "user"
//                         ? "bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-950/60 dark:to-blue-900/30 border border-blue-200 dark:border-blue-800/50 shadow-sm"
//                         : msg.isError
//                         ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
//                         : "bg-transparent"
//                     } backdrop-blur-sm`}
//                   >
//                     {msg.role === "ai" ? (
//                       <div
//                         className={`prose prose-invert max-w-none text-sm md:text-base ${
//                           msg.isError
//                             ? "text-red-700 dark:text-red-300"
//                             : "text-gray-800 dark:text-gray-200"
//                         }`}
//                       >
//                         <ReactMarkdown
//                           remarkPlugins={[remarkGfm]}
//                           components={components}
//                         >
//                           {msg.content || ""}
//                         </ReactMarkdown>
//                       </div>
//                     ) : (
//                       <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
//                         {msg.content}
//                       </div>
//                     )}
//                     <div
//                       className={`text-xs mt-2 md:mt-2.5 ${
//                         msg.role === "user"
//                           ? "text-blue-600/70 dark:text-blue-400/70"
//                           : msg.isError
//                           ? "text-red-500/70 dark:text-red-400/70"
//                           : "text-gray-500 dark:text-gray-600"
//                       }`}
//                     >
//                       {msg.timestamp}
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

//             <div ref={messagesEndRef} />
//           </main>

//           {/* Input area */}
//           <div className="p-2 md:p-4 bg-gray-50 dark:bg-zinc-900 w-full rounded-xl backdrop-blur-sm">
//             <div className=" flex gap-2 items-center">
//               <textarea
//                 ref={(el) => {
//                   inputRef.current = el;
//                   textareaRef.current = el;
//                 }}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 rows={1}
//                 className="w-full relative rounded-xl pl-3 pr-10 md:pl-4 md:pr-12 py-2 md:py-3 resize-none focus:outline-none bg-white dark:bg-black border border-gray-300 dark:border-gray-800 text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:border-gray-400 dark:focus:border-gray-600 focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600/30 transition-all"
//                 placeholder={
//                   isTyping ? "AI is responding..." : "Ask anything..."
//                 }
//                 style={{
//                   minHeight: isMobile ? "48px" : "56px",
//                   maxHeight: "200px",
//                 }}
//                 disabled={isTyping}
//               />
//               <div className=" flex items-center ">
//                 {isTyping ? (
//                   <button
//                     onClick={handleStop}
//                     className="flex items-center gap-2 px-3 py-3 md:px-4 md:py-4 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm"
//                   >
//                     Stop <CircleStop size={16} />
//                   </button>
//                 ) : (
//                   <button
//                     onClick={handleSend}
//                     disabled={!input.trim()}
//                     className={`flex text-sm md:text-base items-center gap-2 px-3 py-3 md:px-4 md:py-4 rounded-lg transition-colors ${
//                       input.trim()
//                         ? "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white"
//                         : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
//                     }`}
//                   >
//                     Send <SendHorizontal size={isMobile ? 16 : 20} />
//                   </button>
//                 )}
//               </div>
//             </div>
//             <div className="text-xs text-center text-gray-500 dark:text-gray-400 mt-1 md:mt-2">
//               {isTyping
//                 ? "Assistant is responding... Click 'Stop Response' to cancel"
//                 : "Devplex Assistant with streaming support"}
//             </div>
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// }


import { useState, useRef, useEffect } from "react";
import {
  SendHorizontal,
  Trash2,
  Copy,
  Check,
  User,
  X,
  AlertCircle,
  CircleStop,
  ArrowDown,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import Layout from "../layout/layout";
import Logo from "../components/globalComponents/Logo";
import { userData } from "../context/UserDetailContext";
import { useSelector } from "react-redux";
import { Helmet } from "react-helmet";
import AppSideBar from "../components/globalComponents/AppSideBar";

export default function ChatAssistant() {
  const location = useLocation();
  const { prompt } = location.state || {};
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showSidebar, setShowSidebar] = useState(false);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const navigate = useNavigate();

  const { userDetails } = userData();
  const { user } = useSelector((state) => state.auth);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const promptHandled = useRef(false);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Check if user is at bottom of chat
  const isAtBottom = () => {
    if (!messagesContainerRef.current) return true;

    const container = messagesContainerRef.current;
    const threshold = 100; // pixels from bottom

    return (
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - threshold
    );
  };

  // Handle scroll events to detect when user scrolls up
  const handleScroll = () => {
    const atBottom = isAtBottom();
    setShouldAutoScroll(atBottom);
  };

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 200);
      textarea.style.height = `${newHeight}px`;
    }
  }, [input]);

  // Check for mobile view
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setShowSidebar(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Smart auto-scroll - only scroll if user is at bottom or if it's a new user message
  useEffect(() => {
    if (
      shouldAutoScroll ||
      (messages.length > 0 && messages[messages.length - 1]?.role === "user")
    ) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, shouldAutoScroll]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handle incoming prompts
  useEffect(() => {
    if (prompt && !promptHandled.current) {
      promptHandled.current = true;
      handleUserMessage(prompt);
    }
  }, [prompt]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Fetch AI response with streaming support
  const fetchAIResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      setError(null);

      // Create abort controller for this request
      abortControllerRef.current = new AbortController();

      // Add placeholder message for streaming response
      const messageId = Date.now();
      setMessages((prev) => [
        ...prev,
        {
          id: messageId,
          role: "ai",
          content: "",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          streaming: true,
        },
      ]);

      const response = await fetch(`${apiURL}/api/chatResponse`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: userPrompt,
          stream: true,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullContent = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          // Decode the chunk and add to buffer
          buffer += decoder.decode(value, { stream: true });

          // Process complete lines
          const lines = buffer.split("\n");
          buffer = lines.pop() || ""; // Keep incomplete line in buffer

          for (const line of lines) {
            const trimmedLine = line.trim();

            // Skip empty lines and comments
            if (!trimmedLine || trimmedLine.startsWith(":")) {
              continue;
            }

            // Process data lines
            if (trimmedLine.startsWith("data: ")) {
              const dataString = trimmedLine.slice(6);

              // Check for completion signal
              if (dataString === "[DONE]") {
                setIsTyping(false);
                // Mark message as complete
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === messageId ? { ...msg, streaming: false } : msg
                  )
                );
                return;
              }

              try {
                const data = JSON.parse(dataString);

                if (data.content) {
                  fullContent += data.content;

                  // Update the streaming message
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === messageId
                        ? { ...msg, content: fullContent }
                        : msg
                    )
                  );
                }
              } catch (parseError) {
                console.error("Error parsing streaming data:", parseError);
                // Continue processing other chunks
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      console.error("Failed to fetch AI response:", error);

      if (error.name === "AbortError") {
        console.log("Request was aborted");
        return;
      }

      const errorMessage = error.message.includes("fetch")
        ? "Network error. Please check your connection and try again."
        : "Server is busy. Please try again later.";

      setError(errorMessage);

      // Remove the placeholder message and add error message
      setMessages((prev) => {
        const filtered = prev.filter((msg) => !msg.streaming);
        return [
          ...filtered,
          {
            role: "ai",
            content: errorMessage,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            isError: true,
          },
        ];
      });
    } finally {
      setIsTyping(false);
      abortControllerRef.current = null;
    }
  };

  // Handle user message
  const handleUserMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Always scroll to bottom for new user messages
    setShouldAutoScroll(true);

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    await fetchAIResponse(userMessage);
  };

  const handleSend = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");
    handleUserMessage(userMessage);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);

      // Mark any streaming messages as stopped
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

  const clearChat = () => {
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setMessages([
      {
        role: "ai",
        content: "Hello! How can I assist you today?",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setError(null);
    setShowSettings(false);
    setIsTyping(false);
    setShouldAutoScroll(true);
  };

  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  // Scroll to bottom manually
  const scrollToBottom = () => {
    setShouldAutoScroll(true);
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Custom components for markdown rendering
  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const language = match ? match[1] : "";
      const code = String(children).replace(/\n$/, "");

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
            <button
              onClick={() => copyToClipboard(code, code)}
              className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors self-start sm:self-auto"
              title="Copy code"
              aria-label="Copy code"
            >
              {copiedCode === code ? (
                <Check size={16} className="text-green-400" />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>

          <div className="overflow-x-auto ">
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
    },
  };

  return (
    <>
      <AppSideBar/>
      <Helmet>
        <title>Chat Assistant - Devplex</title>
      </Helmet>
      <div className="fixed  w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
        <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden">
          {/* Settings panel */}
          {showSettings && (
            <div className="p-3 md:p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 border-b border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                <button
                  onClick={clearChat}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 transition-all duration-200 text-red-700 dark:text-red-300 hover:text-red-800 dark:hover:text-white border border-red-200 dark:border-red-800/50 hover:shadow-sm"
                >
                  <Trash2 size={18} /> Clear Chat
                </button>
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center md:text-right bg-white dark:bg-gray-800/50 py-1.5 px-3 rounded-lg">
                  Model: Deepseek Chat V3.1 • Temperature: 0.7 • Streaming: On
                </div>
              </div>
            </div>
          )}

          {/* Messages area with scroll event handling */}
          <main
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-gradient-to-b from-white to-gray-50/50 dark:from-black dark:to-gray-950/50"
          >
            {error && (
              <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 mb-4 flex items-center backdrop-blur-sm">
                <AlertCircle size={18} className="flex-shrink-0 mr-2" />
                <div className="flex-1 text-sm md:text-base">{error}</div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-500 dark:text-red-400 hover:text-red-800 dark:hover:text-white p-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800/50"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
                <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
                  <Logo width={32} height={22} />
                </div>
                <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
                  How can I help you today?
                </h2>
                <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
                  Ask me anything about coding, debugging, or tech concepts.
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-md">
                  {[
                    "Explain React hooks",
                    "How to fix this error?",
                    "Python best practices",
                    "CSS layout tips",
                  ].map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(suggestion)}
                      className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                      disabled={isTyping}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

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
                  <div
                    className={`flex-shrink-0 mt-1 hidden sm:block rounded-2xl p-1.5 md:p-2 ${
                      msg.role === "user"
                        ? "bg-blue-100 dark:bg-blue-900/30"
                        : "bg-gray-100 dark:bg-gray-800"
                    }`}
                  >
                    {msg.role === "user" ? (
                      userDetails?.avatar ? (
                        <img
                          src={userDetails.avatar}
                          className="w-8 h-8 md:w-10 md:h-10 rounded-xl"
                          alt="User avatar"
                        />
                      ) : (
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
                          <User
                            size={20}
                            className="text-blue-600 dark:text-blue-300"
                          />
                        </div>
                      )
                    ) : (
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                        <Logo />
                      </div>
                    )}
                  </div>
                  <div
                    className={`px-4 py-3 max-w-4xl md:px-5 md:py-2 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-950/60 dark:to-blue-900/30 border border-blue-200 dark:border-blue-800/50 shadow-sm"
                        : msg.isError
                        ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
                        : "bg-transparent"
                    } backdrop-blur-sm`}
                  >
                    {msg.role === "ai" ? (
                      <div
                        className={`prose prose-invert  max-w-none text-sm md:text-base ${
                          msg.isError
                            ? "text-red-700 dark:text-red-300"
                            : "text-gray-800 dark:text-gray-200"
                        }`}
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={components}
                        >
                          {msg.content || ""}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
                        {msg.content}
                      </div>
                    )}
                    <div
                      className={`text-xs mt-2 md:mt-2.5 ${
                        msg.role === "user"
                          ? "text-blue-600/70 dark:text-blue-400/70"
                          : msg.isError
                          ? "text-red-500/70 dark:text-red-400/70"
                          : "text-gray-500 dark:text-gray-600"
                      }`}
                    >
                      {msg.timestamp}
                    </div>

                    {/* Show loading animation only for the last AI message that's still streaming */}
                    {isTyping &&
                      idx === messages.length - 1 &&
                      msg.role === "ai" &&
                      msg.streaming && (
                        <div className="mt-2">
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
                        </div>
                      )}
                  </div>
                </div>
              </div>
            ))}

            {/* Show loading animation only when AI is thinking but hasn't started streaming yet */}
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
                    </div>
                  </div>
                </div>
              )}
            {!shouldAutoScroll && messages.length > 0 && (
              <div className="absolute bottom-20 md:bottom-24 left-[50%]">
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

          {/* Scroll to bottom button - only show when not auto-scrolling and there are messages */}

          {/* Input area */}
          <div className="p-2 md:p-4 bg-gray-50 dark:bg-zinc-900 w-full rounded-xl backdrop-blur-sm">
            <div className=" flex gap-2 items-center">
              <textarea
                ref={(el) => {
                  inputRef.current = el;
                  textareaRef.current = el;
                }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                className="w-full relative rounded-xl pl-3 pr-10 md:pl-4 md:pr-12 py-2 md:py-3 resize-none focus:outline-none bg-white dark:bg-black border border-gray-300 dark:border-gray-800 text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:border-gray-400 dark:focus:border-gray-600 focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600/30 transition-all"
                placeholder={
                  isTyping ? "AI is responding..." : "Ask anything..."
                }
                style={{
                  minHeight: isMobile ? "48px" : "56px",
                  maxHeight: "200px",
                }}
                disabled={isTyping}
              />
              <div className=" flex items-center ">
                {isTyping ? (
                  <button
                    onClick={handleStop}
                    className="flex items-center gap-2 px-3 py-3 md:px-4 md:py-4 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm"
                  >
                    Stop <CircleStop size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className={`flex text-sm md:text-base items-center gap-2 px-3 py-3 md:px-4 md:py-4 rounded-lg transition-colors ${
                      input.trim()
                        ? "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white"
                        : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    }`}
                  >
                    Send <SendHorizontal size={isMobile ? 16 : 20} />
                  </button>
                )}
              </div>
            </div>
            <div className="text-xs text-center text-gray-500 dark:text-gray-400 mt-1 md:mt-2">
              {isTyping
                ? "Assistant is responding... Click 'Stop Response' to cancel"
                : "Devplex Assistant with streaming support"}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

