// import React, { useState, useRef, useEffect } from "react";
// import {
//   Loader2,
//   Sparkles,
//   FileCode,
//   CheckCircle,
//   Terminal,
//   AlertCircle,
//   Copy,
//   Check,
// } from "lucide-react";

// export default function StreamingCodeGenerator() {
//   const [prompt, setPrompt] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [intro, setIntro] = useState("");
//   const [updates, setUpdates] = useState([]);
//   const [projectTitle, setProjectTitle] = useState("");
//   const [explanation, setExplanation] = useState("");
//   const [files, setFiles] = useState({});
//   const [setupInstructions, setSetupInstructions] = useState("");
//   const [error, setError] = useState("");
//   const [currentFile, setCurrentFile] = useState("");
//   const [copiedFile, setCopiedFile] = useState("");
//   const updatesEndRef = useRef(null);

//   useEffect(() => {
//     updatesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [updates]);

//   const apiURL = import.meta.env.VITE_BASE_URL || "http://localhost:3000";

//   const handleGenerate = async () => {
//     if (!prompt.trim()) return;

//     // Reset state
//     setIsGenerating(true);
//     setIntro("");
//     setUpdates([]);
//     setProjectTitle("");
//     setExplanation("");
//     setFiles({});
//     setSetupInstructions("");
//     setError("");
//     setCurrentFile("");
//     setCopiedFile("");

//     try {
//       const response = await fetch(`${apiURL}/api/generate-code/stream`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ prompt }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server error: ${response.status}`);
//       }

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";

//       while (true) {
//         const { done, value } = await reader.read();
//         if (done) break;

//         buffer += decoder.decode(value, { stream: true });
//         const lines = buffer.split("\n");

