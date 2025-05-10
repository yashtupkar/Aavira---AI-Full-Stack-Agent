

// import { useState, useRef, useEffect } from "react";
// import {
//   SendHorizontal,
//   Settings,
//   PaperclipIcon,
//   Smile,
//   RefreshCw,
//   Trash2,
//   Copy,
//   Check,
// } from "lucide-react";
// import AppSideBar from "./AppSideBar";
// import { useLocation } from "react-router-dom";
// import axios from "axios";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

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

//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);

//   // Auto-scroll to bottom when messages change
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   // Focus input on load
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   // Handle incoming prompts from other components
//   useEffect(() => {
//     if (prompt && !promptHandled.current) {
//       promptHandled.current = true;
//       handleUserMessage(prompt);
//     }
//   }, [prompt]);

//   // Function to fetch AI response from API
//   const fetchAIResponse = async (userPrompt) => {
//     try {
//       const response = await axios.post(`${apiURL}/api/chatResponse`, {
//         prompt: userPrompt,
//       });

//       if (response.data.error) {
//         console.error("Error:", response.data.error);
//         return "";
//       }

//       return response.data.ai.content;
//     } catch (error) {
//       console.error("Failed to fetch AI response:", error.message);
//       return "Sorry, I couldn't process your request.";
//     }
//   };

//   // Handle user message and get AI response
//   const handleUserMessage = async (userMessage) => {
//     // Add user message
//     setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

//     // Get AI response
//     setIsTyping(true);
//     const aiMessage = await fetchAIResponse(userMessage);

//     // Add AI response
//     setIsTyping(false);
//     setMessages((prev) => [...prev, { role: "ai", content: aiMessage }]);
//   };

//   const handleSend = () => {
//     if (!input.trim()) return;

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

//   const clearChat = () => {
//     setMessages([{ role: "ai", content: "Chat cleared. How can I help you?" }]);
//     setError(null);
//   };

//   const copyToClipboard = (code, id) => {
//     navigator.clipboard.writeText(code);
//     setCopiedCode(id);
//     setTimeout(() => setCopiedCode(null), 2000);
//   };

//   // Custom renderer for code blocks
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const codeId = `code-${Math.random().toString(36).substr(2, 9)}`;

//       // For inline code
//       if (inline) {
//         return (
//           <code className="bg-zinc-700 px-1 py-0.5 rounded text-sm" {...props}>
//             {children}
//           </code>
//         );
//       }

//       // For code blocks
//       return (
//         <div className="relative rounded-md overflow-hidden my-4 border border-zinc-700">
//           <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-700">
//             <span className="text-xs font-medium text-zinc-400">
//               {language || "Code"}
//             </span>
//             <button
//               onClick={() => copyToClipboard(code, codeId)}
//               className="p-1 rounded hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors"
//               title="Copy code"
//             >
//               {copiedCode === codeId ? <Check size={16} /> : <Copy size={16} />}
//             </button>
//           </div>
//           <SyntaxHighlighter
//             language={language}
//             style={vscDarkPlus}
//             customStyle={{
//               margin: 0,
//               padding: "1rem",
//               borderRadius: 0,
//               background: "#1e1e1e",
//             }}
//           >
//             {code}
//           </SyntaxHighlighter>
//         </div>
//       );
//     },
//   };

//   return (
//     <>
//       <AppSideBar />
//       <div className="fixed inset-0 flex justify-center items-center bg-black">
//         <div className="flex flex-col w-full max-w-4xl h-full lg:h-5/6 lg:max-h-1000 lg:rounded-xl shadow-xl overflow-hidden bg-zinc-900 text-zinc-100">
//           <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-black">
//             <h1 className="text-xl font-bold text-white">Devplex Assistant</h1>
//             <button
//               onClick={() => setShowSettings(!showSettings)}
//               className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
//             >
//               <Settings size={20} />
//             </button>
//           </div>

//           {/* Settings panel */}
//           {showSettings && (
//             <div className="p-4 bg-zinc-950 border-b border-zinc-800">
//               <div className="flex justify-between items-center">
//                 <button
//                   onClick={clearChat}
//                   className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-900 hover:bg-red-800 transition-colors"
//                 >
//                   <Trash2 size={16} /> Clear Chat
//                 </button>
//                 <button
//                   className="flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
//                   onClick={clearChat}
//                 >
//                   <RefreshCw size={16} /> New Chat
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* Messages area */}
//           <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 h-[60vh] p-4 space-y-4 bg-black">
//             {error && (
//               <div className="max-w-full px-4 py-3 rounded-lg bg-red-900 text-white mb-4">
//                 {error}
//               </div>
//             )}