//         // Keep the last incomplete line in buffer
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             try {
//               const data = JSON.parse(line.slice(6));
//               handleStreamEvent(data);
//             } catch (e) {
//               console.error("Parse error:", e, "Line:", line);
//             }
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Generation error:", err);
//       setError(err.message || "Failed to generate code");
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const handleStreamEvent = (data) => {
//     console.log("Stream event:", data.type, data);

//     switch (data.type) {
//       case "connected":
//         console.log("✓ Stream connected");
//         break;
//       case "intro":
//         if (data.content) {
//           setIntro(data.content);
//           console.log("✓ Intro received");
//         }
//         break;
//       case "update":
//         if (data.operation && data.file) {
//           setUpdates((prev) => {
//             // Prevent duplicate updates
//             const exists = prev.some(
//               (u) => u.operation === data.operation && u.file === data.file
//             );
//             if (exists) return prev;
//             return [...prev, { operation: data.operation, file: data.file }];
//           });
//           console.log(`✓ Update: ${data.operation} ${data.file}`);
//         }
//         break;
//       case "title":
//         if (data.content) {
//           setProjectTitle(data.content);
//           console.log("✓ Title received");
//         }
//         break;
//       case "explanation":
//         if (data.content) {
//           setExplanation(data.content);
//           console.log("✓ Explanation received");
//         }
//         break;
//       case "file_start":
//         if (data.file) {
//           setCurrentFile(data.file);
//           console.log(`✓ File started: ${data.file}`);
//         }
//         break;
//       case "file_complete":
//         if (data.file && data.code) {
//           setFiles((prev) => ({ ...prev, [data.file]: data.code }));
//           setCurrentFile("");
//           console.log(
//             `✓ File completed: ${data.file} (${data.code.length} chars)`
//           );
//         }
//         break;
//       case "setup":
//         if (data.content) {
//           setSetupInstructions(data.content);
//           console.log("✓ Setup instructions received");
//         }
//         break;
//       case "error":
//         setError(data.message || "Unknown error occurred");
//         console.error("✗ Error:", data.message);
//         break;
//       case "done":
//         console.log("✓ Generation complete");
//         setCurrentFile("");
//         break;
//       default:
//         console.warn("Unknown event type:", data.type);
//     }
//   };

//   const copyToClipboard = async (text, filename) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedFile(filename);
//       setTimeout(() => setCopiedFile(""), 2000);
//     } catch (err) {
//       console.error("Failed to copy:", err);
//     }
//   };

//   const examplePrompts = [
//     "Create a modern todo app with dark mode",
//     "Build a weather dashboard with API integration",
//     "Make a portfolio website with animations",
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 sm:p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="text-center mb-8 sm:mb-12">
//           <div className="flex items-center justify-center gap-3 mb-4">
//             <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400" />
//             <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
//               AI Code Generator
//             </h1>
//           </div>
//           <p className="text-slate-300 text-base sm:text-lg">
//             Real-time streaming code generation with live updates
//           </p>
//         </div>

//         {/* Input Section */}
//         <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl p-4 sm:p-8 mb-6 sm:mb-8 border border-slate-700 shadow-2xl">
//           <label className="block text-sm font-medium mb-3 text-slate-300">
//             What would you like to build?
//           </label>
//           <textarea
//             value={prompt}
//             onChange={(e) => setPrompt(e.target.value)}
//             placeholder="Describe your project in detail..."
//             className="w-full h-32 bg-slate-900 border border-slate-600 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
//             disabled={isGenerating}
//           />

//           {/* Example Prompts */}
//           <div className="flex flex-wrap gap-2 mt-4 mb-4">
//             {examplePrompts.map((example, idx) => (
//               <button
//                 key={idx}
//                 onClick={() => setPrompt(example)}
//                 disabled={isGenerating}
//                 className="px-3 sm:px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs sm:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {example}
//               </button>
//             ))}
//           </div>

//           <button
//             onClick={handleGenerate}
//             disabled={isGenerating || !prompt.trim()}
//             className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 sm:py-4 rounded-xl transition-all disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
//           >
//             {isGenerating ? (
//               <>
//                 <Loader2 className="w-5 h-5 animate-spin" />
//                 Generating...
//               </>
//             ) : (
//               <>
//                 <Sparkles className="w-5 h-5" />
//                 Generate Code
//               </>
//             )}
//           </button>
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 mb-6 sm:mb-8 flex items-start gap-3">
//             <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
//             <div>
//               <p className="text-red-200 font-semibold mb-1">Error</p>
//               <p className="text-red-300 text-sm">{error}</p>
//             </div>
//           </div>
//         )}

//         {/* Results Section */}
//         {(intro ||
//           updates.length > 0 ||
//           projectTitle ||
//           Object.keys(files).length > 0) && (
//           <div className="space-y-4 sm:space-y-6">
//             {/* Intro */}
//             {intro && (
//               <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-4 sm:p-6 border border-purple-700/50 backdrop-blur">
//                 <p className="text-base sm:text-lg text-purple-100">{intro}</p>
//               </div>
//             )}

//             {/* Project Title & Explanation */}
//             {projectTitle && (
//               <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                 <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
//                   {projectTitle}
//                 </h2>
//                 {explanation && (
//                   <p className="text-slate-300 text-sm sm:text-base">
//                     {explanation}
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* File Updates Stream */}
//             {updates.length > 0 && (
//               <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                 <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
//                   <Terminal className="w-5 h-5 text-green-400" />
//                   Building Project
//                   {isGenerating && (
//                     <span className="text-sm text-slate-400">
//                       ({updates.length} files)
//                     </span>
//                   )}
//                 </h3>
//                 <div className="space-y-2 max-h-64 overflow-y-auto">
//                   {updates.map((update, idx) => (
//                     <div
//                       key={idx}
//                       className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-lg"
//                     >
//                       {currentFile === update.file ? (
//                         <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
//                       ) : (
//                         <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
//                       )}
//                       <span className="text-slate-400 text-xs sm:text-sm capitalize">
//                         {update.operation}
//                       </span>
//                       <span className="text-white font-mono text-xs sm:text-sm truncate">
//                         {update.file}
//                       </span>
//                     </div>
//                   ))}
//                   <div ref={updatesEndRef} />
//                 </div>
//               </div>
//             )}

//             {/* Generated Files */}
//             {Object.keys(files).length > 0 && (
//               <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                 <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
//                   <FileCode className="w-5 h-5 text-blue-400" />
//                   Generated Files ({Object.keys(files).length})
//                 </h3>
//                 <div className="space-y-4">
//                   {Object.entries(files).map(([filename, code]) => (
//                     <div
//                       key={filename}
//                       className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700"
//                     >
//                       <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center justify-between">
//                         <span className="truncate flex-1">{filename}</span>
//                         <div className="flex items-center gap-3">
//                           <span className="text-xs text-slate-500">
//                             {code.split("\n").length} lines
//                           </span>
//                           <button
//                             onClick={() => copyToClipboard(code, filename)}
//                             className="p-1.5 hover:bg-slate-700 rounded transition-colors"
//                             title="Copy code"
//                           >
//                             {copiedFile === filename ? (
//                               <Check className="w-4 h-4 text-green-400" />
//                             ) : (
//                               <Copy className="w-4 h-4 text-slate-400" />
//                             )}
//                           </button>
//                         </div>
//                       </div>
//                       <pre className="p-4 text-xs sm:text-sm overflow-x-auto max-h-96 text-slate-300">
//                         <code>{code}</code>
//                       </pre>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Setup Instructions */}
//             {setupInstructions && (
//               <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 rounded-xl p-4 sm:p-6 border border-green-700/50 backdrop-blur">
//                 <h3 className="text-lg sm:text-xl font-semibold mb-3 flex items-center gap-2 text-green-300">
//                   <Terminal className="w-5 h-5" />
//                   Setup Instructions
//                 </h3>
//                 <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
//                   <code className="text-green-100 font-mono text-xs sm:text-sm block">
//                     {setupInstructions}
//                   </code>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Loading indicator when generating but no content yet */}
//         {isGenerating && !intro && updates.length === 0 && (
//           <div className="flex flex-col items-center justify-center py-12 space-y-4">
//             <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
//             <p className="text-slate-400 text-sm">Connecting to AI...</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// import React, { useState, useRef, useEffect } from "react";
// import {
//   Loader2,
//   Sparkles,
//   FileCode,
//   CheckCircle,
//   Terminal,
//   AlertCircle,
//   Copy,
//   Check,
//   Clock,
// } from "lucide-react";

// export default function StreamingCodeGenerator() {
//   const [prompt, setPrompt] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [intro, setIntro] = useState("");
//   const [updates, setUpdates] = useState([]);
//   const [projectTitle, setProjectTitle] = useState("");
//   const [explanation, setExplanation] = useState("");
//   const [files, setFiles] = useState({});
//   const [setupInstructions, setSetupInstructions] = useState("");
//   const [error, setError] = useState("");
//   const [currentFile, setCurrentFile] = useState("");
//   const [copiedFile, setCopiedFile] = useState("");
//   const [streamingCode, setStreamingCode] = useState("");
//   const updatesEndRef = useRef(null);
//   const codeEndRef = useRef(null);

//   useEffect(() => {
//     updatesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [updates]);

//   useEffect(() => {
//     codeEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [streamingCode]);

//   const apiURL = import.meta.env?.VITE_BASE_URL || "http://localhost:3000";

//   const handleGenerate = async () => {
//     if (!prompt.trim()) return;

//     // Reset state
//     setIsGenerating(true);
//     setIntro("");
//     setUpdates([]);
//     setProjectTitle("");
//     setExplanation("");
//     setFiles({});
//     setSetupInstructions("");
//     setError("");
//     setCurrentFile("");
//     setCopiedFile("");
//     setStreamingCode("");

//     try {
//       const response = await fetch(`${apiURL}/api/generate-code/stream`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ prompt }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server error: ${response.status}`);
//       }

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";

//       while (true) {
//         const { done, value } = await reader.read();
//         if (done) break;

//         buffer += decoder.decode(value, { stream: true });
//         const lines = buffer.split("\n");

//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             try {
//               const data = JSON.parse(line.slice(6));
//               handleStreamEvent(data);
//             } catch (e) {
//               console.error("Parse error:", e, "Line:", line);
//             }
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Generation error:", err);
//       setError(err.message || "Failed to generate code");
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const handleStreamEvent = (data) => {
//     console.log("Stream event:", data.type, data);

//     switch (data.type) {
//       case "connected":
//         console.log("✓ Stream connected");
//         break;
//       case "intro":
//         if (data.content) {
//           setIntro(data.content);
//           console.log("✓ Intro received");
//         }
//         break;
//       case "update":
//         if (data.operation && data.file) {
//           setUpdates((prev) => {
//             const exists = prev.some(
//               (u) => u.file === data.file && u.status !== "pending"
//             );
//             if (exists) return prev;

//             // Add new update with pending status
//             return [
//               ...prev,
//               {
//                 operation: data.operation,
//                 file: data.file,
//                 status: "pending",
//                 timestamp: Date.now(),
//               },
//             ];
//           });
//           console.log(`✓ Update: ${data.operation} ${data.file}`);
//         }
//         break;
//       case "title":
//         if (data.content) {
//           setProjectTitle(data.content);
//           console.log("✓ Title received");
//         }
//         break;
//       case "explanation":
//         if (data.content) {
//           setExplanation(data.content);
//           console.log("✓ Explanation received");
//         }
//         break;
//       case "file_start":
//         if (data.file) {
//           setCurrentFile(data.file);
//           setStreamingCode("");
//           // Update the status to 'in-progress'
//           setUpdates((prev) =>
//             prev.map((u) =>
//               u.file === data.file ? { ...u, status: "in-progress" } : u
//             )
//           );
//           console.log(`✓ File started: ${data.file}`);
//         }
//         break;
//       case "code_chunk":
//         if (data.chunk) {
//           setStreamingCode((prev) => prev + data.chunk);
//         }
//         break;
//       case "file_complete":
//         if (data.file && data.code) {
//           setFiles((prev) => ({ ...prev, [data.file]: data.code }));
//           setStreamingCode("");
//           setCurrentFile("");
//           // Update the status to 'complete'
//           setUpdates((prev) =>
//             prev.map((u) =>
//               u.file === data.file ? { ...u, status: "complete" } : u
//             )
//           );
//           console.log(
//             `✓ File completed: ${data.file} (${data.code.length} chars)`
//           );
//         }
//         break;
//       case "setup":
//         if (data.content) {
//           setSetupInstructions(data.content);
//           console.log("✓ Setup instructions received");
//         }
//         break;
//       case "error":
//         setError(data.message || "Unknown error occurred");
//         console.error("✗ Error:", data.message);
//         break;
//       case "done":
//         console.log("✓ Generation complete");
//         setCurrentFile("");
//         setStreamingCode("");
//         break;
//       default:
//         console.warn("Unknown event type:", data.type);
//     }
//   };

//   const copyToClipboard = async (text, filename) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedFile(filename);
//       setTimeout(() => setCopiedFile(""), 2000);
//     } catch (err) {
//       console.error("Failed to copy:", err);
//     }
//   };

//   const examplePrompts = [
//     "Create a modern todo app with dark mode",
//     "Build a weather dashboard with API integration",
//     "Make a portfolio website with animations",
//   ];

//   const getStatusIcon = (status) => {
//     switch (status) {
//       case "complete":
//         return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
//       case "in-progress":
//         return (
//           <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
//         );
//       default:
//         return <Clock className="w-4 h-4 text-slate-500 flex-shrink-0" />;
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 sm:p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="text-center mb-8 sm:mb-12">
//           <div className="flex items-center justify-center gap-3 mb-4">
//             <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400" />
//             <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
//               AI Code Generator
//             </h1>
//           </div>
//           <p className="text-slate-300 text-base sm:text-lg">
//             Real-time streaming code generation with live updates
//           </p>
//         </div>

//         {/* Input Section */}
//         <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl p-4 sm:p-8 mb-6 sm:mb-8 border border-slate-700 shadow-2xl">
//           <label className="block text-sm font-medium mb-3 text-slate-300">
//             What would you like to build?
//           </label>
//           <textarea
//             value={prompt}
//             onChange={(e) => setPrompt(e.target.value)}
//             placeholder="Describe your project in detail..."
//             className="w-full h-32 bg-slate-900 border border-slate-600 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
//             disabled={isGenerating}
//           />

//           {/* Example Prompts */}
//           <div className="flex flex-wrap gap-2 mt-4 mb-4">
//             {examplePrompts.map((example, idx) => (
//               <button
//                 key={idx}
//                 onClick={() => setPrompt(example)}
//                 disabled={isGenerating}
//                 className="px-3 sm:px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs sm:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {example}
//               </button>
//             ))}
//           </div>

//           <button
//             onClick={handleGenerate}
//             disabled={isGenerating || !prompt.trim()}
//             className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 sm:py-4 rounded-xl transition-all disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
//           >
//             {isGenerating ? (
//               <>
//                 <Loader2 className="w-5 h-5 animate-spin" />
//                 Generating...
//               </>
//             ) : (
//               <>
//                 <Sparkles className="w-5 h-5" />
//                 Generate Code
//               </>
//             )}
//           </button>
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 mb-6 sm:mb-8 flex items-start gap-3">
//             <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
//             <div>
//               <p className="text-red-200 font-semibold mb-1">Error</p>
//               <p className="text-red-300 text-sm">{error}</p>
//             </div>
//           </div>
//         )}

//         {/* Results Section */}
//         {(intro ||
//           updates.length > 0 ||
//           projectTitle ||
//           Object.keys(files).length > 0) && (
//           <div className="space-y-4 sm:space-y-6">
//             {/* Intro */}
//             {intro && (
//               <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-4 sm:p-6 border border-purple-700/50 backdrop-blur">
//                 <p className="text-base sm:text-lg text-purple-100">{intro}</p>
//               </div>
//             )}

//             {/* Project Title & Explanation */}
//             {projectTitle && (
//               <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                 <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
//                   {projectTitle}
//                 </h2>
//                 {explanation && (
//                   <p className="text-slate-300 text-sm sm:text-base">
//                     {explanation}
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* Side-by-Side: Updates and Code */}
//             {updates.length > 0 && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
//                 {/* File Updates Stream */}
//                 <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700 h-fit lg:sticky lg:top-4">
//                   <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
//                     <Terminal className="w-5 h-5 text-green-400" />
//                     Building Project
//                     <span className="text-sm text-slate-400">
//                       ({updates.filter((u) => u.status === "complete").length}/
//                       {updates.length})
//                     </span>
//                   </h3>
//                   <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
//                     {updates.map((update, idx) => (
//                       <div
//                         key={idx}
//                         className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
//                           update.status === "in-progress"
//                             ? "bg-blue-900/30 border border-blue-700/50"
//                             : update.status === "complete"
//                             ? "bg-slate-900/50"
//                             : "bg-slate-900/30"
//                         }`}
//                       >
//                         {getStatusIcon(update.status)}
//                         <span className="text-slate-400 text-xs sm:text-sm capitalize min-w-[60px]">
//                           {update.operation}
//                         </span>
//                         <span className="text-white font-mono text-xs sm:text-sm truncate flex-1">
//                           {update.file}
//                         </span>
//                       </div>
//                     ))}
//                     <div ref={updatesEndRef} />
//                   </div>
//                 </div>

//                 {/* Live Code Display */}
//                 <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                   <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
//                     <FileCode className="w-5 h-5 text-blue-400" />
//                     {currentFile ? (
//                       <>
//                         <span className="text-blue-400">Generating:</span>
//                         <span className="font-mono text-sm truncate">
//                           {currentFile}
//                         </span>
//                       </>
//                     ) : (
//                       `Generated Files (${Object.keys(files).length})`
//                     )}
//                   </h3>

//                   {/* Streaming Code */}
//                   {streamingCode && currentFile && (
//                     <div className="mb-4 bg-slate-900 rounded-lg overflow-hidden border border-blue-700/50">
//                       <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center gap-2">
//                         <Loader2 className="w-3 h-3 text-blue-400 animate-spin" />
//                         <span className="truncate flex-1">{currentFile}</span>
//                         <span className="text-xs text-blue-400">Live</span>
//                       </div>
//                       <div className="p-4 max-h-[500px] overflow-y-auto">
//                         <pre className="text-xs sm:text-sm text-slate-300">
//                           <code>{streamingCode}</code>
//                         </pre>
//                         <div ref={codeEndRef} />
//                       </div>
//                     </div>
//                   )}

//                   {/* Completed Files */}
//                   <div className="space-y-4 max-h-[600px] overflow-y-auto">
//                     {Object.entries(files).map(([filename, code]) => (
//                       <div
//                         key={filename}
//                         className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700"
//                       >
//                         <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center justify-between">
//                           <span className="truncate flex-1">{filename}</span>
//                           <div className="flex items-center gap-3">
//                             <span className="text-xs text-slate-500">
//                               {code.split("\n").length} lines
//                             </span>
//                             <button
//                               onClick={() => copyToClipboard(code, filename)}
//                               className="p-1.5 hover:bg-slate-700 rounded transition-colors"
//                               title="Copy code"
//                             >
//                               {copiedFile === filename ? (
//                                 <Check className="w-4 h-4 text-green-400" />
//                               ) : (
//                                 <Copy className="w-4 h-4 text-slate-400" />
//                               )}
//                             </button>
//                           </div>
//                         </div>
//                         <pre className="p-4 text-xs sm:text-sm overflow-x-auto max-h-96 text-slate-300">
//                           <code>{code}</code>
//                         </pre>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Setup Instructions */}
//             {setupInstructions && (
//               <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 rounded-xl p-4 sm:p-6 border border-green-700/50 backdrop-blur">
//                 <h3 className="text-lg sm:text-xl font-semibold mb-3 flex items-center gap-2 text-green-300">
//                   <Terminal className="w-5 h-5" />
//                   Setup Instructions
//                 </h3>
//                 <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4">
//                   <pre className="text-green-100 font-mono text-xs sm:text-sm whitespace-pre-wrap">
//                     {setupInstructions}
//                   </pre>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Loading indicator when generating but no content yet */}
//         {isGenerating && !intro && updates.length === 0 && (
//           <div className="flex flex-col items-center justify-center py-12 space-y-4">
//             <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
//             <p className="text-slate-400 text-sm">Connecting to AI...</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// import React, { useState, useRef, useEffect } from "react";
// import {
//   Loader2,
//   Sparkles,
//   FileCode,
//   CheckCircle,
//   Terminal,
//   AlertCircle,
//   Copy,
//   Check,
//   Clock,
//   FolderOpen,
//   Code2,
//   Zap,
//   Download,
//   Eye,
//   EyeOff,
// } from "lucide-react";

// export default function StreamingCodeGenerator() {
//   const [prompt, setPrompt] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [intro, setIntro] = useState("");
//   const [updates, setUpdates] = useState([]);
//   const [projectTitle, setProjectTitle] = useState("");
//   const [explanation, setExplanation] = useState("");
//   const [files, setFiles] = useState({});
//   const [setupInstructions, setSetupInstructions] = useState("");
//   const [error, setError] = useState("");
//   const [currentFile, setCurrentFile] = useState("");
//   const [copiedFile, setCopiedFile] = useState("");
//   const [streamingCode, setStreamingCode] = useState("");
//   const [selectedFile, setSelectedFile] = useState("");
//   const [collapsedFiles, setCollapsedFiles] = useState(new Set());
//   const updatesEndRef = useRef(null);
//   const codeEndRef = useRef(null);

//   useEffect(() => {
//     updatesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [updates]);

//   useEffect(() => {
//     codeEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [streamingCode]);

//   const apiURL = import.meta.env?.VITE_BASE_URL || "http://localhost:3000";

//   const handleGenerate = async () => {
//     if (!prompt.trim()) return;

//     // Reset state
//     setIsGenerating(true);
//     setIntro("");
//     setUpdates([]);
//     setProjectTitle("");
//     setExplanation("");
//     setFiles({});
//     setSetupInstructions("");
//     setError("");
//     setCurrentFile("");
//     setCopiedFile("");
//     setStreamingCode("");
//     setSelectedFile("");
//     setCollapsedFiles(new Set());

//     try {
//       const response = await fetch(`${apiURL}/api/generate-code/stream`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ prompt }),
//       });

//       if (!response.ok) {
//         throw new Error(`Server error: ${response.status}`);
//       }

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";

//       while (true) {
//         const { done, value } = await reader.read();
//         if (done) break;

//         buffer += decoder.decode(value, { stream: true });
//         const lines = buffer.split("\n");

//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             try {
//               const data = JSON.parse(line.slice(6));
//               handleStreamEvent(data);
//             } catch (e) {
//               console.error("Parse error:", e, "Line:", line);
//             }
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Generation error:", err);
//       setError(err.message || "Failed to generate code");
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   // Enhanced validation functions
//   const isValidContent = (content, minLength = 5) => {
//     return (
//       content &&
//       typeof content === "string" &&
//       content.trim().length >= minLength
//     );
//   };

//   const isValidFileName = (filename) => {
//     if (!filename || typeof filename !== "string") return false;
//     const trimmed = filename.trim();

//     // Must have proper extension
//     if (!trimmed.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) return false;

//     // Must be at least 3 characters (e.g., "a.js")
//     if (trimmed.length < 3) return false;

//     // If it's a component path, ensure component name exists
//     if (trimmed.includes("components/")) {
//       const parts = trimmed.split("/");
//       if (parts.length !== 2) return false; // Should be exactly "components/File.jsx"
//       const componentName = parts[1];
//       // Component name should be more than just extension
//       if (componentName.match(/^\.jsx?$/)) return false;
//     }

//     // Should not end with path separator
//     if (trimmed.endsWith("/")) return false;

//     return true;
//   };

//   const handleStreamEvent = (data) => {
//     console.log("Stream event:", data.type, data);

//     switch (data.type) {
//       case "connected":
//         console.log("✓ Stream connected");
//         break;

//       case "intro":
//         // Enhanced validation for intro - ensure it's complete
//         if (isValidContent(data.content, 20)) {
//           const cleanIntro = data.content.trim();
//           // Only set if it's substantially complete (has punctuation or is long)
//           if (cleanIntro.match(/[.!?:]$/) || cleanIntro.length > 50) {
//             setIntro(cleanIntro);
//             console.log(
//               "✓ Intro received:",
//               cleanIntro.substring(0, 100) + "..."
//             );
//           } else {
//             console.log(
//               "⚠ Intro incomplete, waiting for more content:",
//               cleanIntro.length,
//               "chars"
//             );
//           }
//         }
//         break;

//       case "update":
//         // Enhanced file validation for updates
//         if (data.operation && data.file) {
//           const cleanFile = data.file.trim();

//           if (isValidFileName(cleanFile)) {
//             setUpdates((prev) => {
//               // Check if this exact file already exists
//               const exists = prev.some((u) => u.file === cleanFile);
//               if (exists) {
//                 console.log("⚠ Duplicate update skipped:", cleanFile);
//                 return prev;
//               }

//               console.log(`✓ Update added: ${data.operation} ${cleanFile}`);
//               return [
//                 ...prev,
//                 {
//                   operation: data.operation,
//                   file: cleanFile,
//                   status: "pending",
//                   timestamp: Date.now(),
//                 },
//               ];
//             });
//           } else {
//             console.log("⚠ Invalid file name skipped:", cleanFile);
//           }
//         }
//         break;

//       case "title":
//         // Enhanced validation for title
//         if (isValidContent(data.content, 5)) {
//           const cleanTitle = data.content.trim();
//           setProjectTitle(cleanTitle);
//           console.log("✓ Title received:", cleanTitle);
//         }
//         break;

//       case "explanation":
//         // Enhanced validation for explanation - ensure it's complete
//         if (isValidContent(data.content, 20)) {
//           const cleanExplanation = data.content.trim();
//           // Only set if it's substantially complete
//           if (
//             cleanExplanation.match(/[.!?]$/) ||
//             cleanExplanation.length > 50
//           ) {
//             setExplanation(cleanExplanation);
//             console.log(
//               "✓ Explanation received:",
//               cleanExplanation.substring(0, 100) + "..."
//             );
//           } else {
//             console.log(
//               "⚠ Explanation incomplete, waiting for more content:",
//               cleanExplanation.length,
//               "chars"
//             );
//           }
//         }
//         break;

//       case "file_start":
//         if (data.file && isValidFileName(data.file.trim())) {
//           const cleanFile = data.file.trim();
//           setCurrentFile(cleanFile);
//           setStreamingCode("");
//           setSelectedFile(cleanFile);

//           setUpdates((prev) =>
//             prev.map((u) =>
//               u.file === cleanFile ? { ...u, status: "in-progress" } : u
//             )
//           );
//           console.log(`✓ File started: ${cleanFile}`);
//         } else {
//           console.log("⚠ Invalid file_start:", data.file);
//         }
//         break;

//       case "code_chunk":
//         if (data.chunk) {
//           setStreamingCode((prev) => prev + data.chunk);
//         }
//         break;

//       case "file_complete":
//         if (data.file && data.code && isValidFileName(data.file.trim())) {
//           const cleanFile = data.file.trim();
//           const cleanCode = data.code.trim();

//           if (cleanCode.length > 0) {
//             setFiles((prev) => ({ ...prev, [cleanFile]: cleanCode }));
//             setStreamingCode("");
//             setCurrentFile("");

//             setUpdates((prev) =>
//               prev.map((u) =>
//                 u.file === cleanFile ? { ...u, status: "complete" } : u
//               )
//             );
//             console.log(
//               `✓ File completed: ${cleanFile} (${cleanCode.length} chars, ${
//                 cleanCode.split("\n").length
//               } lines)`
//             );
//           } else {
//             console.log("⚠ Empty file content:", cleanFile);
//           }
//         }
//         break;

//       case "setup":
//         if (isValidContent(data.content, 5)) {
//           const cleanSetup = data.content.trim();
//           setSetupInstructions(cleanSetup);
//           console.log("✓ Setup instructions received:", cleanSetup);
//         }
//         break;

//       case "error":
//         const errorMsg = data.message || "Unknown error occurred";
//         setError(errorMsg);
//         console.error("✗ Error:", errorMsg);
//         break;

//       case "done":
//         console.log("✓ Generation complete");
//         console.log(
//           `📊 Final stats: ${Object.keys(files).length} files, ${
//             updates.filter((u) => u.status === "complete").length
//           } completed`
//         );
//         setCurrentFile("");
//         setStreamingCode("");
//         break;

//       default:
//         console.warn("Unknown event type:", data.type, data);
//     }
//   };

//   const copyToClipboard = async (text, filename) => {
//     try {
//       await navigator.clipboard.writeText(text);
//       setCopiedFile(filename);
//       setTimeout(() => setCopiedFile(""), 2000);
//     } catch (err) {
//       console.error("Failed to copy:", err);
//     }
//   };

//   const toggleFileCollapse = (filename) => {
//     setCollapsedFiles((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(filename)) {
//         newSet.delete(filename);
//       } else {
//         newSet.add(filename);
//       }
//       return newSet;
//     });
//   };

//   const downloadAllFiles = () => {
//     Object.entries(files).forEach(([filename, code]) => {
//       const blob = new Blob([code], { type: "text/plain" });
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = filename;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       URL.revokeObjectURL(url);
//     });
//   };

//   const examplePrompts = [
//     "Create a modern todo app with dark mode",
//     "Build a weather dashboard with API integration",
//     "Make a portfolio website with animations",
//   ];

//   const getStatusIcon = (status) => {
//     switch (status) {
//       case "complete":
//         return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
//       case "in-progress":
//         return (
//           <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
//         );
//       default:
//         return <Clock className="w-4 h-4 text-slate-500 flex-shrink-0" />;
//     }
//   };

//   const getFileIcon = (filename) => {
//     if (filename.includes("component") || filename.includes("Component"))
//       return Code2;
//     if (filename.endsWith(".css")) return Sparkles;
//     if (filename.endsWith(".js") || filename.endsWith(".jsx")) return FileCode;
//     return FolderOpen;
//   };

//   const organizeFiles = (files) => {
//     const organized = {
//       root: [],
//       components: [],
//     };

//     Object.keys(files).forEach((filename) => {
//       if (filename.startsWith("components/")) {
//         organized.components.push(filename);
//       } else {
//         organized.root.push(filename);
//       }
//     });

//     // Sort alphabetically
//     organized.root.sort();
//     organized.components.sort();

//     return organized;
//   };

//   const completedFiles = Object.keys(files).length;
//   const totalFiles = updates.length;
//   const progress = totalFiles > 0 ? (completedFiles / totalFiles) * 100 : 0;

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 sm:p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="text-center mb-8 sm:mb-12">
//           <div className="flex items-center justify-center gap-3 mb-4">
//             <div className="relative">
//               <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400 animate-pulse" />
//               <Zap className="w-4 h-4 text-yellow-400 absolute -top-1 -right-1" />
//             </div>
//             <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
//               AI Code Generator
//             </h1>
//           </div>
//           <p className="text-slate-300 text-base sm:text-lg">
//             Real-time streaming code generation with live updates
//           </p>
//         </div>

//         {/* Input Section */}
//         <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl p-4 sm:p-8 mb-6 sm:mb-8 border border-slate-700 shadow-2xl">
//           <label className="block text-sm font-medium mb-3 text-slate-300 flex items-center gap-2">
//             <Terminal className="w-4 h-4" />
//             What would you like to build?
//           </label>
//           <textarea
//             value={prompt}
//             onChange={(e) => setPrompt(e.target.value)}
//             placeholder="Describe your project in detail... (e.g., Create a modern dashboard with charts, user authentication, and dark mode)"
//             className="w-full h-32 bg-slate-900 border border-slate-600 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
//             disabled={isGenerating}
//           />

//           {/* Example Prompts */}
//           <div className="flex flex-wrap gap-2 mt-4 mb-4">
//             <span className="text-xs text-slate-400 w-full mb-1">
//               Try these examples:
//             </span>
//             {examplePrompts.map((example, idx) => (
//               <button
//                 key={idx}
//                 onClick={() => setPrompt(example)}
//                 disabled={isGenerating}
//                 className="px-3 sm:px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs sm:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
//               >
//                 <Sparkles className="w-3 h-3" />
//                 {example}
//               </button>
//             ))}
//           </div>

//           <button
//             onClick={handleGenerate}
//             disabled={isGenerating || !prompt.trim()}
//             className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 sm:py-4 rounded-xl transition-all disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-purple-500/50"
//           >
//             {isGenerating ? (
//               <>
//                 <Loader2 className="w-5 h-5 animate-spin" />
//                 Generating... {completedFiles}/{totalFiles} files
//               </>
//             ) : (
//               <>
//                 <Sparkles className="w-5 h-5" />
//                 Generate Code
//               </>
//             )}
//           </button>

//           {/* Progress Bar */}
//           {isGenerating && totalFiles > 0 && (
//             <div className="mt-4">
//               <div className="flex justify-between text-xs text-slate-400 mb-2">
//                 <span>Progress</span>
//                 <span>{Math.round(progress)}%</span>
//               </div>
//               <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
//                 <div
//                   className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-300"
//                   style={{ width: `${progress}%` }}
//                 />
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 mb-6 sm:mb-8 flex items-start gap-3">
//             <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
//             <div className="flex-1">
//               <p className="text-red-200 font-semibold mb-1">Error</p>
//               <p className="text-red-300 text-sm">{error}</p>
//             </div>
//             <button
//               onClick={() => setError("")}
//               className="text-red-400 hover:text-red-300 transition-colors"
//             >
//               ✕
//             </button>
//           </div>
//         )}

//         {/* Results Section */}
//         {(intro ||
//           updates.length > 0 ||
//           projectTitle ||
//           Object.keys(files).length > 0) && (
//           <div className="space-y-4 sm:space-y-6">
//             {/* Intro */}
//             {intro && (
//               <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-4 sm:p-6 border border-purple-700/50 backdrop-blur animate-fadeIn">
//                 <div className="flex items-start gap-3">
//                   <Sparkles className="w-5 h-5 text-purple-300 mt-1 flex-shrink-0" />
//                   <p className="text-base sm:text-lg text-purple-100 leading-relaxed">
//                     {intro}
//                   </p>
//                 </div>
//               </div>
//             )}

//             {/* Project Title & Explanation */}
//             {projectTitle && (
//               <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                 <div className="flex items-start justify-between gap-4 mb-3">
//                   <h2 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 flex items-center gap-3">
//                     <FolderOpen className="w-7 h-7 text-blue-400" />
//                     {projectTitle}
//                   </h2>
//                   {Object.keys(files).length > 0 && (
//                     <button
//                       onClick={downloadAllFiles}
//                       className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
//                       title="Download all files"
//                     >
//                       <Download className="w-4 h-4" />
//                       <span className="hidden sm:inline">Download All</span>
//                     </button>
//                   )}
//                 </div>
//                 {explanation && (
//                   <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
//                     {explanation}
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* Side-by-Side: Updates and Code */}
//             {updates.length > 0 && (
//               <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
//                 {/* File Updates Stream - Left Sidebar */}
//                 <div className="lg:col-span-1 bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700 h-fit lg:sticky lg:top-4">
//                   <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
//                     <Terminal className="w-5 h-5 text-green-400" />
//                     Building Project
//                   </h3>
//                   <div className="mb-4 bg-slate-900/50 rounded-lg p-3">
//                     <div className="flex justify-between items-center text-sm mb-2">
//                       <span className="text-slate-400">Files</span>
//                       <span className="text-green-400 font-semibold">
//                         {completedFiles}/{totalFiles}
//                       </span>
//                     </div>
//                     <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
//                       <div
//                         className="bg-gradient-to-r from-green-500 to-emerald-500 h-full transition-all duration-300"
//                         style={{ width: `${progress}%` }}
//                       />
//                     </div>
//                   </div>
//                   <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
//                     {updates.map((update, idx) => (
//                       <div
//                         key={`${update.file}-${idx}`}
//                         className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
//                           update.status === "in-progress"
//                             ? "bg-blue-900/30 border border-blue-700/50 shadow-lg shadow-blue-500/20"
//                             : update.status === "complete"
//                             ? "bg-green-900/20 border border-green-800/30"
//                             : "bg-slate-900/30 border border-slate-800"
//                         }`}
//                       >
//                         {getStatusIcon(update.status)}
//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center gap-2">
//                             <span className="text-slate-400 text-xs capitalize">
//                               {update.operation}
//                             </span>
//                           </div>
//                           <span className="text-white font-mono text-xs sm:text-sm truncate block">
//                             {update.file}
//                           </span>
//                         </div>
//                       </div>
//                     ))}
//                     <div ref={updatesEndRef} />
//                   </div>
//                 </div>

//                 {/* Live Code Display - Main Area */}
//                 <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
//                   <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
//                     <h3 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
//                       <FileCode className="w-5 h-5 text-blue-400" />
//                       {currentFile ? (
//                         <span className="flex items-center gap-2">
//                           <span className="text-blue-400">Generating:</span>
//                           <span className="font-mono text-sm truncate">
//                             {currentFile}
//                           </span>
//                         </span>
//                       ) : (
//                         `Generated Files (${Object.keys(files).length})`
//                       )}
//                     </h3>
//                     {Object.keys(files).length > 0 && (
//                       <div className="flex items-center gap-2 text-xs text-slate-400">
//                         <Code2 className="w-4 h-4" />
//                         {Object.values(files).reduce(
//                           (acc, code) => acc + code.split("\n").length,
//                           0
//                         )}{" "}
//                         lines total
//                       </div>
//                     )}
//                   </div>

//                   {/* Streaming Code */}
//                   {streamingCode && currentFile && (
//                     <div className="mb-4 bg-slate-900 rounded-lg overflow-hidden border-2 border-blue-500/50 shadow-lg shadow-blue-500/20 animate-pulse">
//                       <div className="bg-gradient-to-r from-blue-900 to-blue-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center gap-2">
//                         <Loader2 className="w-3 h-3 text-blue-400 animate-spin" />
//                         <span className="truncate flex-1">{currentFile}</span>
//                         <span className="text-xs text-blue-300 font-semibold px-2 py-0.5 bg-blue-700 rounded">
//                           LIVE
//                         </span>
//                       </div>
//                       <div className="p-4 max-h-[500px] overflow-y-auto custom-scrollbar">
//                         <pre className="text-xs sm:text-sm text-slate-300 font-mono">
//                           <code>{streamingCode}</code>
//                         </pre>
//                         <div ref={codeEndRef} />
//                       </div>
//                     </div>
//                   )}