//             {messages.map((msg, idx) => (
//               <div
//                 key={idx}
//                 className={`max-w-[85%] px-4 py-3 rounded-2xl ${
//                   msg.role === "user"
//                     ? "bg-gradient-to-r from-green-500 to-blue-500 w-fit self-end ml-auto shadow-md"
//                     : "bg-zinc-800 w-fit self-start mr-auto border border-zinc-700 shadow-md"
//                 }`}
//               >
//                 {msg.role === "ai" ? (
//                   <div className="prose prose-invert text-white max-w-none">
//                     <ReactMarkdown
//                       remarkPlugins={[remarkGfm]}
//                       components={components}
//                     >
//                       {msg.content}
//                     </ReactMarkdown>
//                   </div>
//                 ) : (
//                   <div className="whitespace-pre-line">{msg.content}</div>
//                 )}
//               </div>
//             ))}

//             {isTyping && (
//               <div className="max-w-[85%] px-4 py-3 rounded-2xl bg-zinc-800 self-start mr-auto border border-zinc-700 shadow-md">
//                 <div className="flex space-x-2">
//                   <div className="h-2 w-2 bg-zinc-500 rounded-full animate-bounce"></div>
//                   <div
//                     className="h-2 w-2 bg-zinc-500 rounded-full animate-bounce"
//                     style={{ animationDelay: "0.2s" }}
//                   ></div>
//                   <div
//                     className="h-2 w-2 bg-zinc-500 rounded-full animate-bounce"
//                     style={{ animationDelay: "0.4s" }}
//                   ></div>
//                 </div>
//               </div>
//             )}

//             <div ref={messagesEndRef} />
//           </div>

//           {/* Input area */}
//           <div className="p-4 border-t border-zinc-800 bg-black">
//             <div className="flex items-center gap-2">
//               <button className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
//                 <PaperclipIcon size={20} />
//               </button>
//               <div className="flex-1 relative">
//                 <textarea
//                   ref={inputRef}
//                   value={input}
//                   onChange={(e) => setInput(e.target.value)}
//                   onKeyDown={handleKeyDown}
//                   rows={1}
//                   className="w-full rounded-xl p-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-zinc-800 text-white placeholder-zinc-500"
//                   placeholder="Type your message..."
//                   style={{
//                     height: "auto",
//                     minHeight: "46px",
//                     maxHeight: "150px",
//                   }}
//                   disabled={isTyping}
//                 />
//                 <button
//                   onClick={handleSend}
//                   className={`absolute right-2 bottom-3 p-2 rounded-lg transition-colors ${
//                     input.trim() && !isTyping
//                       ? "bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white"
//                       : "bg-zinc-700 text-zinc-500"
//                   }`}
//                   disabled={!input.trim() || isTyping}
//                 >
//                   <SendHorizontal size={18} />
//                 </button>
//               </div>
//               <button className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
//                 <Smile size={20} />
//               </button>
//             </div>
//             <div className="text-xs text-zinc-600 mt-2 text-center">
//               Press Enter to send, Shift+Enter for new line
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
//   Settings,
//   Paperclip,
//   Smile,
//   RefreshCw,
//   Trash2,
//   Copy,
//   Check,
//   Bot,
//   User,
// } from "lucide-react";
// import AppSideBar from "./AppSideBar";
// import { useLocation } from "react-router-dom";
// import axios from "axios";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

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

//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);

//   // Check for mobile view
//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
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
//       setError("Sorry, I'm having trouble connecting. Please try again.");
//       return "I encountered an error processing your request. Please try again.";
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
//     if (!input.trim()) return;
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
//   };

//   const copyToClipboard = (code, id) => {
//     navigator.clipboard.writeText(code);
//     setCopiedCode(id);
//     setTimeout(() => setCopiedCode(null), 2000);
//   };

//   // Custom components for markdown rendering
//   const components = {
//     code({ node, inline, className, children, ...props }) {
//       const match = /language-(\w+)/.exec(className || "");
//       const language = match ? match[1] : "";
//       const code = String(children).replace(/\n$/, "");
//       const codeId = `code-${Math.random().toString(36).substr(2, 9)}`;