//                   {/* File Tree View */}
//                   {Object.keys(files).length > 0 && (
//                     <div className="space-y-3">
//                       {(() => {
//                         const organized = organizeFiles(files);
//                         return (
//                           <>
//                             {/* Root Files */}
//                             {organized.root.length > 0 && (
//                               <div>
//                                 <div className="flex items-center gap-2 mb-2 text-slate-400 text-sm">
//                                   <FolderOpen className="w-4 h-4" />
//                                   <span className="font-semibold">
//                                     Root Files ({organized.root.length})
//                                   </span>
//                                 </div>
//                                 <div className="space-y-2 ml-2">
//                                   {organized.root.map((filename) => {
//                                     const Icon = getFileIcon(filename);
//                                     const isCollapsed =
//                                       collapsedFiles.has(filename);
//                                     const code = files[filename];
//                                     return (
//                                       <div
//                                         key={filename}
//                                         className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 hover:border-slate-600 transition-all"
//                                       >
//                                         <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center justify-between">
//                                           <div className="flex items-center gap-2 flex-1 min-w-0">
//                                             <Icon className="w-4 h-4 text-purple-400 flex-shrink-0" />
//                                             <span className="truncate">
//                                               {filename}
//                                             </span>
//                                           </div>
//                                           <div className="flex items-center gap-2 ml-2">
//                                             <span className="text-xs text-slate-500 whitespace-nowrap">
//                                               {code.split("\n").length} lines
//                                             </span>
//                                             <button
//                                               onClick={() =>
//                                                 toggleFileCollapse(filename)
//                                               }
//                                               className="p-1.5 hover:bg-slate-700 rounded transition-colors"
//                                               title={
//                                                 isCollapsed
//                                                   ? "Show code"
//                                                   : "Hide code"
//                                               }
//                                             >
//                                               {isCollapsed ? (
//                                                 <Eye className="w-4 h-4 text-slate-400" />
//                                               ) : (
//                                                 <EyeOff className="w-4 h-4 text-slate-400" />
//                                               )}
//                                             </button>
//                                             <button
//                                               onClick={() =>
//                                                 copyToClipboard(code, filename)
//                                               }
//                                               className="p-1.5 hover:bg-slate-700 rounded transition-colors"
//                                               title="Copy code"
//                                             >
//                                               {copiedFile === filename ? (
//                                                 <Check className="w-4 h-4 text-green-400" />
//                                               ) : (
//                                                 <Copy className="w-4 h-4 text-slate-400" />
//                                               )}
//                                             </button>
//                                           </div>
//                                         </div>
//                                         {!isCollapsed && (
//                                           <pre className="p-4 text-xs sm:text-sm overflow-x-auto max-h-96 text-slate-300 custom-scrollbar">
//                                             <code>{code}</code>
//                                           </pre>
//                                         )}
//                                       </div>
//                                     );
//                                   })}
//                                 </div>
//                               </div>
//                             )}