//       if (inline) {
//         return (
//           <code className="bg-gray-700 px-1.5 py-0.5 rounded-md text-sm font-mono">
//             {children}
//           </code>
//         );
//       }

//       return (
//         <div className="relative rounded-lg overflow-hidden my-4 border border-gray-700 group">
//           <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700">
//             <span className="text-xs font-mono text-gray-400">
//               {language || "code"}
//             </span>
//             <button
//               onClick={() => copyToClipboard(code, codeId)}
//               className="p-1.5 rounded-md hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
//               title="Copy code"
//               aria-label="Copy code"
//             >
//               {copiedCode === codeId ? (
//                 <Check size={16} className="text-green-400" />
//               ) : (
//                 <Copy size={16} />
//               )}
//             </button>
//           </div>
//           <SyntaxHighlighter
//             language={language}
//             style={vscDarkPlus}
//             customStyle={{
//               margin: 0,
//               padding: "1rem",
//               borderRadius: 0,
//               background: "#111827",
//               fontSize: "0.875rem",
//             }}
//             wrapLongLines={true}
//           >
//             {code}
//           </SyntaxHighlighter>
//         </div>
//       );
//     },
//     a({ href, children }) {
//       return (
//         <a
//           href={href}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="text-blue-400 hover:text-blue-300 underline underline-offset-4"
//         >
//           {children}
//         </a>
//       );
//     },
//     table({ children }) {
//       return (
//         <div className="overflow-x-auto">
//           <table className="min-w-full border-collapse my-4">{children}</table>
//         </div>
//       );
//     },
//     th({ children }) {
//       return (
//         <th className="px-4 py-2 bg-gray-800 text-left border border-gray-700">
//           {children}
//         </th>
//       );
//     },
//     td({ children }) {
//       return <td className="px-4 py-2 border border-gray-700">{children}</td>;
//     },
//     blockquote({ children }) {
//       return (
//         <blockquote className="border-l-4 border-gray-500 pl-4 italic text-gray-400 my-4">
//           {children}
//         </blockquote>
//       );
//     },
//   };

//   return (
//     <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
//       {!isMobile && <AppSideBar />}

//       <div className="flex flex-col flex-1 max-w-6xl mx-auto h-full overflow-hidden">
//         {/* Header */}
//         <header className="flex items-center justify-between p-4 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
//           <div className="flex items-center space-x-3">
//             <Bot className="text-blue-400" size={24} />
//             <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
//               Devplex Assistant
//             </h1>
//           </div>
//           <div className="flex items-center space-x-2">
//             <button
//               onClick={clearChat}
//               className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
//               title="New chat"
//             >
//               <RefreshCw size={20} />
//             </button>
//             <button
//               onClick={() => setShowSettings(!showSettings)}
//               className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
//               title="Settings"
//             >
//               <Settings size={20} />
//             </button>
//           </div>
//         </header>

//         {/* Settings panel */}
//         {showSettings && (
//           <div className="p-4 bg-gray-900 border-b border-gray-800">
//             <div className="flex justify-between items-center">
//               <button
//                 onClick={clearChat}
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-900/50 hover:bg-red-800/50 transition-colors text-red-300 hover:text-white"
//               >
//                 <Trash2 size={18} /> Clear Chat
//               </button>
//               <div className="text-xs text-gray-500">
//                 Model: GPT-4 • Temperature: 0.7
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Messages area */}
//         <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent p-4 space-y-6">
//           {error && (
//             <div className="p-3 rounded-lg bg-red-900/30 border border-red-800 text-red-200 mb-4 flex items-center">
//               <div className="flex-1">{error}</div>
//               <button
//                 onClick={() => setError(null)}
//                 className="text-red-400 hover:text-white"
//               >
//                 ×
//               </button>
//             </div>
//           )}

//           {messages.length === 0 && (
//             <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
//               <Bot size={48} className="mb-4 text-gray-700" />
//               <h2 className="text-xl font-medium mb-2">
//                 How can I help you today?
//               </h2>
//               <p className="max-w-md">
//                 Ask me anything about coding, debugging, or tech concepts.
//               </p>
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
//                 className={`flex max-w-[90%] md:max-w-[85%] ${
//                   msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                 } items-start gap-3`}
//               >
//                 <div
//                   className={`flex-shrink-0 mt-1 rounded-full p-2 ${
//                     msg.role === "user"
//                       ? "bg-blue-600/20 text-blue-400"
//                       : "bg-purple-600/20 text-purple-400"
//                   }`}
//                 >
//                   {msg.role === "user" ? <User size={18} /> : <Bot size={18} />}
//                 </div>
//                 <div
//                   className={`px-4 py-3 rounded-2xl ${
//                     msg.role === "user"
//                       ? "bg-blue-600/20 border border-blue-800/50 shadow-lg"
//                       : "bg-gray-800/70 border border-gray-700 shadow-lg"
//                   }`}
//                 >
//                   {msg.role === "ai" ? (
//                     <div className="prose prose-invert max-w-none text-gray-200">
//                       <ReactMarkdown
//                         remarkPlugins={[remarkGfm]}
//                         components={components}
//                       >
//                         {msg.content}
//                       </ReactMarkdown>
//                     </div>
//                   ) : (
//                     <div className="whitespace-pre-line text-gray-100">
//                       {msg.content}
//                     </div>
//                   )}
//                   <div
//                     className={`text-xs mt-1.5 ${
//                       msg.role === "user" ? "text-blue-400/70" : "text-gray-500"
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
//               <div className="flex max-w-[85%] flex-row items-start gap-3">
//                 <div className="flex-shrink-0 mt-1 rounded-full p-2 bg-purple-600/20 text-purple-400">
//                   <Bot size={18} />
//                 </div>
//                 <div className="px-4 py-3 rounded-2xl bg-gray-800/70 border border-gray-700">
//                   <div className="flex space-x-2">
//                     <div className="h-2.5 w-2.5 bg-gray-500 rounded-full animate-bounce"></div>
//                     <div
//                       className="h-2.5 w-2.5 bg-gray-500 rounded-full animate-bounce"
//                       style={{ animationDelay: "0.2s" }}
//                     ></div>
//                     <div
//                       className="h-2.5 w-2.5 bg-gray-500 rounded-full animate-bounce"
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
//         <div className="p-4 border-t border-gray-800 bg-gray-900/50 backdrop-blur-sm">
//           <div className="relative">
//             <textarea
//               ref={inputRef}
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               onKeyDown={handleKeyDown}
//               rows={1}
//               className="w-full rounded-xl pl-4 pr-12 py-3 resize-none focus:outline-none bg-gray-800/70 border border-gray-700 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
//               placeholder="Message Devplex Assistant..."
//               style={{
//                 minHeight: "56px",
//                 maxHeight: "200px",
//               }}
//               disabled={isTyping}
//             />
//             <div className="absolute right-2 bottom-3 flex items-center space-x-1">
//               <button className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-700/50 transition-colors">
//                 <Smile size={20} />
//               </button>
//               <button className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-700/50 transition-colors">
//                 <Paperclip size={20} />
//               </button>
//               <button
//                 onClick={handleSend}
//                 disabled={!input.trim() || isTyping}
//                 className={`p-2 rounded-lg transition-colors ${
//                   input.trim() && !isTyping
//                     ? "bg-blue-600 hover:bg-blue-500 text-white"
//                     : "bg-gray-700 text-gray-500 cursor-not-allowed"
//                 }`}
//               >
//                 <SendHorizontal size={20} />
//               </button>
//             </div>
//           </div>
//           <div className="text-xs text-center text-gray-600 mt-2">
//             {isTyping
//               ? "Assistant is typing..."
//               : "Devplex Assistant may produce inaccurate information"}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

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
// } from "lucide-react";
// import AppSideBar from "./AppSideBar";
// import { useLocation } from "react-router-dom";
// import axios from "axios";
// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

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

//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const promptHandled = useRef(false);

//   // Check for mobile view
//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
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
//       setError("Sorry, I'm having trouble connecting. Please try again.");
//       return "I encountered an error processing your request. Please try again.";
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
//     if (!input.trim()) return;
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
//                 fontSize: "0.8rem", // slightly smaller for better fit on mobile
//                 minWidth: "400px", // make sure wide code doesn’t break layout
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
//     <div className="fixed w-full  h-[92vh] bg-black text-gray-200 overflow-hidden">
//       {!isMobile && <AppSideBar />}