//                             {/* Components Folder */}
//                             {organized.components.length > 0 && (
//                               <div>
//                                 <div className="flex items-center gap-2 mb-2 text-slate-400 text-sm">
//                                   <FolderOpen className="w-4 h-4" />
//                                   <span className="font-semibold">
//                                     Components
//                                   </span>
//                                 </div>
//                                 <div className="space-y-2 ml-2">
//                                   {organized.components.map((filename) => {
//                                     const displayName = filename.replace(
//                                       "components/",
//                                       ""
//                                     );
//                                     const Icon = getFileIcon(filename);
//                                     const isCollapsed =
//                                       collapsedFiles.has(filename);
//                                     const code = files[filename];
//                                     return (
//                                       <div
//                                         key={filename}
//                                         className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 hover:border-slate-600 transition-all"
//                                       >
//                                         <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center justify-between">
//                                           <div className="flex items-center gap-2 flex-1 min-w-0">
//                                             <Icon className="w-4 h-4 text-blue-400 flex-shrink-0" />
//                                             <span className="truncate">
//                                               {displayName}
//                                             </span>
//                                           </div>
//                                           <div className="flex items-center gap-2 ml-2">
//                                             <span className="text-xs text-slate-500 whitespace-nowrap">
//                                               {code.split("\n").length} lines
//                                             </span>
//                                             <button
//                                               onClick={() =>
//                                                 toggleFileCollapse(filename)
//                                               }
//                                               className="p-1.5 hover:bg-slate-700 rounded transition-colors"
//                                               title={
//                                                 isCollapsed
//                                                   ? "Show code"
//                                                   : "Hide code"
//                                               }
//                                             >
//                                               {isCollapsed ? (
//                                                 <Eye className="w-4 h-4 text-slate-400" />
//                                               ) : (
//                                                 <EyeOff className="w-4 h-4 text-slate-400" />
//                                               )}
//                                             </button>
//                                             <button
//                                               onClick={() =>
//                                                 copyToClipboard(code, filename)
//                                               }
//                                               className="p-1.5 hover:bg-slate-700 rounded transition-colors"
//                                               title="Copy code"
//                                             >
//                                               {copiedFile === filename ? (
//                                                 <Check className="w-4 h-4 text-green-400" />
//                                               ) : (
//                                                 <Copy className="w-4 h-4 text-slate-400" />
//                                               )}
//                                             </button>
//                                           </div>
//                                         </div>
//                                         {!isCollapsed && (
//                                           <pre className="p-4 text-xs sm:text-sm overflow-x-auto max-h-96 text-slate-300 custom-scrollbar">
//                                             <code>{code}</code>
//                                           </pre>
//                                         )}
//                                       </div>
//                                     );
//                                   })}
//                                 </div>
//                               </div>
//                             )}
//                           </>
//                         );
//                       })()}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* Setup Instructions */}
//             {setupInstructions && (
//               <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 rounded-xl p-4 sm:p-6 border border-green-700/50 backdrop-blur">
//                 <h3 className="text-lg sm:text-xl font-semibold mb-3 flex items-center gap-2 text-green-300">
//                   <Terminal className="w-5 h-5" />
//                   Setup Instructions
//                 </h3>
//                 <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4 relative">
//                   <pre className="text-green-100 font-mono text-xs sm:text-sm whitespace-pre-wrap">
//                     {setupInstructions}
//                   </pre>
//                   <button
//                     onClick={() => copyToClipboard(setupInstructions, "setup")}
//                     className="absolute top-2 right-2 p-2 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
//                     title="Copy setup instructions"
//                   >
//                     {copiedFile === "setup" ? (
//                       <Check className="w-4 h-4 text-green-400" />
//                     ) : (
//                       <Copy className="w-4 h-4 text-slate-400" />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Loading indicator when generating but no content yet */}
//         {isGenerating && !intro && updates.length === 0 && (
//           <div className="flex flex-col items-center justify-center py-12 space-y-4">
//             <div className="relative">
//               <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
//               <Sparkles className="w-6 h-6 text-pink-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
//             </div>
//             <p className="text-slate-400 text-sm animate-pulse">
//               Connecting to AI and initializing generation...
//             </p>
//           </div>
//         )}
//       </div>