//       <div className="flex flex-col flex-1 max-w-6xl mx-auto h-full overflow-hidden">
//         {/* Header */}
//         <header className="flex items-center justify-between p-4 border-b border-gray-900 bg-gray-950 backdrop-blur-sm">
//           <div className="flex items-center space-x-3">
           
//             <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
//               Devplex Assistant
//             </h1>
//           </div>
//           <div className="flex items-center space-x-2">
//             <button
//               onClick={clearChat}
//               className="p-2 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-gray-200 transition-colors"
//               title="New chat"
//             >
//               <RefreshCw size={20} />
//             </button>
//             <button
//               onClick={() => setShowSettings(!showSettings)}
//               className="p-2 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-gray-200 transition-colors"
//               title="Settings"
//             >
//               <Settings size={20} />
//             </button>
//           </div>
//         </header>

//         {/* Settings panel */}
//         {showSettings && (
//           <div className="p-4 bg-gray-950 border-b border-gray-900">
//             <div className="flex justify-between items-center">
//               <button
//                 onClick={clearChat}
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-950 hover:bg-red-900 transition-colors text-red-300 hover:text-white"
//               >
//                 <Trash2 size={18} /> Clear Chat
//               </button>
//               <div className="text-xs text-gray-500">
//                 Model: Gemini-1.5-pro • Temperature: 0.7
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Messages area */}
//         <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent p-4 space-y-6 bg-black">
//           {error && (
//             <div className="p-3 rounded-lg bg-red-950 border border-red-900 text-red-200 mb-4 flex items-center">
//               <div className="flex-1">{error}</div>
//               <button
//                 onClick={() => setError(null)}
//                 className="text-red-400 hover:text-white"
//               >
//                 ×
//               </button>
//             </div>
//           )}