//       {/* Custom Scrollbar Styles */}
//       <style>{`
//         .custom-scrollbar::-webkit-scrollbar {
//           width: 8px;
//           height: 8px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-track {
//           background: rgb(15 23 42);
//           border-radius: 4px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb {
//           background: rgb(71 85 105);
//           border-radius: 4px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb:hover {
//           background: rgb(100 116 139);
//         }
//         @keyframes fadeIn {
//           from {
//             opacity: 0;
//             transform: translateY(-10px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//         .animate-fadeIn {
//           animation: fadeIn 0.5s ease-out;
//         }
//       `}</style>
//     </div>
//   );
// }

import React, { useState, useRef, useEffect } from "react";
import {
  Loader2,
  Sparkles,
  FileCode,
  CheckCircle,
  Terminal,
  AlertCircle,
  Copy,
  Check,
  Clock,
  FolderOpen,
  Code2,
  Zap,
  Download,
  Eye,
  EyeOff,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function StreamingCodeGenerator() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [intro, setIntro] = useState("");
  const [updates, setUpdates] = useState([]);
  const [projectTitle, setProjectTitle] = useState("");
  const [explanation, setExplanation] = useState("");
  const [files, setFiles] = useState({});
  const [setupInstructions, setSetupInstructions] = useState("");
  const [error, setError] = useState("");
  const [currentFile, setCurrentFile] = useState("");
  const [copiedFile, setCopiedFile] = useState("");
  const [streamingCode, setStreamingCode] = useState({});
  const [selectedFile, setSelectedFile] = useState("");
  const [collapsedFiles, setCollapsedFiles] = useState(new Set());
  // Realtime streaming buffers for metadata fields
  const [streamingIntro, setStreamingIntro] = useState("");
  const [streamingTitle, setStreamingTitle] = useState("");
  const [streamingExplanation, setStreamingExplanation] = useState("");
  const [streamingSetup, setStreamingSetup] = useState("");
  const updatesEndRef = useRef(null);
  const codeEndRef = useRef(null);

  useEffect(() => {
    updatesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [updates]);

  useEffect(() => {
    if (currentFile && streamingCode[currentFile]) {
      codeEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [streamingCode, currentFile]);

  const apiURL = import.meta.env?.VITE_BASE_URL || "http://localhost:3000";

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    // Reset state
    setIsGenerating(true);
    setIntro("");
    setUpdates([]);
    setProjectTitle("");
    setExplanation("");
    setFiles({});
    setSetupInstructions("");
    setError("");
    setCurrentFile("");
    setCopiedFile("");
    setStreamingCode({});
    setSelectedFile("");
    setCollapsedFiles(new Set());
    // Reset streaming buffers
    setStreamingIntro("");
    setStreamingTitle("");
    setStreamingExplanation("");
    setStreamingSetup("");

    try {
      const response = await fetch(`${apiURL}/api/generate-code/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              handleStreamEvent(data);
            } catch (e) {
              console.error("Parse error:", e, "Line:", line);
            }
          }
        }
      }
    } catch (err) {
      console.error("Generation error:", err);
      setError(err.message || "Failed to generate code");
    } finally {
      setIsGenerating(false);
    }
  };

  // Enhanced validation functions
  const isValidContent = (content, minLength = 5) => {
    return (
      content &&
      typeof content === "string" &&
      content.trim().length >= minLength
    );
  };

  const isValidFileName = (filename) => {
    if (!filename || typeof filename !== "string") return false;
    const trimmed = filename.trim();

    // Must have proper extension
    if (!trimmed.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) return false;

    // Must be at least 3 characters (e.g., "a.js")
    if (trimmed.length < 3) return false;

    // If it's a component path, ensure component name exists
    if (trimmed.includes("components/")) {
      const parts = trimmed.split("/");
      if (parts.length !== 2) return false; // Should be exactly "components/File.jsx"
      const componentName = parts[1];
      // Component name should be more than just extension
      if (componentName.match(/^\.jsx?$/)) return false;
    }

    // Should not end with path separator
    if (trimmed.endsWith("/")) return false;

    return true;
  };

  const handleStreamEvent = (data) => {
    console.log("Stream event:", data.type, data);

    switch (data.type) {
      case "connected":
        console.log("✓ Stream connected");
        break;

      // Realtime metadata field start events
      case "intro_start":
        console.log("✓ Intro streaming started");
        setStreamingIntro("");
        break;

      case "title_start":
        console.log("✓ Title streaming started");
        setStreamingTitle("");
        break;

      case "explanation_start":
        console.log("✓ Explanation streaming started");
        setStreamingExplanation("");
        break;

      case "setup_start":
        console.log("✓ Setup streaming started");
        setStreamingSetup("");
        break;

      // Realtime metadata field chunk events
      case "intro_chunk":
        if (data.chunk) {
          setStreamingIntro((prev) => {
            const updated = prev + data.chunk;
            // Also update the final intro for display
            setIntro(updated);
            return updated;
          });
          console.log(`✓ Intro chunk received: ${data.chunk.length} chars`);
        }
        break;

      case "title_chunk":
        if (data.chunk) {
          setStreamingTitle((prev) => {
            const updated = prev + data.chunk;
            // Also update the final title for display
            setProjectTitle(updated);
            return updated;
          });
          console.log(`✓ Title chunk received: ${data.chunk.length} chars`);
        }
        break;

      case "explanation_chunk":
        if (data.chunk) {
          setStreamingExplanation((prev) => {
            const updated = prev + data.chunk;
            // Also update the final explanation for display
            setExplanation(updated);
            return updated;
          });
          console.log(
            `✓ Explanation chunk received: ${data.chunk.length} chars`
          );
        }
        break;

      case "setup_chunk":
        if (data.chunk) {
          setStreamingSetup((prev) => {
            const updated = prev + data.chunk;
            // Also update the final setup for display
            setSetupInstructions(updated);
            return updated;
          });
          console.log(`✓ Setup chunk received: ${data.chunk.length} chars`);
        }
        break;

      case "intro":
        // Enhanced validation for intro - ensure it's complete
        if (isValidContent(data.content, 20)) {
          const cleanIntro = data.content.trim();
          // Only set if it's substantially complete (has punctuation or is long)
          if (cleanIntro.match(/[.!?:]$/) || cleanIntro.length > 50) {
            setIntro(cleanIntro);
            // Clear streaming buffer as this is the final content
            setStreamingIntro(cleanIntro);
            console.log(
              "✓ Intro received:",
              cleanIntro.substring(0, 100) + "..."
            );
          } else {
            console.log(
              "⚠ Intro incomplete, waiting for more content:",
              cleanIntro.length,
              "chars"
            );
          }
        }
        break;

      case "update":
        // Enhanced file validation for updates
        if (data.operation && data.file) {
          const cleanFile = data.file.trim();

          if (isValidFileName(cleanFile)) {
            setUpdates((prev) => {
              // Check if this exact file already exists
              const exists = prev.some((u) => u.file === cleanFile);
              if (exists) {
                console.log("⚠ Duplicate update skipped:", cleanFile);
                return prev;
              }

              console.log(`✓ Update added: ${data.operation} ${cleanFile}`);
              return [
                ...prev,
                {
                  operation: data.operation,
                  file: cleanFile,
                  status: "pending",
                  timestamp: Date.now(),
                },
              ];
            });
          } else {
            console.log("⚠ Invalid file name skipped:", cleanFile);
          }
        }
        break;

      case "title":
        // Enhanced validation for title
        if (isValidContent(data.content, 5)) {
          const cleanTitle = data.content.trim();
          setProjectTitle(cleanTitle);
          // Clear streaming buffer as this is the final content
          setStreamingTitle(cleanTitle);
          console.log("✓ Title received:", cleanTitle);
        }
        break;

      case "explanation":
        // Enhanced validation for explanation - ensure it's complete
        if (isValidContent(data.content, 20)) {
          const cleanExplanation = data.content.trim();
          // Only set if it's substantially complete
          if (
            cleanExplanation.match(/[.!?]$/) ||
            cleanExplanation.length > 50
          ) {
            setExplanation(cleanExplanation);
            // Clear streaming buffer as this is the final content
            setStreamingExplanation(cleanExplanation);
            console.log(
              "✓ Explanation received:",
              cleanExplanation.substring(0, 100) + "..."
            );
          } else {
            console.log(
              "⚠ Explanation incomplete, waiting for more content:",
              cleanExplanation.length,
              "chars"
            );
          }
        }
        break;

      case "file_start":
        if (data.file && isValidFileName(data.file.trim())) {
          const cleanFile = data.file.trim();
          setCurrentFile(cleanFile);
          setStreamingCode((prev) => ({ ...prev, [cleanFile]: "" }));
          setSelectedFile(cleanFile);

          setUpdates((prev) =>
            prev.map((u) =>
              u.file === cleanFile ? { ...u, status: "in-progress" } : u
            )
          );
          console.log(`✓ File started: ${cleanFile}`);
        } else {
          console.log("⚠ Invalid file_start:", data.file);
        }
        break;

      case "code_chunk":
        if (data.file && data.chunk) {
          const cleanFile = data.file.trim();
          setStreamingCode((prev) => ({
            ...prev,
            [cleanFile]: (prev[cleanFile] || "") + data.chunk,
          }));
          console.log(
            `✓ Code chunk received for ${cleanFile}: ${data.chunk.length} chars`
          );
        }
        break;

      case "file_complete":
        if (data.file && data.code && isValidFileName(data.file.trim())) {
          const cleanFile = data.file.trim();
          const cleanCode = data.code.trim();

          if (cleanCode.length > 0) {
            setFiles((prev) => ({ ...prev, [cleanFile]: cleanCode }));

            // Clear streaming code for this file
            setStreamingCode((prev) => {
              const updated = { ...prev };
              delete updated[cleanFile];
              return updated;
            });

            // Clear current file if it matches
            setCurrentFile((prev) => (prev === cleanFile ? "" : prev));

            setUpdates((prev) =>
              prev.map((u) =>
                u.file === cleanFile ? { ...u, status: "complete" } : u
              )
            );
            console.log(
              `✓ File completed: ${cleanFile} (${cleanCode.length} chars, ${
                cleanCode.split("\n").length
              } lines)`
            );
          } else {
            console.log("⚠ Empty file content:", cleanFile);
          }
        }
        break;

      case "setup":
        if (isValidContent(data.content, 5)) {
          const cleanSetup = data.content.trim();
          setSetupInstructions(cleanSetup);
          // Clear streaming buffer as this is the final content
          setStreamingSetup(cleanSetup);
          console.log("✓ Setup instructions received:", cleanSetup);
        }
        break;

      case "error":
        const errorMsg = data.message || "Unknown error occurred";
        setError(errorMsg);
        console.error("✗ Error:", errorMsg);
        break;

      case "done":
        console.log("✓ Generation complete");
        console.log(
          `📊 Final stats: ${Object.keys(files).length} files, ${
            updates.filter((u) => u.status === "complete").length
          } completed`
        );
        setCurrentFile("");
        setStreamingCode({});
        break;

      default:
        console.warn("Unknown event type:", data.type, data);
    }
  };

  const copyToClipboard = async (text, filename) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFile(filename);
      setTimeout(() => setCopiedFile(""), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const toggleFileCollapse = (filename) => {
    setCollapsedFiles((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(filename)) {
        newSet.delete(filename);
      } else {
        newSet.add(filename);
      }
      return newSet;
    });
  };

  const downloadAllFiles = () => {
    Object.entries(files).forEach(([filename, code]) => {
      const blob = new Blob([code], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };

  const examplePrompts = [
    "Create a modern todo app with dark mode",
    "Build a weather dashboard with API integration",
    "Make a portfolio website with animations",
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "complete":
        return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
      case "in-progress":
        return (
          <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
        );
      default:
        return <Clock className="w-4 h-4 text-slate-500 flex-shrink-0" />;
    }
  };

  const getFileIcon = (filename) => {
    if (filename.includes("component") || filename.includes("Component"))
      return Code2;
    if (filename.endsWith(".css")) return Sparkles;
    if (filename.endsWith(".js") || filename.endsWith(".jsx")) return FileCode;
    return FolderOpen;
  };

  const organizeFiles = (files) => {
    const organized = {
      root: [],
      components: [],
    };

    Object.keys(files).forEach((filename) => {
      if (filename.startsWith("components/")) {
        organized.components.push(filename);
      } else {
        organized.root.push(filename);
      }
    });

    // Sort alphabetically
    organized.root.sort();
    organized.components.sort();

    return organized;
  };

  const completedFiles = Object.keys(files).length;
  const totalFiles = updates.length;
  const progress = totalFiles > 0 ? (completedFiles / totalFiles) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400 animate-pulse" />
              <Zap className="w-4 h-4 text-yellow-400 absolute -top-1 -right-1" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              AI Code Generator
            </h1>
          </div>
          <p className="text-slate-300 text-base sm:text-lg">
            Real-time streaming code generation with live updates
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl p-4 sm:p-8 mb-6 sm:mb-8 border border-slate-700 shadow-2xl">
          <label className="block text-sm font-medium mb-3 text-slate-300 flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            What would you like to build?
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your project in detail... (e.g., Create a modern dashboard with charts, user authentication, and dark mode)"
            className="w-full h-32 bg-slate-900 border border-slate-600 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
            disabled={isGenerating}
          />

          {/* Example Prompts */}
          <div className="flex flex-wrap gap-2 mt-4 mb-4">
            <span className="text-xs text-slate-400 w-full mb-1">
              Try these examples:
            </span>
            {examplePrompts.map((example, idx) => (
              <button
                key={idx}
                onClick={() => setPrompt(example)}
                disabled={isGenerating}
                className="px-3 sm:px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs sm:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Sparkles className="w-3 h-3" />
                {example}
              </button>
            ))}
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 sm:py-4 rounded-xl transition-all disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-purple-500/50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating... {completedFiles}/{totalFiles} files
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Code
              </>
            )}
          </button>

          {/* Progress Bar */}
          {isGenerating && totalFiles > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 mb-6 sm:mb-8 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-200 font-semibold mb-1">Error</p>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError("")}
              className="text-red-400 hover:text-red-300 transition-colors"
            >
              ✕
            </button>
          </div>
        )}

        {/* Results Section */}
        {(intro ||
          updates.length > 0 ||
          projectTitle ||
          Object.keys(files).length > 0) && (
          <div className="space-y-4 sm:space-y-6">
            {/* Intro */}
            {intro && (
              <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-xl p-4 sm:p-6 border border-purple-700/50 backdrop-blur animate-fadeIn">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-purple-300 mt-1 flex-shrink-0" />
                  <p className="text-base sm:text-lg text-purple-100 leading-relaxed">
                    {intro}
                  </p>
                </div>
              </div>
            )}

            {/* Project Title & Explanation */}
            {projectTitle && (
              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h2 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 flex items-center gap-3">
                    <FolderOpen className="w-7 h-7 text-blue-400" />
                    {projectTitle}
                  </h2>
                  {Object.keys(files).length > 0 && (
                    <button
                      onClick={downloadAllFiles}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
                      title="Download all files"
                    >
                      <Download className="w-4 h-4" />
                      <span className="hidden sm:inline">Download All</span>
                    </button>
                  )}
                </div>
                {explanation && (
                  <div className="prose prose-sm dark:prose-invert max-w-none text-slate-300">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code: ({
                          node,
                          inline,
                          className,
                          children,
                          ...props
                        }) => {
                          const match = /language-(\w+)/.exec(
                            className || ""
                          );
                          const language = match ? match[1] : "";
                          const code = String(children).replace(/\n$/, "");

                          if (inline) {
                            return (
                              <code
                                className="bg-slate-700/50 px-1.5 py-0.5 rounded text-sm font-mono text-slate-200"
                                {...props}
                              >
                                {children}
                              </code>
                            );
                          }

                          return (
                            <div className="my-4 rounded-lg overflow-hidden border border-slate-600 max-w-full">
                              <div className="flex items-center justify-between px-4 py-2 bg-slate-700/50 border-b border-slate-600">
                                <span className="text-xs font-mono text-slate-400">
                                  {language || "code"}
                                </span>
                              </div>
                              <div className="overflow-x-auto">
                                <SyntaxHighlighter
                                  language={language}
                                  style={vscDarkPlus}
                                  customStyle={{
                                    margin: 0,
                                    padding: "1rem",
                                    borderRadius: 0,
                                    background: "#1e1e1e",
                                    fontSize: "0.85rem",
                                    maxWidth: "100%",
                                  }}
                                  wrapLongLines={true}
                                  wrapLines={true}
                                >
                                  {code}
                                </SyntaxHighlighter>
                              </div>
                            </div>
                          );
                        },
                        p: ({ node, ...props }) => (
                          <p
                            className="mb-2 text-slate-300 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                            {...props}
                          />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul
                            className="list-disc pl-6 mb-2 space-y-1 text-slate-300"
                            {...props}
                          />
                        ),
                        ol: ({ node, ...props }) => (
                          <ol
                            className="list-decimal pl-6 mb-2 space-y-1 text-slate-300"
                            {...props}
                          />
                        ),
                        strong: ({ node, ...props }) => (
                          <strong
                            className="font-semibold text-slate-100"
                            {...props}
                          />
                        ),
                        h1: ({ node, ...props }) => (
                          <h1
                            className="text-2xl font-bold mb-3 mt-4 text-slate-100"
                            {...props}
                          />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2
                            className="text-xl font-bold mb-2 mt-3 text-slate-100"
                            {...props}
                          />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3
                            className="text-lg font-semibold mb-2 mt-2 text-slate-100"
                            {...props}
                          />
                        ),
                      }}
                    >
                      {explanation}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            )}

            {/* Side-by-Side: Updates and Code */}
            {updates.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* File Updates Stream - Left Sidebar */}
                <div className="lg:col-span-1 bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700 h-fit lg:sticky lg:top-4">
                  <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-green-400" />
                    Building Project
                  </h3>
                  <div className="mb-4 bg-slate-900/50 rounded-lg p-3">
                    <div className="flex justify-between items-center text-sm mb-2">
                      <span className="text-slate-400">Files</span>
                      <span className="text-green-400 font-semibold">
                        {completedFiles}/{totalFiles}
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {updates.map((update, idx) => (
                      <div
                        key={`${update.file}-${idx}`}
                        className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                          update.status === "in-progress"
                            ? "bg-blue-900/30 border border-blue-700/50 shadow-lg shadow-blue-500/20"
                            : update.status === "complete"
                            ? "bg-green-900/20 border border-green-800/30"
                            : "bg-slate-900/30 border border-slate-800"
                        }`}
                      >
                        {getStatusIcon(update.status)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400 text-xs capitalize">
                              {update.operation}
                            </span>
                          </div>
                          <span className="text-white font-mono text-xs sm:text-sm truncate block">
                            {update.file}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div ref={updatesEndRef} />
                  </div>
                </div>

                {/* Live Code Display - Main Area */}
                <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur rounded-xl p-4 sm:p-6 border border-slate-700">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                    <h3 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
                      <FileCode className="w-5 h-5 text-blue-400" />
                      {currentFile ? (
                        <span className="flex items-center gap-2">
                          <span className="text-blue-400">Generating:</span>
                          <span className="font-mono text-sm truncate">
                            {currentFile}
                          </span>
                        </span>
                      ) : (
                        `Generated Files (${Object.keys(files).length})`
                      )}
                    </h3>
                    {Object.keys(files).length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Code2 className="w-4 h-4" />
                        {Object.values(files).reduce(
                          (acc, code) => acc + code.split("\n").length,
                          0
                        )}{" "}
                        lines total
                      </div>
                    )}
                  </div>

                  {/* Streaming Code - Show ALL files being generated */}
                  {Object.entries(streamingCode).length > 0 && (
                    <div className="space-y-4 mb-6">
                      {Object.entries(streamingCode).map(([filename, code]) => (
                        <div
                          key={filename}
                          className="bg-slate-900 rounded-lg overflow-hidden border-2 border-blue-500/50 shadow-lg shadow-blue-500/20 animate-pulse-subtle"
                        >
                          <div className="bg-gradient-to-r from-blue-900 to-blue-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center gap-2">
                            <Loader2 className="w-3 h-3 text-blue-400 animate-spin" />
                            <span className="truncate flex-1">{filename}</span>
                            <span className="text-xs text-blue-300 font-semibold px-2 py-0.5 bg-blue-700 rounded animate-pulse">
                              STREAMING
                            </span>
                          </div>
                          <div className="p-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                            <pre className="text-xs sm:text-sm text-slate-300 font-mono whitespace-pre-wrap">
                              <code>{code}</code>
                            </pre>
                            {filename === currentFile && (
                              <div ref={codeEndRef} />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* File Tree View */}
                  {Object.keys(files).length > 0 && (
                    <div className="space-y-3">
                      {(() => {
                        const organized = organizeFiles(files);
                        return (
                          <>
                            {/* Root Files */}
                            {organized.root.length > 0 && (
                              <div>
                                <div className="flex items-center gap-2 mb-2 text-slate-400 text-sm">
                                  <FolderOpen className="w-4 h-4" />
                                  <span className="font-semibold">
                                    Root Files ({organized.root.length})
                                  </span>
                                </div>
                                <div className="space-y-2 ml-2">
                                  {organized.root.map((filename) => {
                                    const Icon = getFileIcon(filename);
                                    const isCollapsed =
                                      collapsedFiles.has(filename);
                                    const code = files[filename];
                                    return (
                                      <div
                                        key={filename}
                                        className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 hover:border-slate-600 transition-all"
                                      >
                                        <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center justify-between">
                                          <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <Icon className="w-4 h-4 text-purple-400 flex-shrink-0" />
                                            <span className="truncate">
                                              {filename}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2 ml-2">
                                            <span className="text-xs text-slate-500 whitespace-nowrap">
                                              {code.split("\n").length} lines
                                            </span>
                                            <button
                                              onClick={() =>
                                                toggleFileCollapse(filename)
                                              }
                                              className="p-1.5 hover:bg-slate-700 rounded transition-colors"
                                              title={
                                                isCollapsed
                                                  ? "Show code"
                                                  : "Hide code"
                                              }
                                            >
                                              {isCollapsed ? (
                                                <Eye className="w-4 h-4 text-slate-400" />
                                              ) : (
                                                <EyeOff className="w-4 h-4 text-slate-400" />
                                              )}
                                            </button>
                                            <button
                                              onClick={() =>
                                                copyToClipboard(code, filename)
                                              }
                                              className="p-1.5 hover:bg-slate-700 rounded transition-colors"
                                              title="Copy code"
                                            >
                                              {copiedFile === filename ? (
                                                <Check className="w-4 h-4 text-green-400" />
                                              ) : (
                                                <Copy className="w-4 h-4 text-slate-400" />
                                              )}
                                            </button>
                                          </div>
                                        </div>
                                        {!isCollapsed && (
                                          <pre className="p-4 text-xs sm:text-sm overflow-x-auto max-h-96 text-slate-300 custom-scrollbar">
                                            <code>{code}</code>
                                          </pre>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Components Folder */}
                            {organized.components.length > 0 && (
                              <div>
                                <div className="flex items-center gap-2 mb-2 text-slate-400 text-sm">
                                  <FolderOpen className="w-4 h-4" />
                                  <span className="font-semibold">
                                    Components
                                  </span>
                                </div>
                                <div className="space-y-2 ml-2">
                                  {organized.components.map((filename) => {
                                    const displayName = filename.replace(
                                      "components/",
                                      ""
                                    );
                                    const Icon = getFileIcon(filename);
                                    const isCollapsed =
                                      collapsedFiles.has(filename);
                                    const code = files[filename];
                                    return (
                                      <div
                                        key={filename}
                                        className="bg-slate-900 rounded-lg overflow-hidden border border-slate-700 hover:border-slate-600 transition-all"
                                      >
                                        <div className="bg-slate-800 px-4 py-2 font-mono text-xs sm:text-sm text-slate-300 flex items-center justify-between">
                                          <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <Icon className="w-4 h-4 text-blue-400 flex-shrink-0" />
                                            <span className="truncate">
                                              {displayName}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2 ml-2">
                                            <span className="text-xs text-slate-500 whitespace-nowrap">
                                              {code.split("\n").length} lines
                                            </span>
                                            <button
                                              onClick={() =>
                                                toggleFileCollapse(filename)
                                              }
                                              className="p-1.5 hover:bg-slate-700 rounded transition-colors"
                                              title={
                                                isCollapsed
                                                  ? "Show code"
                                                  : "Hide code"
                                              }
                                            >
                                              {isCollapsed ? (
                                                <Eye className="w-4 h-4 text-slate-400" />
                                              ) : (
                                                <EyeOff className="w-4 h-4 text-slate-400" />
                                              )}
                                            </button>
                                            <button
                                              onClick={() =>
                                                copyToClipboard(code, filename)
                                              }
                                              className="p-1.5 hover:bg-slate-700 rounded transition-colors"
                                              title="Copy code"
                                            >
                                              {copiedFile === filename ? (
                                                <Check className="w-4 h-4 text-green-400" />
                                              ) : (
                                                <Copy className="w-4 h-4 text-slate-400" />
                                              )}
                                            </button>
                                          </div>
                                        </div>
                                        {!isCollapsed && (
                                          <pre className="p-4 text-xs sm:text-sm overflow-x-auto max-h-96 text-slate-300 custom-scrollbar">
                                            <code>{code}</code>
                                          </pre>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Setup Instructions */}
            {setupInstructions && (
              <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 rounded-xl p-4 sm:p-6 border border-green-700/50 backdrop-blur">
                <h3 className="text-lg sm:text-xl font-semibold mb-3 flex items-center gap-2 text-green-300">
                  <Terminal className="w-5 h-5" />
                  Setup Instructions
                </h3>
                <div className="bg-slate-900/50 rounded-lg p-3 sm:p-4 relative">
                  <pre className="text-green-100 font-mono text-xs sm:text-sm whitespace-pre-wrap">
                    {setupInstructions}
                  </pre>
                  <button
                    onClick={() => copyToClipboard(setupInstructions, "setup")}
                    className="absolute top-2 right-2 p-2 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
                    title="Copy setup instructions"
                  >
                    {copiedFile === "setup" ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Loading indicator when generating but no content yet */}
        {isGenerating && !intro && updates.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
              <Sparkles className="w-6 h-6 text-pink-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>
            <p className="text-slate-400 text-sm animate-pulse">
              Connecting to AI and initializing generation...
            </p>
          </div>
        )}
      </div>

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgb(15 23 42);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgb(71 85 105);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgb(100 116 139);
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        @keyframes pulse-subtle {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