//           {messages.length === 0 && (
//             <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
//               <Bot size={48} className="mb-4 text-gray-700" />
//               <h2 className="text-xl font-medium mb-2">
//                 How can I help you today?
//               </h2>
//               <p className="max-w-md">
//                 Ask me anything about coding, debugging, or tech concepts.
//               </p>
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
//                 className={`flex max-w-[90%] md:max-w-[85%] ${
//                   msg.role === "user" ? "flex-row-reverse" : "flex-row"
//                 } items-start gap-3`}
//               >
//                 <div
//                   className={`flex-shrink-0 mt-1 rounded-full p-2 ${
//                     msg.role === "user"
//                       ? "bg-blue-900/30 text-blue-400"
//                       : "bg-purple-900/30 text-purple-400"
//                   }`}
//                 >
//                   {msg.role === "user" ? <User size={18} /> : <Bot size={18} />}
//                 </div>
//                 <div
//                   className={`px-4 py-3 rounded-2xl ${
//                     msg.role === "user"
//                       ? "bg-blue-950 border border-blue-900 shadow-md"
//                       : "bg-gray-950 border border-gray-900 shadow-md"
//                   }`}
//                 >
//                   {msg.role === "ai" ? (
//                     <div className="prose prose-invert max-w-none text-gray-200">
//                       <ReactMarkdown
//                         remarkPlugins={[remarkGfm]}
//                         components={components}
//                       >
//                         {msg.content}
//                       </ReactMarkdown>
//                     </div>
//                   ) : (
//                     <div className="whitespace-pre-line text-gray-100">
//                       {msg.content}
//                     </div>
//                   )}
//                   <div
//                     className={`text-xs mt-1.5 ${
//                       msg.role === "user" ? "text-blue-400/70" : "text-gray-600"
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
//               <div className="flex max-w-[85%] flex-row items-start gap-3">
//                 <div className="flex-shrink-0 mt-1 rounded-full p-2 bg-purple-900/30 text-purple-400">
//                   <Bot size={18} />
//                 </div>
//                 <div className="px-4 py-3 rounded-2xl bg-gray-950 border border-gray-900">
//                   <div className="flex space-x-2">
//                     <div className="h-2.5 w-2.5 bg-gray-600 rounded-full animate-bounce"></div>
//                     <div
//                       className="h-2.5 w-2.5 bg-gray-600 rounded-full animate-bounce"
//                       style={{ animationDelay: "0.2s" }}
//                     ></div>
//                     <div
//                       className="h-2.5 w-2.5 bg-gray-600 rounded-full animate-bounce"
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
//         <div className="p-4 border-t border-gray-900 bg-gray-950 backdrop-blur-sm">
//           <div className="relative">
//             <textarea
//               ref={inputRef}
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               onKeyDown={handleKeyDown}
//               rows={1}
//               className="w-full rounded-xl pl-4 pr-12 py-3 resize-none focus:outline-none bg-black border border-gray-800 text-white placeholder-gray-600 focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30 transition-all"
//               placeholder="Message Devplex Assistant..."
//               style={{
//                 minHeight: "56px",
//                 maxHeight: "200px",
//               }}
//               disabled={isTyping}
//             />
//             <div className="absolute right-2 bottom-3 flex items-center space-x-1">
//               <button className="p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-gray-900 transition-colors">
//                 <Smile size={20} />
//               </button>
//               <button className="p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-gray-900 transition-colors">
//                 <Paperclip size={20} />
//               </button>
//               <button
//                 onClick={handleSend}
//                 disabled={!input.trim() || isTyping}
//                 className={`p-2 rounded-lg transition-colors ${
//                   input.trim() && !isTyping
//                     ? "bg-blue-700 hover:bg-blue-600 text-white"
//                     : "bg-gray-900 text-gray-600 cursor-not-allowed"
//                 }`}
//               >
//                 <SendHorizontal size={20} />
//               </button>
//             </div>
//           </div>
//           <div className="text-xs text-center text-gray-700 mt-2">
//             {isTyping
//               ? "Assistant is typing..."
//               : "Devplex Assistant may produce inaccurate information"}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useRef, useEffect } from "react";
import {
  SendHorizontal,
  Settings,
  Paperclip,
  Smile,
  RefreshCw,
  Trash2,
  Copy,
  Check,
  Bot,
  User,
  Menu,
  X,
} from "lucide-react";
import AppSideBar from "./AppSideBar";
import { useLocation } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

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

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const promptHandled = useRef(false);
  const textareaRef = useRef(null);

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

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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

  // Fetch AI response
  const fetchAIResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      const response = await axios.post(
        `${apiURL}/api/chatResponse`,
        { prompt: userPrompt },
        { timeout: 30000 }
      );

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      return response.data.ai.content;
    } catch (error) {
      console.error("Failed to fetch AI response:", error.message);
      setError("Sorry, I'm having trouble connecting. Please try again.");
      return "I encountered an error processing your request. Please try again.";
    } finally {
      setIsTyping(false);
    }
  };

  // Handle user message
  const handleUserMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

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

    const aiMessage = await fetchAIResponse(userMessage);

    setMessages((prev) => [
      ...prev,
      {
        role: "ai",
        content: aiMessage,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  const handleSend = () => {
    if (!input.trim()) return;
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

  const clearChat = () => {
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
        <div className="relative  rounded-lg overflow-hidden my-4 border border-gray-800 group">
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

          <div className="overflow-x-auto">
            <SyntaxHighlighter
              language={language}
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: "1rem",
                borderRadius: 0,
                background: "#000000",
                fontSize: "0.8rem", // slightly smaller for better fit on mobile
                minWidth: "100%", // updated for better responsiveness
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
    <div className="fixed w-full mt-16 h-[92vh] md:pl-20 lg:pl-0 bg-black text-gray-200 overflow-hidden">
      <div className="flex flex-col  flex-1 max-w-6xl mx-auto h-full overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between p-3 md:p-4 border-b border-gray-900 bg-gray-950 backdrop-blur-sm">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              Devplex Assistant
            </h1>
          </div>
          <div className="flex items-center space-x-1 md:space-x-2">
            <button
              onClick={clearChat}
              className="p-1.5 md:p-2 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-gray-200 transition-colors"
              title="New chat"
            >
              <RefreshCw size={isMobile ? 18 : 20} />
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 md:p-2 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-gray-200 transition-colors"
              title="Settings"
            >
              <Settings size={isMobile ? 18 : 20} />
            </button>
          </div>
        </header>

        {/* Settings panel */}
        {showSettings && (
          <div className="p-3 md:p-4 bg-gray-950 border-b border-gray-900">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
              <button
                onClick={clearChat}
                className="flex items-center justify-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-lg bg-red-950 hover:bg-red-900 transition-colors text-red-300 hover:text-white"
              >
                <Trash2 size={18} /> Clear Chat
              </button>
              <div className="text-xs text-gray-500 text-center md:text-right">
                Model: Gemini-1.5-pro • Temperature: 0.7
              </div>
            </div>
          </div>
        )}

        {/* Messages area */}
        <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent p-2 md:p-4 space-y-4 md:space-y-6 bg-black">
          {error && (
            <div className="p-3 rounded-lg bg-red-950 border border-red-900 text-red-200 mb-4 flex items-center">
              <div className="flex-1 text-sm md:text-base">{error}</div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-white"
              >
                ×
              </button>
            </div>
          )}

          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
              <img
                src="/assets/logo.png"
                alt="Devplex AI Logo"
                className="h-6 md:h-8 w-auto"
              />
              <h2 className="text-lg md:text-xl font-medium mb-2">
                How can I help you today?
              </h2>
              <p className="max-w-md text-sm md:text-base px-4">
                Ask me anything about coding, debugging, or tech concepts.
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                } items-start gap-2 md:gap-3`}
              >
                <div
                  className={`flex-shrink-0 mt-1 rounded-full p-1.5 md:p-2 ${
                    msg.role === "user"
                      ? "bg-blue-900/30 text-blue-400"
                      : "bg-purple-900/30 text-purple-400"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User size={isMobile ? 16 : 18} />
                  ) : (
                    <img
                      src="/assets/logo.png"
                      alt="Devplex AI Logo"
                      className="h-6 md:h-8 w-auto"
                    />
                  )}
                </div>
                <div
                  className={`px-3 py-2 md:px-4 md:py-3 rounded-2xl ${
                    msg.role === "user"
                      ? "bg-blue-950 border border-blue-900 shadow-md"
                      : "bg-gray-950 border border-gray-900 shadow-md"
                  }`}
                >
                  {msg.role === "ai" ? (
                    <div className="prose prose-invert max-w-none text-sm md:text-base text-gray-200">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={components}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="whitespace-pre-line text-sm md:text-base text-gray-100">
                      {msg.content}
                    </div>
                  )}
                  <div
                    className={`text-xs mt-1 md:mt-1.5 ${
                      msg.role === "user" ? "text-blue-400/70" : "text-gray-600"
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex max-w-[85%] flex-row items-start gap-2 md:gap-3">
                <div className="flex-shrink-0 mt-1 rounded-full p-1.5 md:p-2 bg-purple-900/30 text-purple-400">
                  <img
                    src="/assets/logo.png"
                    alt="Devplex AI Logo"
                    className="h-6 md:h-8 w-auto"
                  />
                </div>
                <div className="px-3 py-2 md:px-4 md:py-3 rounded-2xl bg-gray-950 border border-gray-900">
                  <div className="flex space-x-2">
                    <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-600 rounded-full animate-bounce"></div>
                    <div
                      className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-600 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-600 rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </main>

        {/* Input area */}
        <div className="p-2 md:p-4 border-t border-gray-900 bg-gray-950 backdrop-blur-sm">
          <div className="relative flex gap-2 items-center">
            <textarea
              ref={(el) => {
                inputRef.current = el;
                textareaRef.current = el;
              }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              className="w-full rounded-xl pl-3 pr-10 md:pl-4 md:pr-12 py-2 md:py-3 resize-none focus:outline-none bg-black border border-gray-800 text-sm md:text-base text-white placeholder-gray-600 focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30 transition-all"
              placeholder="Ask anything..."
              style={{
                minHeight: isMobile ? "48px" : "56px",
                maxHeight: "200px",
              }}
              disabled={isTyping}
            />
            <div className="absolute right-1.5 md:right-2 bottom-2 md:bottom-3 flex items-center space-x-1">
              <button className="p-1 md:p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-gray-900 transition-colors">
                <Smile size={isMobile ? 18 : 20} />
              </button>
              {!isMobile && (
                <button className="p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-gray-900 transition-colors">
                  <Paperclip size={20} />
                </button>
              )}
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className={`p-1.5 md:p-2 rounded-lg transition-colors ${
                  input.trim() && !isTyping
                    ? "bg-blue-700 hover:bg-blue-600 text-white"
                    : "bg-gray-900 text-gray-600 cursor-not-allowed"
                }`}
              >
                <SendHorizontal size={isMobile ? 18 : 20} />
              </button>
            </div>
          </div>
          <div className="text-xs text-center text-gray-400 mt-1 md:mt-2">
            {isTyping
              ? "Assistant is typing..."
              : "Devplex Assistant may produce inaccurate information"}
          </div>
        </div>
      </div>
    </div>
  );
}