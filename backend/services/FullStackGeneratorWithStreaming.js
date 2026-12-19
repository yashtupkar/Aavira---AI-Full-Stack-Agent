// // services/generateCodeFromAI.js - AI Code Generation Service with Streaming
// const axios = require("axios");

// const FullStackGenerator = async (userPrompt, onStream) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     throw new Error("API key is missing");
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # Streaming Response System

// Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

// ## STREAMING FORMAT (Output line by line as you generate):

// 1. First, output the conversational introduction:
// INTRO: ${randomResponse} [Project Type]: [Brief explanation]

// 2. Then, as you create each file, output updates in this format:
// UPDATE: creating|App.js
// UPDATE: creating|components/Navbar.jsx
// UPDATE: creating|components/Hero.jsx

// 3. Then output metadata:
// TITLE: [Project Title]
// EXPLANATION: [Detailed description]

// 4. Finally, stream each file's code with clear markers:
// FILE_START: App.js
// [Complete code content]
// FILE_END: App.js

// FILE_START: components/Navbar.jsx
// [Complete code content]
// FILE_END: components/Navbar.jsx

// 5. End with:
// SETUP: npm install && npm run dev

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - YourComponent.jsx
//   - App.js (IMPORTANT: use .js extension, NOT .jsx)
//   - index.js (at root level)
//   - index.css (if needed)

// USER REQUIREMENTS:
// ${userPrompt || "Create a simple React application"}

// CRITICAL REQUIREMENTS:
// 1. ALWAYS use "App.js" (with .js extension) for the main App file
// 2. Use .jsx extension for component files in the components folder
// 3. DO NOT use src/ folder structure - all files at root or root/components/
// 4. Ensure code has no errors in imports, exports, syntax
// 5. Stream output progressively - output each section immediately

// CODING STANDARDS:
// - Use functional components with React hooks
// - Use modern JavaScript (ES6+)
// - Include proper imports and exports
// - Use Tailwind CSS for styling
// - Make it visually appealing and modern

// STYLING with Tailwind CSS:
// - Use beautiful, modern UI/UX design
// - Include animations and transitions
// - Responsive layouts
// - Proper spacing and contrast

// Stream your response progressively. Output each section as soon as it's ready.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-3.7-sonnet",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         stream: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         responseType: "stream",
//         timeout: 120000,
//       }
//     );

//     return new Promise((resolve, reject) => {
//       let buffer = "";
//       let parsedData = {
//         response: "",
//         updates: [],
//         projectTitle: "",
//         explanation: "",
//         files: {},
//         setupInstructions: "",
//       };

//       let currentFile = null;
//       let currentFileContent = "";
//       let accumulatedContent = "";

//       response.data.on("data", (chunk) => {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             const data = line.slice(6);

//             if (data === "[DONE]") {
//               continue;
//             }

//             try {
//               const parsed = JSON.parse(data);
//               const content = parsed.choices?.[0]?.delta?.content || "";

//               if (content) {
//                 accumulatedContent += content;

//                 // Process the content for structured parsing
//                 processStreamedContent(
//                   accumulatedContent,
//                   parsedData,
//                   onStream,
//                   currentFile,
//                   currentFileContent
//                 );

//                 // Handle file parsing
//                 if (currentFile) {
//                   currentFileContent += content;

//                   if (currentFileContent.includes(`FILE_END: ${currentFile}`)) {
//                     const endMarker = `FILE_END: ${currentFile}`;
//                     const endIndex = currentFileContent.indexOf(endMarker);
//                     const fileCode = currentFileContent
//                       .substring(0, endIndex)
//                       .trim();

//                     parsedData.files[currentFile] = { code: fileCode };

//                     if (onStream) {
//                       onStream({
//                         type: "file_complete",
//                         file: currentFile,
//                         code: fileCode,
//                       });
//                     }

//                     currentFile = null;
//                     currentFileContent = "";
//                   }
//                 } else {
//                   const fileStartMatch = content.match(/FILE_START:\s*(.+)/);
//                   if (fileStartMatch) {
//                     currentFile = fileStartMatch[1].trim();
//                     currentFileContent = "";

//                     if (onStream) {
//                       onStream({
//                         type: "file_start",
//                         file: currentFile,
//                       });
//                     }
//                   }
//                 }
//               }
//             } catch (e) {
//               // Skip invalid JSON
//             }
//           }
//         }
//       });

//       response.data.on("end", () => {
//         if (buffer) {
//           accumulatedContent += buffer;
//           processStreamedContent(
//             accumulatedContent,
//             parsedData,
//             onStream,
//             currentFile,
//             currentFileContent
//           );
//         }

//         if (onStream) {
//           onStream({
//             type: "complete",
//             data: parsedData,
//           });
//         }

//         resolve(parsedData);
//       });

//       response.data.on("error", (error) => {
//         console.error("❌ Stream Error:", error);
//         reject({
//           error: "Streaming failed",
//           details: error.message,
//         });
//       });
//     });
//   } catch (error) {
//     console.error("❌ AI Service Error:", error.message);
//     throw error;
//   }
// };

// function processStreamedContent(
//   content,
//   parsedData,
//   onStream,
//   currentFile,
//   currentFileContent
// ) {
//   const lines = content.split("\n");

//   for (const line of lines) {
//     const trimmedLine = line.trim();

//     if (trimmedLine.startsWith("INTRO:") && !parsedData.response) {
//       const intro = trimmedLine.slice(6).trim();
//       parsedData.response = intro;

//       if (onStream) {
//         onStream({ type: "intro", content: intro });
//       }
//     } else if (trimmedLine.startsWith("UPDATE:")) {
//       const updateInfo = trimmedLine.slice(7).trim();
//       const parts = updateInfo.split("|");

//       if (parts.length === 2) {
//         const update = {
//           operation: parts[0].trim(),
//           file: parts[1].trim(),
//         };

//         const alreadyExists = parsedData.updates.some(
//           (u) => u.operation === update.operation && u.file === update.file
//         );

//         if (!alreadyExists) {
//           parsedData.updates.push(update);

//           if (onStream) {
//             onStream({
//               type: "update",
//               operation: update.operation,
//               file: update.file,
//             });
//           }
//         }
//       }
//     } else if (trimmedLine.startsWith("TITLE:") && !parsedData.projectTitle) {
//       const title = trimmedLine.slice(6).trim();
//       parsedData.projectTitle = title;

//       if (onStream) {
//         onStream({ type: "title", content: title });
//       }
//     } else if (
//       trimmedLine.startsWith("EXPLANATION:") &&
//       !parsedData.explanation
//     ) {
//       const explanation = trimmedLine.slice(12).trim();
//       parsedData.explanation = explanation;

//       if (onStream) {
//         onStream({ type: "explanation", content: explanation });
//       }
//     } else if (
//       trimmedLine.startsWith("SETUP:") &&
//       !parsedData.setupInstructions
//     ) {
//       const setup = trimmedLine.slice(6).trim();
//       parsedData.setupInstructions = setup;

//       if (onStream) {
//         onStream({ type: "setup", content: setup });
//       }
//     }
//   }
// }

// module.exports = FullStackGenerator;

// services/generateCodeFromAI.js - Fixed AI Code Generation Service with Streaming
// const axios = require("axios");

// const FullStackGenerator = async (userPrompt, onStream) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error("Error: Missing OPENROUTER_API_KEY in environment variables.");
//     throw new Error("API key is missing");
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse = responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # Streaming Response System

// Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

// ## STREAMING FORMAT (Output line by line as you generate):

// 1. First, output the conversational introduction:
// INTRO: ${randomResponse} [Project Type]: [Brief explanation]

// 2. Then, as you create each file, output updates in this format:
// UPDATE: creating|App.js
// UPDATE: creating|components/Navbar.jsx
// UPDATE: creating|components/Hero.jsx

// 3. Then output metadata:
// TITLE: [Project Title]
// EXPLANATION: [Detailed description]

// 4. Finally, stream each file's code with clear markers:
// FILE_START: App.js
// [Complete code content]
// FILE_END: App.js

// FILE_START: components/Navbar.jsx
// [Complete code content]
// FILE_END: components/Navbar.jsx

// 5. End with:
// SETUP: npm install && npm run dev

// IMPORTANT: Use EXACTLY "FILE_START:" (not "START:") for every file marker.

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - YourComponent.jsx
//   - App.js (IMPORTANT: use .js extension, NOT .jsx)
//   - index.js (at root level)
//   - index.css (if needed)

// Do not generate tailwind config file, postcss config file or vite config file, package.json file. they are already present in the base project.

// USER REQUIREMENTS:
// ${userPrompt || "Create a simple React application"}

// CRITICAL REQUIREMENTS:
// 1. ALWAYS use "App.js" (with .js extension) for the main App file
// 2. Use .jsx extension for component files in the components folder
// 3. DO NOT use src/ folder structure - all files at root or root/components/
// 4. Ensure code has no errors in imports, exports, syntax
// 5. Stream output progressively - output each section immediately
// 6. Use EXACTLY "FILE_START:" not "START:" for file markers

// CODING STANDARDS:
// - Use functional components with React hooks
// - Use modern JavaScript (ES6+)
// - Include proper imports and exports
// - Use Tailwind CSS for styling
// - Make it visually appealing and modern

// STYLING with Tailwind CSS:
// - Use beautiful, modern UI/UX design
// - Include animations and transitions
// - Responsive layouts
// - Proper spacing and contrast

// Stream your response progressively. Output each section as soon as it's ready.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-3.7-sonnet",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         stream: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         responseType: "stream",
//         timeout: 120000,
//       }
//     );

//     return new Promise((resolve, reject) => {
//       let buffer = "";
//       let parsedData = {
//         response: "",
//         updates: [],
//         projectTitle: "",
//         explanation: "",
//         files: {},
//         setupInstructions: "",
//       };

//       // State tracking for file parsing
//       let currentFile = null;
//       let currentFileContent = "";
//       let fullContent = "";

//       // Track what metadata we've already sent
//       let sentIntro = false;
//       let sentTitle = false;
//       let sentExplanation = false;
//       let sentSetup = false;
//       let sentUpdates = new Set();
//       let processedFiles = new Set();

//       response.data.on("data", (chunk) => {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             const data = line.slice(6);

//             if (data === "[DONE]") {
//               continue;
//             }

//             try {
//               const parsed = JSON.parse(data);
//               const content = parsed.choices?.[0]?.delta?.content || "";

//               if (content) {
//                 fullContent += content;

//                 // Process files first (priority)
//                 processFiles(fullContent, parsedData, onStream, {
//                   currentFile,
//                   currentFileContent,
//                   processedFiles
//                 }, (newState) => {
//                   currentFile = newState.currentFile;
//                   currentFileContent = newState.currentFileContent;
//                 });

//                 // Process metadata only if not in a file
//                 if (!currentFile) {
//                   processMetadata(fullContent, parsedData, onStream, {
//                     sentIntro,
//                     sentTitle,
//                     sentExplanation,
//                     sentSetup,
//                     sentUpdates
//                   }, (flags) => {
//                     sentIntro = flags.sentIntro;
//                     sentTitle = flags.sentTitle;
//                     sentExplanation = flags.sentExplanation;
//                     sentSetup = flags.sentSetup;
//                   });
//                 }
//               }
//             } catch (e) {
//               console.error("Parse error:", e);
//             }
//           }
//         }
//       });

//       response.data.on("end", () => {
//         // Process any remaining buffer
//         if (buffer) {
//           fullContent += buffer;
//         }

//         // Handle any unclosed file
//         if (currentFile && currentFileContent) {
//           const cleanCode = cleanFileContent(currentFileContent, currentFile);
//           parsedData.files[currentFile] = cleanCode;

//           if (onStream && !processedFiles.has(currentFile)) {
//             onStream({
//               type: "file_complete",
//               file: currentFile,
//               code: cleanCode,
//             });
//           }
//         }

//         // Final metadata processing
//         processMetadata(fullContent, parsedData, onStream, {
//           sentIntro,
//           sentTitle,
//           sentExplanation,
//           sentSetup,
//           sentUpdates
//         }, () => {});

//         if (onStream) {
//           onStream({
//             type: "done",
//             data: parsedData,
//           });
//         }

//         resolve(parsedData);
//       });

//       response.data.on("error", (error) => {
//         console.error("❌ Stream Error:", error);
//         if (onStream) {
//           onStream({
//             type: "error",
//             message: error.message || "Stream failed"
//           });
//         }
//         reject({
//           error: "Streaming failed",
//           details: error.message,
//         });
//       });
//     });
//   } catch (error) {
//     console.error("❌ AI Service Error:", error.message);
//     throw error;
//   }
// };

// // Process file content
// function processFiles(content, parsedData, onStream, state, setState) {
//   const { currentFile, currentFileContent, processedFiles } = state;

//   // Check if we're in a file
//   if (currentFile) {
//     // Look for file end marker
//     const endMarker = `FILE_END: ${currentFile}`;
//     const endIndex = content.lastIndexOf(endMarker);

//     if (endIndex !== -1) {
//       // Extract content between FILE_START and FILE_END
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.lastIndexOf(fileStartMarker);

//       if (startIndex !== -1) {
//         const fileContent = content.substring(
//           startIndex + fileStartMarker.length,
//           endIndex
//         );

//         const cleanCode = cleanFileContent(fileContent, currentFile);
//         parsedData.files[currentFile] = cleanCode;
//         processedFiles.add(currentFile);

//         if (onStream) {
//           onStream({
//             type: "file_complete",
//             file: currentFile,
//             code: cleanCode,
//           });
//         }

//         // Reset state
//         setState({
//           currentFile: null,
//           currentFileContent: "",
//           processedFiles
//         });
//       }
//     } else {
//       // Still accumulating file content
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.lastIndexOf(fileStartMarker);
//       if (startIndex !== -1) {
//         const newContent = content.substring(startIndex + fileStartMarker.length);
//         setState({
//           currentFile,
//           currentFileContent: newContent,
//           processedFiles
//         });
//       }
//     }
//   } else {
//     // Look for new file start - match both FILE_START: and START: (for edge cases)
//     const fileStartRegex = /(?:FILE_)?START:\s*([^\n]+)/g;
//     let match;
//     let lastMatch = null;

//     while ((match = fileStartRegex.exec(content)) !== null) {
//       lastMatch = match;
//     }

//     if (lastMatch) {
//       const filename = lastMatch[1].trim();

//       // Only process if we haven't completed this file yet
//       if (!processedFiles.has(filename)) {
//         setState({
//           currentFile: filename,
//           currentFileContent: "",
//           processedFiles
//         });

//         if (onStream) {
//           onStream({
//             type: "file_start",
//             file: filename,
//           });
//         }
//       }
//     }
//   }
// }

// // Clean file content
// function cleanFileContent(content, filename) {
//   let cleaned = content;

//   // Remove any file markers that might be in the content
//   cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, '');
//   cleaned = cleaned.replace(/FILE_END:.*$/m, '');

//   // Trim whitespace
//   cleaned = cleaned.trim();

//   return cleaned;
// }

// // Process metadata (non-file content)
// function processMetadata(content, parsedData, onStream, flags, setFlags) {
//   const lines = content.split("\n");

//   for (const line of lines) {
//     const trimmedLine = line.trim();

//     // Process INTRO
//     if (trimmedLine.startsWith("INTRO:") && !flags.sentIntro) {
//       const intro = trimmedLine.slice(6).trim();
//       if (intro) {
//         parsedData.response = intro;
//         flags.sentIntro = true;

//         if (onStream) {
//           onStream({ type: "intro", content: intro });
//         }
//       }
//     }

//     // Process UPDATE
//     else if (trimmedLine.startsWith("UPDATE:")) {
//       const updateInfo = trimmedLine.slice(7).trim();
//       const parts = updateInfo.split("|");

//       if (parts.length === 2) {
//         const updateKey = `${parts[0].trim()}|${parts[1].trim()}`;

//         if (!flags.sentUpdates.has(updateKey)) {
//           const update = {
//             operation: parts[0].trim(),
//             file: parts[1].trim(),
//           };

//           parsedData.updates.push(update);
//           flags.sentUpdates.add(updateKey);

//           if (onStream) {
//             onStream({
//               type: "update",
//               operation: update.operation,
//               file: update.file,
//             });
//           }
//         }
//       }
//     }

//     // Process TITLE
//     else if (trimmedLine.startsWith("TITLE:") && !flags.sentTitle) {
//       const title = trimmedLine.slice(6).trim();
//       if (title) {
//         parsedData.projectTitle = title;
//         flags.sentTitle = true;

//         if (onStream) {
//           onStream({ type: "title", content: title });
//         }
//       }
//     }

//     // Process EXPLANATION
//     else if (trimmedLine.startsWith("EXPLANATION:") && !flags.sentExplanation) {
//       const explanation = trimmedLine.slice(12).trim();
//       if (explanation) {
//         parsedData.explanation = explanation;
//         flags.sentExplanation = true;

//         if (onStream) {
//           onStream({ type: "explanation", content: explanation });
//         }
//       }
//     }

//     // Process SETUP
//     else if (trimmedLine.startsWith("SETUP:") && !flags.sentSetup) {
//       const setup = trimmedLine.slice(6).trim();
//       if (setup) {
//         parsedData.setupInstructions = setup;
//         flags.sentSetup = true;

//         if (onStream) {
//           onStream({ type: "setup", content: setup });
//         }
//       }
//     }
//   }

//   setFlags(flags);
// }

// module.exports = FullStackGenerator;

// const axios = require("axios");

// const FullStackGenerator = async (userPrompt, onStream) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     throw new Error("API key is missing");
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # Streaming Response System

// Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

// ## STREAMING FORMAT (Output line by line as you generate):

// 1. First, output the conversational introduction:
// INTRO: ${randomResponse} [Project Type]: [Brief explanation]

// 2. Then, output ALL file updates at once before generating any code:
// UPDATE: creating|App.js
// UPDATE: creating|index.js
// UPDATE: creating|index.css
// UPDATE: creating|components/Navbar.jsx
// UPDATE: creating|components/Hero.jsx
// (List ALL files that will be created)

// 3. Then output metadata:
// TITLE: [Project Title]
// EXPLANATION: [Detailed description]

// 4. Finally, stream each file's code with clear markers:
// FILE_START: App.js
// [Complete code content]
// FILE_END: App.js

// FILE_START: components/Navbar.jsx
// [Complete code content]
// FILE_END: components/Navbar.jsx

// 5. End with:
// SETUP: npm install && npm run dev

// IMPORTANT RULES:
// - Output ALL UPDATE lines BEFORE any FILE_START markers
// - Each UPDATE line must have the complete filename
// - Use EXACTLY "FILE_START:" (not "START:") for every file marker
// - Do not output UPDATE lines while generating code

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - YourComponent.jsx
//   - App.js (IMPORTANT: use .js extension, NOT .jsx)
//   - index.js (at root level)
//   - index.css (if needed)

// Do not generate tailwind config file, postcss config file or vite config file, package.json file. they are already present in the base project.

// USER REQUIREMENTS:
// ${userPrompt || "Create a simple React application"}

// CRITICAL REQUIREMENTS:
// 1. ALWAYS use "App.js" (with .js extension) for the main App file
// 2. Use .jsx extension for component files in the components folder
// 3. DO NOT use src/ folder structure - all files at root or root/components/
// 4. Ensure code has no errors in imports, exports, syntax
// 5. Stream output progressively - output each section immediately
// 6. Use EXACTLY "FILE_START:" not "START:" for file markers
// 7. Complete ALL file names in UPDATE lines

// CODING STANDARDS:
// - Use functional components with React hooks
// - Use modern JavaScript (ES6+)
// - Include proper imports and exports
// - Use Tailwind CSS for styling
// - Make it visually appealing and modern

// STYLING with Tailwind CSS:
// - Use beautiful, modern UI/UX design
// - Include animations and transitions
// - Responsive layouts
// - Proper spacing and contrast

// Stream your response progressively. Output each section as soon as it's ready.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-3.7-sonnet",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         stream: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         responseType: "stream",
//         timeout: 120000,
//       }
//     );

//     return new Promise((resolve, reject) => {
//       let buffer = "";
//       let parsedData = {
//         response: "",
//         updates: [],
//         projectTitle: "",
//         explanation: "",
//         files: {},
//         setupInstructions: "",
//       };

//       // State tracking for file parsing
//       let currentFile = null;
//       let currentFileContent = "";
//       let fullContent = "";
//       let lastProcessedIndex = 0;

//       // Track what metadata we've already sent
//       let sentIntro = false;
//       let sentTitle = false;
//       let sentExplanation = false;
//       let sentSetup = false;
//       let sentUpdates = new Set();
//       let processedFiles = new Set();
//       let lastCodeChunkSent = 0;

//       response.data.on("data", (chunk) => {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             const data = line.slice(6);

//             if (data === "[DONE]") {
//               continue;
//             }

//             try {
//               const parsed = JSON.parse(data);
//               const content = parsed.choices?.[0]?.delta?.content || "";

//               if (content) {
//                 fullContent += content;

//                 // Process metadata first (before any files)
//                 if (!currentFile) {
//                   processMetadata(
//                     fullContent,
//                     parsedData,
//                     onStream,
//                     {
//                       sentIntro,
//                       sentTitle,
//                       sentExplanation,
//                       sentSetup,
//                       sentUpdates,
//                       lastProcessedIndex,
//                     },
//                     (flags) => {
//                       sentIntro = flags.sentIntro;
//                       sentTitle = flags.sentTitle;
//                       sentExplanation = flags.sentExplanation;
//                       sentSetup = flags.sentSetup;
//                       lastProcessedIndex = flags.lastProcessedIndex;
//                     }
//                   );
//                 }

//                 // Process files
//                 processFiles(
//                   fullContent,
//                   parsedData,
//                   onStream,
//                   {
//                     currentFile,
//                     currentFileContent,
//                     processedFiles,
//                     lastCodeChunkSent,
//                   },
//                   (newState) => {
//                     currentFile = newState.currentFile;
//                     currentFileContent = newState.currentFileContent;
//                     lastCodeChunkSent = newState.lastCodeChunkSent;
//                   }
//                 );
//               }
//             } catch (e) {
//               console.error("Parse error:", e);
//             }
//           }
//         }
//       });

//       response.data.on("end", () => {
//         // Process any remaining buffer
//         if (buffer) {
//           fullContent += buffer;
//         }

//         // Handle any unclosed file
//         if (currentFile && currentFileContent) {
//           const cleanCode = cleanFileContent(currentFileContent, currentFile);
//           parsedData.files[currentFile] = cleanCode;

//           if (onStream && !processedFiles.has(currentFile)) {
//             onStream({
//               type: "file_complete",
//               file: currentFile,
//               code: cleanCode,
//             });
//           }
//         }

//         // Final metadata processing
//         processMetadata(
//           fullContent,
//           parsedData,
//           onStream,
//           {
//             sentIntro,
//             sentTitle,
//             sentExplanation,
//             sentSetup,
//             sentUpdates,
//             lastProcessedIndex,
//           },
//           () => {}
//         );

//         if (onStream) {
//           onStream({
//             type: "done",
//             data: parsedData,
//           });
//         }

//         resolve(parsedData);
//       });

//       response.data.on("error", (error) => {
//         console.error("❌ Stream Error:", error);
//         if (onStream) {
//           onStream({
//             type: "error",
//             message: error.message || "Stream failed",
//           });
//         }
//         reject({
//           error: "Streaming failed",
//           details: error.message,
//         });
//       });
//     });
//   } catch (error) {
//     console.error("❌ AI Service Error:", error.message);
//     throw error;
//   }
// };

// // Process file content with code streaming
// function processFiles(content, parsedData, onStream, state, setState) {
//   const { currentFile, currentFileContent, processedFiles, lastCodeChunkSent } =
//     state;

//   // Check if we're in a file
//   if (currentFile) {
//     // Look for file end marker
//     const endMarker = `FILE_END: ${currentFile}`;
//     const endIndex = content.indexOf(endMarker);

//     if (endIndex !== -1) {
//       // Extract content between FILE_START and FILE_END
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.indexOf(fileStartMarker);

//       if (startIndex !== -1) {
//         const fileContent = content.substring(
//           startIndex + fileStartMarker.length,
//           endIndex
//         );

//         const cleanCode = cleanFileContent(fileContent, currentFile);
//         parsedData.files[currentFile] = cleanCode;
//         processedFiles.add(currentFile);

//         if (onStream) {
//           onStream({
//             type: "file_complete",
//             file: currentFile,
//             code: cleanCode,
//           });
//         }

//         // Reset state
//         setState({
//           currentFile: null,
//           currentFileContent: "",
//           processedFiles,
//           lastCodeChunkSent: 0,
//         });
//       }
//     } else {
//       // Still accumulating file content - stream it in chunks
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.indexOf(fileStartMarker);

//       if (startIndex !== -1) {
//         const newContent = content.substring(
//           startIndex + fileStartMarker.length
//         );

//         // Stream new content as chunks (every ~50 characters or on newlines)
//         if (newContent.length > lastCodeChunkSent) {
//           const newChunk = newContent.substring(lastCodeChunkSent);

//           if (onStream && newChunk.length > 0) {
//             onStream({
//               type: "code_chunk",
//               chunk: newChunk,
//               file: currentFile,
//             });
//           }

//           setState({
//             currentFile,
//             currentFileContent: newContent,
//             processedFiles,
//             lastCodeChunkSent: newContent.length,
//           });
//         }
//       }
//     }
//   } else {
//     // Look for new file start
//     const fileStartRegex = /FILE_START:\s*([^\n]+)/g;
//     let match;
//     let lastMatch = null;

//     while ((match = fileStartRegex.exec(content)) !== null) {
//       lastMatch = match;
//     }

//     if (lastMatch) {
//       const filename = lastMatch[1].trim();

//       // Only process if we haven't completed this file yet
//       if (!processedFiles.has(filename)) {
//         setState({
//           currentFile: filename,
//           currentFileContent: "",
//           processedFiles,
//           lastCodeChunkSent: 0,
//         });

//         if (onStream) {
//           onStream({
//             type: "file_start",
//             file: filename,
//           });
//         }
//       }
//     }
//   }
// }

// // Clean file content
// function cleanFileContent(content, filename) {
//   let cleaned = content;

//   // Remove any file markers that might be in the content
//   cleaned = cleaned.replace(/^FILE_START:.*?\n/m, "");
//   cleaned = cleaned.replace(/FILE_END:.*$/m, "");

//   // Remove leading/trailing whitespace but preserve code formatting
//   cleaned = cleaned.replace(/^\s*\n/, ""); // Remove leading empty lines
//   cleaned = cleaned.replace(/\n\s*$/, ""); // Remove trailing whitespace

//   return cleaned;
// }

// // Process metadata with better tracking
// function processMetadata(content, parsedData, onStream, flags, setFlags) {
//   const lines = content.split("\n");

//   for (let i = flags.lastProcessedIndex; i < lines.length; i++) {
//     const line = lines[i];
//     const trimmedLine = line.trim();

//     // Stop processing metadata if we hit a FILE_START marker
//     if (trimmedLine.startsWith("FILE_START:")) {
//       flags.lastProcessedIndex = i;
//       setFlags(flags);
//       return;
//     }

//     // Process INTRO
//     if (trimmedLine.startsWith("INTRO:") && !flags.sentIntro) {
//       const intro = trimmedLine.slice(6).trim();
//       if (intro) {
//         parsedData.response = intro;
//         flags.sentIntro = true;

//         if (onStream) {
//           onStream({ type: "intro", content: intro });
//         }
//       }
//     }

//     // Process UPDATE - with validation for complete filenames
//     else if (trimmedLine.startsWith("UPDATE:")) {
//       const updateInfo = trimmedLine.slice(7).trim();
//       const parts = updateInfo.split("|");

//       if (parts.length === 2) {
//         const operation = parts[0].trim();
//         const filename = parts[1].trim();

//         // Only process if filename looks complete (has extension or is a folder)
//         if (filename && (filename.includes(".") || filename.endsWith("/"))) {
//           const updateKey = `${operation}|${filename}`;

//           if (!flags.sentUpdates.has(updateKey)) {
//             const update = {
//               operation: operation,
//               file: filename,
//             };

//             parsedData.updates.push(update);
//             flags.sentUpdates.add(updateKey);

//             if (onStream) {
//               onStream({
//                 type: "update",
//                 operation: update.operation,
//                 file: update.file,
//               });
//             }
//           }
//         }
//       }
//     }

//     // Process TITLE
//     else if (trimmedLine.startsWith("TITLE:") && !flags.sentTitle) {
//       const title = trimmedLine.slice(6).trim();
//       if (title) {
//         parsedData.projectTitle = title;
//         flags.sentTitle = true;

//         if (onStream) {
//           onStream({ type: "title", content: title });
//         }
//       }
//     }

//     // Process EXPLANATION
//     else if (trimmedLine.startsWith("EXPLANATION:") && !flags.sentExplanation) {
//       const explanation = trimmedLine.slice(12).trim();
//       if (explanation) {
//         parsedData.explanation = explanation;
//         flags.sentExplanation = true;

//         if (onStream) {
//           onStream({ type: "explanation", content: explanation });
//         }
//       }
//     }

//     // Process SETUP
//     else if (trimmedLine.startsWith("SETUP:") && !flags.sentSetup) {
//       const setup = trimmedLine.slice(6).trim();
//       if (setup) {
//         parsedData.setupInstructions = setup;
//         flags.sentSetup = true;

//         if (onStream) {
//           onStream({ type: "setup", content: setup });
//         }
//       }
//     }

//     flags.lastProcessedIndex = i + 1;
//   }

//   setFlags(flags);
// }

// module.exports = FullStackGenerator;

// const axios = require("axios");

// const FullStackGenerator = async (userPrompt, onStream) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     throw new Error("API key is missing");
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # Streaming Response System

// Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

// ## STREAMING FORMAT (Output line by line as you generate):

// 1. First, output the conversational introduction on a SINGLE LINE:
// INTRO: ${randomResponse} [Project Type]: [Brief explanation of what you're building]

// Example: INTRO: Let's get started! We'll create your Modern Todo App: A beautiful task management application with dark mode support

// 2. Then output the project title on a SINGLE LINE:
// TITLE: [Complete Project Title]

// Example: TITLE: Modern Todo Application with Dark Mode

// 3. Then output the explanation on a SINGLE LINE:
// EXPLANATION: [Complete detailed description in one line]

// Example: EXPLANATION: This is a fully-featured todo application with add, delete, and mark complete functionality, featuring a beautiful dark mode UI and local storage persistence.

// 4. Then, as you create each file, output updates in this EXACT format (with pipe separator):
// UPDATE: creating|App.js
// UPDATE: creating|components/Header.jsx
// UPDATE: creating|components/TodoList.jsx
// UPDATE: creating|index.js
// UPDATE: creating|index.css

// CRITICAL FORMAT RULES:
// - Each UPDATE must be: "UPDATE: creating|filename"
// - Use lowercase "creating"
// - Use the pipe "|" character as separator
// - NO spaces around the pipe
// - Include proper file extensions (.js, .jsx, .css)
// - For component files, use: components/ComponentName.jsx

// 5. Finally, stream each file's code with clear markers:
// FILE_START: App.js
// import React from 'react';
// // ... complete code ...
// export default App;
// FILE_END: App.js

// FILE_START: components/Header.jsx
// import React from 'react';
// // ... complete code ...
// export default Header;
// FILE_END: components/Header.jsx

// 6. End with setup instructions on a SINGLE LINE:
// SETUP: npm install && npm run dev

// CRITICAL INSTRUCTIONS:
// - INTRO, TITLE, EXPLANATION, and SETUP must each be on a SINGLE LINE
// - Do NOT split these across multiple lines
// - Do NOT use line breaks within these fields
// - Each field should contain the complete text in one continuous line

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - YourComponent.jsx
//   - App.js (IMPORTANT: use .js extension, NOT .jsx)
//   - index.js (at root level)
//   - index.css (if needed)

// Do not generate tailwind config file, postcss config file or vite config file, package.json file. they are already present in the base project.

// USER REQUIREMENTS:
// ${userPrompt || "Create a simple React application"}

// CRITICAL REQUIREMENTS:
// 1. ALWAYS use "App.js" (with .js extension) for the main App file
// 2. Use .jsx extension for component files in the components folder
// 3. DO NOT use src/ folder structure - all files at root or root/components/
// 4. Ensure code has no errors in imports, exports, syntax
// 5. Stream output progressively - output each section immediately
// 6. Use EXACTLY "FILE_START:" not "START:" for file markers
// 7. ALWAYS output UPDATE lines in format: "UPDATE: creating|filename"
// 8. KEEP INTRO, TITLE, EXPLANATION, SETUP as single-line entries

// CODING STANDARDS:
// - Use functional components with React hooks
// - Use modern JavaScript (ES6+)
// - Include proper imports and exports
// - Use Tailwind CSS for styling
// - Make it visually appealing and modern

// STYLING with Tailwind CSS:
// - Use beautiful, modern UI/UX design
// - Include animations and transitions
// - Responsive layouts
// - Proper spacing and contrast

// Stream your response progressively. Output each section as soon as it's ready.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-3.7-sonnet",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         stream: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         responseType: "stream",
//         timeout: 120000,
//       }
//     );

//     return new Promise((resolve, reject) => {
//       let buffer = "";
//       let parsedData = {
//         response: "",
//         updates: [],
//         projectTitle: "",
//         explanation: "",
//         files: {},
//         setupInstructions: "",
//       };

//       // State tracking for file parsing
//       let currentFile = null;
//       let currentFileContent = "";
//       let fullContent = "";

//       // Track what metadata we've already sent
//       let sentIntro = false;
//       let sentTitle = false;
//       let sentExplanation = false;
//       let sentSetup = false;
//       let sentUpdates = new Set();
//       let processedFiles = new Set();

//       // Buffers for multi-line content accumulation
//       let introBuffer = "";
//       let titleBuffer = "";
//       let explanationBuffer = "";
//       let setupBuffer = "";

//       response.data.on("data", (chunk) => {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             const data = line.slice(6);

//             if (data === "[DONE]") {
//               continue;
//             }

//             try {
//               const parsed = JSON.parse(data);
//               const content = parsed.choices?.[0]?.delta?.content || "";

//               if (content) {
//                 fullContent += content;

//                 // Process files first (priority)
//                 processFiles(
//                   fullContent,
//                   parsedData,
//                   onStream,
//                   {
//                     currentFile,
//                     currentFileContent,
//                     processedFiles,
//                   },
//                   (newState) => {
//                     currentFile = newState.currentFile;
//                     currentFileContent = newState.currentFileContent;
//                   }
//                 );

//                 // Process metadata only if not in a file
//                 if (!currentFile) {
//                   processMetadata(
//                     fullContent,
//                     parsedData,
//                     onStream,
//                     {
//                       sentIntro,
//                       sentTitle,
//                       sentExplanation,
//                       sentSetup,
//                       sentUpdates,
//                       introBuffer,
//                       titleBuffer,
//                       explanationBuffer,
//                       setupBuffer,
//                     },
//                     (flags) => {
//                       sentIntro = flags.sentIntro;
//                       sentTitle = flags.sentTitle;
//                       sentExplanation = flags.sentExplanation;
//                       sentSetup = flags.sentSetup;
//                       introBuffer = flags.introBuffer;
//                       titleBuffer = flags.titleBuffer;
//                       explanationBuffer = flags.explanationBuffer;
//                       setupBuffer = flags.setupBuffer;
//                     }
//                   );
//                 }
//               }
//             } catch (e) {
//               console.error("Parse error:", e);
//             }
//           }
//         }
//       });

//       response.data.on("end", () => {
//         // Process any remaining buffer
//         if (buffer) {
//           fullContent += buffer;
//         }

//         // Handle any unclosed file
//         if (currentFile && currentFileContent) {
//           const cleanCode = cleanFileContent(currentFileContent, currentFile);
//           parsedData.files[currentFile] = cleanCode;

//           if (onStream && !processedFiles.has(currentFile)) {
//             onStream({
//               type: "file_complete",
//               file: currentFile,
//               code: cleanCode,
//             });
//           }
//         }

//         // Final metadata processing
//         processMetadata(
//           fullContent,
//           parsedData,
//           onStream,
//           {
//             sentIntro,
//             sentTitle,
//             sentExplanation,
//             sentSetup,
//             sentUpdates,
//             introBuffer,
//             titleBuffer,
//             explanationBuffer,
//             setupBuffer,
//           },
//           () => {}
//         );

//         if (onStream) {
//           onStream({
//             type: "done",
//             data: parsedData,
//           });
//         }

//         resolve(parsedData);
//       });

//       response.data.on("error", (error) => {
//         console.error("❌ Stream Error:", error);
//         if (onStream) {
//           onStream({
//             type: "error",
//             message: error.message || "Stream failed",
//           });
//         }
//         reject({
//           error: "Streaming failed",
//           details: error.message,
//         });
//       });
//     });
//   } catch (error) {
//     console.error("❌ AI Service Error:", error.message);
//     throw error;
//   }
// };

// // Process file content
// function processFiles(content, parsedData, onStream, state, setState) {
//   const { currentFile, currentFileContent, processedFiles } = state;

//   // Check if we're in a file
//   if (currentFile) {
//     // Look for file end marker
//     const endMarker = `FILE_END: ${currentFile}`;
//     const endIndex = content.lastIndexOf(endMarker);

//     if (endIndex !== -1) {
//       // Extract content between FILE_START and FILE_END
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.lastIndexOf(fileStartMarker);

//       if (startIndex !== -1) {
//         const fileContent = content.substring(
//           startIndex + fileStartMarker.length,
//           endIndex
//         );

//         const cleanCode = cleanFileContent(fileContent, currentFile);
//         parsedData.files[currentFile] = cleanCode;
//         processedFiles.add(currentFile);

//         if (onStream) {
//           onStream({
//             type: "file_complete",
//             file: currentFile,
//             code: cleanCode,
//           });
//         }

//         // Reset state
//         setState({
//           currentFile: null,
//           currentFileContent: "",
//           processedFiles,
//         });
//       }
//     } else {
//       // Still accumulating file content
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.lastIndexOf(fileStartMarker);
//       if (startIndex !== -1) {
//         const newContent = content.substring(
//           startIndex + fileStartMarker.length
//         );
//         setState({
//           currentFile,
//           currentFileContent: newContent,
//           processedFiles,
//         });
//       }
//     }
//   } else {
//     // Look for new file start
//     const fileStartRegex = /(?:FILE_)?START:\s*([^\n]+)/g;
//     let match;
//     let lastMatch = null;

//     while ((match = fileStartRegex.exec(content)) !== null) {
//       lastMatch = match;
//     }

//     if (lastMatch) {
//       const filename = lastMatch[1].trim();

//       // Only process if we haven't completed this file yet
//       if (!processedFiles.has(filename)) {
//         setState({
//           currentFile: filename,
//           currentFileContent: "",
//           processedFiles,
//         });

//         if (onStream) {
//           onStream({
//             type: "file_start",
//             file: filename,
//           });
//         }
//       }
//     }
//   }
// }

// // Clean file content
// function cleanFileContent(content, filename) {
//   let cleaned = content;

//   // Remove any file markers that might be in the content
//   cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
//   cleaned = cleaned.replace(/FILE_END:.*$/m, "");

//   // Remove code block markers if present
//   cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
//   cleaned = cleaned.replace(/\n```$/gm, "");

//   // Trim whitespace
//   cleaned = cleaned.trim();

//   return cleaned;
// }

// // Extract complete field content (handles multi-line accumulation)
// function extractFieldContent(content, fieldName, startPattern) {
//   // Find the field start
//   const fieldRegex = new RegExp(`${startPattern}\\s*(.*)`, "i");
//   const match = content.match(fieldRegex);

//   if (!match) return null;

//   const startIndex = match.index + match[0].length - match[1].length;

//   // Find the end (next field marker or double newline)
//   const remainingContent = content.substring(startIndex);
//   const endMarkers = [
//     /\n(?:INTRO|TITLE|EXPLANATION|UPDATE|FILE_START|FILE_END|SETUP):/i,
//     /\n\n/,
//   ];

//   let endIndex = remainingContent.length;
//   for (const marker of endMarkers) {
//     const markerMatch = remainingContent.match(marker);
//     if (markerMatch && markerMatch.index < endIndex) {
//       endIndex = markerMatch.index;
//     }
//   }

//   // Extract and clean the content
//   let extractedContent = remainingContent.substring(0, endIndex).trim();

//   // Remove any trailing incomplete words or periods
//   extractedContent = extractedContent.replace(/\s+\w{1,2}$/, "");

//   return extractedContent;
// }

// // Process metadata (non-file content)
// function processMetadata(content, parsedData, onStream, flags, setFlags) {
//   // Process INTRO
//   if (!flags.sentIntro) {
//     const intro = extractFieldContent(content, "intro", "INTRO:");
//     if (intro && intro.length > 10) {
//       // Ensure we have substantial content
//       parsedData.response = intro;
//       flags.sentIntro = true;
//       flags.introBuffer = "";

//       if (onStream) {
//         onStream({ type: "intro", content: intro });
//       }
//       console.log("✓ Intro extracted:", intro);
//     }
//   }

//   // Process TITLE
//   if (!flags.sentTitle) {
//     const title = extractFieldContent(content, "title", "TITLE:");
//     if (title && title.length > 3) {
//       parsedData.projectTitle = title;
//       flags.sentTitle = true;
//       flags.titleBuffer = "";

//       if (onStream) {
//         onStream({ type: "title", content: title });
//       }
//       console.log("✓ Title extracted:", title);
//     }
//   }

//   // Process EXPLANATION
//   if (!flags.sentExplanation) {
//     const explanation = extractFieldContent(
//       content,
//       "explanation",
//       "EXPLANATION:"
//     );
//     if (explanation && explanation.length > 10) {
//       parsedData.explanation = explanation;
//       flags.sentExplanation = true;
//       flags.explanationBuffer = "";

//       if (onStream) {
//         onStream({ type: "explanation", content: explanation });
//       }
//       console.log("✓ Explanation extracted:", explanation);
//     }
//   }

//   // Process SETUP
//   if (!flags.sentSetup) {
//     const setup = extractFieldContent(content, "setup", "SETUP:");
//     if (setup && setup.length > 5) {
//       parsedData.setupInstructions = setup;
//       flags.sentSetup = true;
//       flags.setupBuffer = "";

//       if (onStream) {
//         onStream({ type: "setup", content: setup });
//       }
//       console.log("✓ Setup extracted:", setup);
//     }
//   }

//   // Process UPDATE lines
//   const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
//   let match;

//   while ((match = updateRegex.exec(content)) !== null) {
//     const operation = match[1].trim().toLowerCase();
//     const file = match[2].trim();

//     // Clean up file name - remove any trailing periods or incomplete extensions
//     let cleanFileName = file.replace(/\.+$/, ""); // Remove trailing periods

//     // Ensure proper file extension
//     if (!cleanFileName.includes(".")) {
//       // If no extension, try to infer it
//       if (
//         cleanFileName.toLowerCase().includes("component") ||
//         cleanFileName.includes("/")
//       ) {
//         cleanFileName += ".jsx";
//       } else if (cleanFileName.toLowerCase() === "app") {
//         cleanFileName = "App.js";
//       } else if (cleanFileName.toLowerCase() === "index") {
//         cleanFileName = "index.js";
//       }
//     }

//     const updateKey = `${operation}|${cleanFileName}`;

//     if (!flags.sentUpdates.has(updateKey) && cleanFileName.length > 2) {
//       const update = {
//         operation: operation,
//         file: cleanFileName,
//       };

//       parsedData.updates.push(update);
//       flags.sentUpdates.add(updateKey);

//       if (onStream) {
//         onStream({
//           type: "update",
//           operation: update.operation,
//           file: update.file,
//         });
//       }
//       console.log(`✓ Update extracted: ${operation} ${cleanFileName}`);
//     }
//   }

//   setFlags(flags);
// }

// module.exports = FullStackGenerator;

// const axios = require("axios");

// const FullStackGenerator = async (userPrompt, onStream) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     throw new Error("API key is missing");
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # Streaming Response System

// Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

// ## STREAMING FORMAT (Output line by line as you generate):

// 1. First, output the conversational introduction on a SINGLE LINE:
// INTRO: ${randomResponse} [Project Type]: [Brief explanation of what you're building]

// Example: INTRO: Let's get started! We'll create your Modern Todo App: A beautiful task management application with dark mode support

// 2. Then output the project title on a SINGLE LINE:
// TITLE: [Complete Project Title]

// Example: TITLE: Modern Todo Application with Dark Mode

// 3. Then output the explanation on a SINGLE LINE:
// EXPLANATION: [Complete detailed description in one line]

// Example: EXPLANATION: This is a fully-featured todo application with add, delete, and mark complete functionality, featuring a beautiful dark mode UI and local storage persistence.

// 4. Then, as you create each file, output updates in this EXACT format (with pipe separator):
// UPDATE: creating|App.js
// UPDATE: creating|components/Header.jsx
// UPDATE: creating|components/TodoList.jsx
// UPDATE: creating|index.js
// UPDATE: creating|index.css

// CRITICAL FORMAT RULES:
// - Each UPDATE must be: "UPDATE: creating|filename"
// - Use lowercase "creating"
// - Use the pipe "|" character as separator
// - NO spaces around the pipe
// - Include proper file extensions (.js, .jsx, .css)
// - For component files, use: components/ComponentName.jsx

// 5. Finally, stream each file's code with clear markers:
// FILE_START: App.js
// import React from 'react';
// // ... complete code ...
// export default App;
// FILE_END: App.js

// FILE_START: components/Header.jsx
// import React from 'react';
// // ... complete code ...
// export default Header;
// FILE_END: components/Header.jsx

// 6. End with setup instructions on a SINGLE LINE:
// SETUP: npm install && npm run dev

// CRITICAL INSTRUCTIONS:
// - INTRO, TITLE, EXPLANATION, and SETUP must each be on a SINGLE LINE
// - Do NOT split these across multiple lines
// - Do NOT use line breaks within these fields
// - Each field should contain the complete text in one continuous line

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - YourComponent.jsx
//   - App.js (IMPORTANT: use .js extension, NOT .jsx)
//   - index.js (at root level)
//   - index.css (if needed)

// Do not generate tailwind config file, postcss config file or vite config file, package.json file. they are already present in the base project.

// USER REQUIREMENTS:
// ${userPrompt || "Create a simple React application"}

// CRITICAL REQUIREMENTS:
// 1. ALWAYS use "App.js" (with .js extension) for the main App file
// 2. Use .jsx extension for component files in the components folder
// 3. DO NOT use src/ folder structure - all files at root or root/components/
// 4. Ensure code has no errors in imports, exports, syntax
// 5. Stream output progressively - output each section immediately
// 6. Use EXACTLY "FILE_START:" not "START:" for file markers
// 7. ALWAYS output UPDATE lines in format: "UPDATE: creating|filename"
// 8. KEEP INTRO, TITLE, EXPLANATION, SETUP as single-line entries

// CODING STANDARDS:
// - Use functional components with React hooks
// - Use modern JavaScript (ES6+)
// - Include proper imports and exports
// - Use Tailwind CSS for styling
// - Make it visually appealing and modern

// STYLING with Tailwind CSS:
// - Use beautiful, modern UI/UX design
// - Include animations and transitions
// - Responsive layouts
// - Proper spacing and contrast

// Stream your response progressively. Output each section as soon as it's ready.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-3.7-sonnet",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         stream: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         responseType: "stream",

//       }
//     );

//     return new Promise((resolve, reject) => {
//       let buffer = "";
//       let parsedData = {
//         response: "",
//         updates: [],
//         projectTitle: "",
//         explanation: "",
//         files: {},
//         setupInstructions: "",
//       };

//       // State tracking for file parsing
//       let currentFile = null;
//       let currentFileContent = "";
//       let fullContent = "";

//       // Track what metadata we've already sent
//       let sentIntro = false;
//       let sentTitle = false;
//       let sentExplanation = false;
//       let sentSetup = false;
//       let sentUpdates = new Set();
//       let processedFiles = new Set();

//       response.data.on("data", (chunk) => {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             const data = line.slice(6);

//             if (data === "[DONE]") {
//               continue;
//             }

//             try {
//               const parsed = JSON.parse(data);
//               const content = parsed.choices?.[0]?.delta?.content || "";

//               if (content) {
//                 fullContent += content;

//                 // Process files first (priority)
//                 processFiles(
//                   fullContent,
//                   parsedData,
//                   onStream,
//                   {
//                     currentFile,
//                     currentFileContent,
//                     processedFiles,
//                   },
//                   (newState) => {
//                     currentFile = newState.currentFile;
//                     currentFileContent = newState.currentFileContent;
//                   }
//                 );

//                 // Process metadata only if not in a file
//                 if (!currentFile) {
//                   processMetadata(
//                     fullContent,
//                     parsedData,
//                     onStream,
//                     {
//                       sentIntro,
//                       sentTitle,
//                       sentExplanation,
//                       sentSetup,
//                       sentUpdates,
//                     },
//                     (flags) => {
//                       sentIntro = flags.sentIntro;
//                       sentTitle = flags.sentTitle;
//                       sentExplanation = flags.sentExplanation;
//                       sentSetup = flags.sentSetup;
//                     }
//                   );
//                 }
//               }
//             } catch (e) {
//               console.error("Parse error:", e);
//             }
//           }
//         }
//       });

//       response.data.on("end", () => {
//         // Process any remaining buffer
//         if (buffer) {
//           fullContent += buffer;
//         }

//         // Handle any unclosed file
//         if (currentFile && currentFileContent) {
//           const cleanCode = cleanFileContent(currentFileContent, currentFile);
//           parsedData.files[currentFile] = cleanCode;

//           if (onStream && !processedFiles.has(currentFile)) {
//             onStream({
//               type: "file_complete",
//               file: currentFile,
//               code: cleanCode,
//             });
//           }
//         }

//         // Final metadata processing
//         processMetadata(
//           fullContent,
//           parsedData,
//           onStream,
//           {
//             sentIntro,
//             sentTitle,
//             sentExplanation,
//             sentSetup,
//             sentUpdates,
//           },
//           () => {}
//         );

//         if (onStream) {
//           onStream({
//             type: "done",
//             data: parsedData,
//           });
//         }

//         resolve(parsedData);
//       });

//       response.data.on("error", (error) => {
//         console.error("❌ Stream Error:", error);
//         if (onStream) {
//           onStream({
//             type: "error",
//             message: error.message || "Stream failed",
//           });
//         }
//         reject({
//           error: "Streaming failed",
//           details: error.message,
//         });
//       });
//     });
//   } catch (error) {
//     console.error("❌ AI Service Error:", error.message);
//     throw error;
//   }
// };

// // Process file content
// function processFiles(content, parsedData, onStream, state, setState) {
//   const { currentFile, currentFileContent, processedFiles } = state;

//   // Check if we're in a file
//   if (currentFile) {
//     // Look for file end marker
//     const endMarker = `FILE_END: ${currentFile}`;
//     const endIndex = content.lastIndexOf(endMarker);

//     if (endIndex !== -1) {
//       // Extract content between FILE_START and FILE_END
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.lastIndexOf(fileStartMarker);

//       if (startIndex !== -1) {
//         const fileContent = content.substring(
//           startIndex + fileStartMarker.length,
//           endIndex
//         );

//         const cleanCode = cleanFileContent(fileContent, currentFile);
//         parsedData.files[currentFile] = cleanCode;
//         processedFiles.add(currentFile);

//         if (onStream) {
//           onStream({
//             type: "file_complete",
//             file: currentFile,
//             code: cleanCode,
//           });
//         }

//         // Reset state
//         setState({
//           currentFile: null,
//           currentFileContent: "",
//           processedFiles,
//         });
//       }
//     } else {
//       // Still accumulating file content
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.lastIndexOf(fileStartMarker);
//       if (startIndex !== -1) {
//         const newContent = content.substring(
//           startIndex + fileStartMarker.length
//         );
//         setState({
//           currentFile,
//           currentFileContent: newContent,
//           processedFiles,
//         });
//       }
//     }
//   } else {
//     // Look for new file start
//     const fileStartRegex = /(?:FILE_)?START:\s*([^\n]+)/g;
//     let match;
//     let lastMatch = null;

//     while ((match = fileStartRegex.exec(content)) !== null) {
//       lastMatch = match;
//     }

//     if (lastMatch) {
//       const filename = lastMatch[1].trim();

//       // Only process if we haven't completed this file yet
//       if (!processedFiles.has(filename)) {
//         setState({
//           currentFile: filename,
//           currentFileContent: "",
//           processedFiles,
//         });

//         if (onStream) {
//           onStream({
//             type: "file_start",
//             file: filename,
//           });
//         }
//       }
//     }
//   }
// }

// // Clean file content
// function cleanFileContent(content, filename) {
//   let cleaned = content;

//   // Remove any file markers that might be in the content
//   cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
//   cleaned = cleaned.replace(/FILE_END:.*$/m, "");

//   // Remove code block markers if present
//   cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
//   cleaned = cleaned.replace(/\n```$/gm, "");

//   // Trim whitespace
//   cleaned = cleaned.trim();

//   return cleaned;
// }

// // Enhanced field extraction with better boundary detection
// function extractFieldContent(content, fieldName, startPattern) {
//   // Create regex that captures everything after the field marker until next marker or newline
//   const fieldRegex = new RegExp(
//     `${startPattern}\\s*(.+?)(?=\\n(?:INTRO:|TITLE:|EXPLANATION:|UPDATE:|FILE_START:|SETUP:)|$)`,
//     "is"
//   );
//   const match = content.match(fieldRegex);

//   if (!match) return null;

//   let extractedContent = match[1].trim();

//   // Remove any incomplete trailing content (partial words, trailing punctuation)
//   // But preserve complete sentences
//   extractedContent = extractedContent.replace(/\s+\.\.\.$/, ""); // Remove trailing ellipsis

//   // Only return if we have substantial content (more than just a few characters)
//   if (extractedContent.length < 5) return null;

//   return extractedContent;
// }

// // Validate file name
// function isValidFileName(fileName) {
//   if (!fileName || fileName.length < 3) return false;

//   // Must have a valid extension
//   if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) return false;

//   // For component files, must have actual component name
//   if (fileName.includes("components/")) {
//     const componentName = fileName.split("/")[1];
//     // Component name should be more than just the extension
//     if (!componentName || componentName.match(/^\.jsx?$/)) return false;
//   }

//   // Should not end with incomplete path separator
//   if (fileName.endsWith("/")) return false;

//   return true;
// }

// // Process metadata (non-file content) with improved extraction
// function processMetadata(content, parsedData, onStream, flags, setFlags) {
//   // Process INTRO - extract complete line
//   if (!flags.sentIntro) {
//     const introMatch = content.match(
//       /INTRO:\s*(.+?)(?=\n(?:TITLE:|UPDATE:|FILE_START:)|$)/is
//     );
//     if (introMatch) {
//       const intro = introMatch[1].trim();
//       // Ensure we have a complete sentence (ends with punctuation or has substantial length)
//       if (intro.length > 20 && (intro.match(/[.!?:]$/) || intro.length > 50)) {
//         parsedData.response = intro;
//         flags.sentIntro = true;

//         if (onStream) {
//           onStream({ type: "intro", content: intro });
//         }
//         console.log("✓ Intro extracted:", intro);
//       }
//     }
//   }

//   // Process TITLE - extract complete line
//   if (!flags.sentTitle) {
//     const titleMatch = content.match(
//       /TITLE:\s*(.+?)(?=\n(?:EXPLANATION:|UPDATE:|FILE_START:)|$)/is
//     );
//     if (titleMatch) {
//       const title = titleMatch[1].trim();
//       if (title.length > 5) {
//         parsedData.projectTitle = title;
//         flags.sentTitle = true;

//         if (onStream) {
//           onStream({ type: "title", content: title });
//         }
//         console.log("✓ Title extracted:", title);
//       }
//     }
//   }

//   // Process EXPLANATION - extract complete line
//   if (!flags.sentExplanation) {
//     const explanationMatch = content.match(
//       /EXPLANATION:\s*(.+?)(?=\n(?:UPDATE:|FILE_START:|SETUP:)|$)/is
//     );
//     if (explanationMatch) {
//       const explanation = explanationMatch[1].trim();
//       // Ensure we have a complete explanation
//       if (
//         explanation.length > 20 &&
//         (explanation.match(/[.!?]$/) || explanation.length > 50)
//       ) {
//         parsedData.explanation = explanation;
//         flags.sentExplanation = true;

//         if (onStream) {
//           onStream({ type: "explanation", content: explanation });
//         }
//         console.log("✓ Explanation extracted:", explanation);
//       }
//     }
//   }

//   // Process SETUP - extract complete line
//   if (!flags.sentSetup) {
//     const setupMatch = content.match(/SETUP:\s*(.+?)(?=\n|$)/is);
//     if (setupMatch) {
//       const setup = setupMatch[1].trim();
//       if (setup.length > 5) {
//         parsedData.setupInstructions = setup;
//         flags.sentSetup = true;

//         if (onStream) {
//           onStream({ type: "setup", content: setup });
//         }
//         console.log("✓ Setup extracted:", setup);
//       }
//     }
//   }

//   // Process UPDATE lines with better validation
//   const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
//   let match;

//   while ((match = updateRegex.exec(content)) !== null) {
//     const operation = match[1].trim().toLowerCase();
//     const file = match[2].trim();

//     // Clean up file name
//     let cleanFileName = file.replace(/\.+$/, ""); // Remove trailing periods
//     cleanFileName = cleanFileName.replace(/\s+/g, ""); // Remove spaces

//     // Validate file name before processing
//     if (!isValidFileName(cleanFileName)) {
//       console.log(`⚠ Skipping invalid file name: "${cleanFileName}"`);
//       continue;
//     }

//     const updateKey = `${operation}|${cleanFileName}`;

//     if (!flags.sentUpdates.has(updateKey)) {
//       const update = {
//         operation: operation,
//         file: cleanFileName,
//       };

//       parsedData.updates.push(update);
//       flags.sentUpdates.add(updateKey);

//       if (onStream) {
//         onStream({
//           type: "update",
//           operation: update.operation,
//           file: update.file,
//         });
//       }
//       console.log(`✓ Update extracted: ${operation} ${cleanFileName}`);
//     }
//   }

//   setFlags(flags);
// }

// module.exports = FullStackGenerator;

// const axios = require("axios");

// const FullStackGenerator = async (userPrompt, onStream) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     throw new Error("API key is missing");
//   }

//   const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

//   const responses = [
//     "Alright! Here's how we'll create your",
//     "Great! Let's build your",
//     "Okay! Here's the plan for your",
//     "Let's enhance this feature! We'll create your",
//     "No problem! Here's how we'll approach your",
//     "Let's get started! We'll create your",
//   ];
//   const randomResponse =
//     responses[Math.floor(Math.random() * responses.length)];

//   const CODE_GEN_PROMPT = `
// # Streaming Response System

// Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

// ## STREAMING FORMAT (Output line by line as you generate):

// 1. First, output the conversational introduction on a SINGLE LINE:
// INTRO: ${randomResponse} [Project Type]: [Brief explanation of what you're building]

// Example: INTRO: Let's get started! We'll create your Modern Todo App: A beautiful task management application with dark mode support

// 2. Then output the project title on a SINGLE LINE:
// TITLE: [Complete Project Title]

// Example: TITLE: Modern Todo Application with Dark Mode

// 3. Then output the explanation on a SINGLE LINE:
// EXPLANATION: [Complete detailed description in one line]

// Example: EXPLANATION: This is a fully-featured todo application with add, delete, and mark complete functionality, featuring a beautiful dark mode UI and local storage persistence.

// 4. Then, as you create each file, output updates in this EXACT format (with pipe separator):
// UPDATE: creating|App.js
// UPDATE: creating|components/Header.jsx
// UPDATE: creating|components/TodoList.jsx
// UPDATE: creating|index.js
// UPDATE: creating|index.css

// CRITICAL FORMAT RULES:
// - Each UPDATE must be: "UPDATE: creating|filename"
// - Use lowercase "creating"
// - Use the pipe "|" character as separator
// - NO spaces around the pipe
// - Include proper file extensions (.js, .jsx, .css)
// - For component files, use: components/ComponentName.jsx
// - Make sure all the updates and the file generation in the squential manner.

// 5. Finally, stream each file's code with clear markers:
// FILE_START: App.js
// import React from 'react';
// // ... complete code ...
// export default App;
// FILE_END: App.js

// FILE_START: components/Header.jsx
// import React from 'react';
// // ... complete code ...
// export default Header;
// FILE_END: components/Header.jsx

// 6. End with setup instructions on a SINGLE LINE:
// SETUP: npm install && npm run dev

// CRITICAL INSTRUCTIONS:
// - INTRO, TITLE, EXPLANATION, and SETUP must each be on a SINGLE LINE
// - Do NOT split these across multiple lines
// - Do NOT use line breaks within these fields
// - Each field should contain the complete text in one continuous line

// IMPORTANT FILE STRUCTURE REQUIREMENTS:
// - Root folder
//   - components/
//     - YourComponent.jsx
//   - App.js (IMPORTANT: use .js extension, NOT .jsx)
//   - index.js (at root level)
//   - index.css (if needed)

// Do not generate tailwind config file, postcss config file or vite config file, package.json file. they are already present in the base project.

// USER REQUIREMENTS:
// ${userPrompt || "Create a simple React application"}

// CRITICAL REQUIREMENTS:
// 1. ALWAYS use "App.js" (with .js extension) for the main App file
// 2. Use .jsx extension for component files in the components folder
// 3. DO NOT use src/ folder structure - all files at root or root/components/
// 4. Ensure code has no errors in imports, exports, syntax
// 5. Stream output progressively - output each section immediately
// 6. Use EXACTLY "FILE_START:" not "START:" for file markers
// 7. ALWAYS output UPDATE lines in format: "UPDATE: creating|filename"
// 8. KEEP INTRO, TITLE, EXPLANATION, SETUP as single-line entries

// CODING STANDARDS:
// - Use functional components with React hooks
// - Use modern JavaScript (ES6+)
// - Include proper imports and exports
// - Use Tailwind CSS for styling
// - Make it visually appealing and modern

// STYLING with Tailwind CSS:
// - Use beautiful, modern UI/UX design
// - Include animations and transitions
// - Responsive layouts
// - Proper spacing and contrast

// Stream your response progressively. Output each section as soon as it's ready.
// `;

//   try {
//     const response = await axios.post(
//       API_URL,
//       {
//         model: "anthropic/claude-sonnet-4.5",
//         messages: [
//           {
//             role: "user",
//             content: CODE_GEN_PROMPT,
//           },
//         ],
//         stream: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${API_KEY}`,
//           "HTTP-Referer": "https://www.devplex.in",
//           "X-Title": "Devplex",
//           "Content-Type": "application/json",
//         },
//         responseType: "stream",
//       }
//     );

//     return new Promise((resolve, reject) => {
//       let buffer = "";
//       let parsedData = {
//         response: "",
//         updates: [],
//         projectTitle: "",
//         explanation: "",
//         files: {},
//         setupInstructions: "",
//       };

//       // State tracking for file parsing
//       let currentFile = null;
//       let currentFileContent = "";
//       let fullContent = "";
//       let lastStreamedLength = 0; // Track how much code we've already streamed

//       // Track what metadata we've already sent
//       let sentIntro = false;
//       let sentTitle = false;
//       let sentExplanation = false;
//       let sentSetup = false;
//       let sentUpdates = new Set();
//       let processedFiles = new Set();

//       response.data.on("data", (chunk) => {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           if (line.startsWith("data: ")) {
//             const data = line.slice(6);

//             if (data === "[DONE]") {
//               continue;
//             }

//             try {
//               const parsed = JSON.parse(data);
//               const content = parsed.choices?.[0]?.delta?.content || "";

//               if (content) {
//                 fullContent += content;

//                 // Process files first (priority) with streaming
//                 processFiles(
//                   fullContent,
//                   parsedData,
//                   onStream,
//                   {
//                     currentFile,
//                     currentFileContent,
//                     processedFiles,
//                     lastStreamedLength,
//                   },
//                   (newState) => {
//                     currentFile = newState.currentFile;
//                     currentFileContent = newState.currentFileContent;
//                     lastStreamedLength = newState.lastStreamedLength;
//                   }
//                 );

//                 // Process metadata only if not in a file
//                 if (!currentFile) {
//                   processMetadata(
//                     fullContent,
//                     parsedData,
//                     onStream,
//                     {
//                       sentIntro,
//                       sentTitle,
//                       sentExplanation,
//                       sentSetup,
//                       sentUpdates,
//                     },
//                     (flags) => {
//                       sentIntro = flags.sentIntro;
//                       sentTitle = flags.sentTitle;
//                       sentExplanation = flags.sentExplanation;
//                       sentSetup = flags.sentSetup;
//                     }
//                   );
//                 }
//               }
//             } catch (e) {
//               console.error("Parse error:", e);
//             }
//           }
//         }
//       });

//       response.data.on("end", () => {
//         // Process any remaining buffer
//         if (buffer) {
//           fullContent += buffer;
//         }

//         console.log("Stream ended. Finalizing data...: ", fullContent);

//         // Handle any unclosed file
//         if (currentFile && currentFileContent) {
//           const cleanCode = cleanFileContent(currentFileContent, currentFile);
//           parsedData.files[currentFile] = cleanCode;

//           if (onStream && !processedFiles.has(currentFile)) {
//             onStream({
//               type: "file_complete",
//               file: currentFile,
//               code: cleanCode,
//             });
//           }
//         }

//         // Final metadata processing
//         processMetadata(
//           fullContent,
//           parsedData,
//           onStream,
//           {
//             sentIntro,
//             sentTitle,
//             sentExplanation,
//             sentSetup,
//             sentUpdates,
//           },
//           () => {}
//         );

//         if (onStream) {
//           onStream({
//             type: "done",
//             data: parsedData,
//           });
//         }

//         resolve(parsedData);
//       });

//       response.data.on("error", (error) => {
//         console.error("❌ Stream Error:", error);
//         if (onStream) {
//           onStream({
//             type: "error",
//             message: error.message || "Stream failed",
//           });
//         }
//         reject({
//           error: "Streaming failed",
//           details: error.message,
//         });
//       });
//     });
//   } catch (error) {
//     console.error("❌ AI Service Error:", error.message);
//     throw error;
//   }
// };

// // Process file content with progressive streaming
// // Process file content with progressive streaming
// function processFiles(content, parsedData, onStream, state, setState) {
//   const {
//     currentFile,
//     currentFileContent,
//     processedFiles,
//     lastStreamedLength,
//   } = state;

//   // Check if we're in a file
//   if (currentFile) {
//     // Look for file end marker
//     const endMarker = `FILE_END: ${currentFile}`;
//     const endIndex = content.indexOf(endMarker);

//     if (endIndex !== -1) {
//       // Extract content between FILE_START and FILE_END
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.indexOf(fileStartMarker);

//       if (startIndex !== -1 && startIndex < endIndex) {
//         const fileContent = content.substring(
//           startIndex + fileStartMarker.length,
//           endIndex
//         );

//         const cleanCode = cleanFileContent(fileContent, currentFile);
//         parsedData.files[currentFile] = cleanCode;
//         processedFiles.add(currentFile);

//         if (onStream) {
//           onStream({
//             type: "file_complete",
//             file: currentFile,
//             code: cleanCode,
//           });
//         }

//         // Reset state
//         setState({
//           currentFile: null,
//           currentFileContent: "",
//           processedFiles,
//           lastStreamedLength: 0,
//         });

//         console.log(`✓ File completed: ${currentFile}`);
//       }
//     } else {
//       // Still accumulating file content - STREAM IT PROGRESSIVELY
//       const fileStartMarker = `FILE_START: ${currentFile}`;
//       const startIndex = content.indexOf(fileStartMarker);

//       if (startIndex !== -1) {
//         const contentAfterStart = content.substring(startIndex + fileStartMarker.length);

//         // Stream only the NEW content (delta)
//         if (contentAfterStart.length > lastStreamedLength) {
//           const newChunk = contentAfterStart.substring(lastStreamedLength);

//           if (onStream && newChunk.trim()) {
//             onStream({
//               type: "code_chunk",
//               file: currentFile,
//               chunk: newChunk,
//               totalLength: contentAfterStart.length,
//             });
//           }

//           setState({
//             currentFile,
//             currentFileContent: contentAfterStart,
//             processedFiles,
//             lastStreamedLength: contentAfterStart.length,
//           });
//         }
//       }
//     }
//   } else {
//     // Look for new file start - use more specific pattern
//     const fileStartRegex = /FILE_START:\s*([^\n\r]+)/g;
//     let match;
//     let lastValidMatch = null;

//     while ((match = fileStartRegex.exec(content)) !== null) {
//       const filename = match[1].trim();

//       // Validate filename before considering it
//       if (isValidFileName(filename)) {
//         lastValidMatch = filename;
//       }
//     }

//     if (lastValidMatch && !processedFiles.has(lastValidMatch)) {
//       setState({
//         currentFile: lastValidMatch,
//         currentFileContent: "",
//         processedFiles,
//         lastStreamedLength: 0,
//       });

//       if (onStream) {
//         onStream({
//           type: "file_start",
//           file: lastValidMatch,
//         });
//       }

//       console.log(`✓ File started: ${lastValidMatch}`);
//     }
//   }
// }

// // Clean file content
// function cleanFileContent(content, filename) {
//   let cleaned = content;

//   // Remove any file markers that might be in the content
//   cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
//   cleaned = cleaned.replace(/FILE_END:.*$/m, "");

//   // Remove code block markers if present
//   cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
//   cleaned = cleaned.replace(/\n```$/gm, "");

//   // Trim whitespace
//   cleaned = cleaned.trim();

//   return cleaned;
// }

// // Enhanced field extraction with better boundary detection
// function extractFieldContent(content, fieldName, startPattern) {
//   // Create regex that captures everything after the field marker until next marker or newline
//   const fieldRegex = new RegExp(
//     `${startPattern}\\s*(.+?)(?=\\n(?:INTRO:|TITLE:|EXPLANATION:|UPDATE:|FILE_START:|SETUP:)|$)`,
//     "is"
//   );
//   const match = content.match(fieldRegex);

//   if (!match) return null;

//   let extractedContent = match[1].trim();

//   // Remove any incomplete trailing content (partial words, trailing punctuation)
//   // But preserve complete sentences
//   extractedContent = extractedContent.replace(/\s+\.\.\.$/, ""); // Remove trailing ellipsis

//   // Only return if we have substantial content (more than just a few characters)
//   if (extractedContent.length < 5) return null;

//   return extractedContent;
// }

// // Validate file name
// function isValidFileName(fileName) {
//   if (!fileName || fileName.length < 3) return false;

//   // Must have a valid extension
//   if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) return false;

//   // For component files, must have actual component name
//   if (fileName.includes("components/")) {
//     const componentName = fileName.split("/")[1];
//     // Component name should be more than just the extension
//     if (!componentName || componentName.match(/^\.jsx?$/)) return false;
//   }

//   // Should not end with incomplete path separator
//   if (fileName.endsWith("/")) return false;

//   return true;
// }

// // Process metadata (non-file content) with improved extraction
// // Process metadata (non-file content) with improved extraction
// function processMetadata(content, parsedData, onStream, flags, setFlags) {
//   // Process INTRO - extract everything after INTRO: until next major marker
//   if (!flags.sentIntro) {
//     const introMatch = content.match(/INTRO:\s*(.+?)(?=\s*(?:TITLE:|EXPLANATION:|UPDATE:|FILE_START:|SETUP:|\n\s*(?:TITLE:|EXPLANATION:|UPDATE:|FILE_START:|SETUP:))|$)/s);
//     if (introMatch) {
//       let intro = introMatch[1].trim();
//       // Clean up the intro - remove any trailing incomplete content
//       intro = intro.replace(/[\s\.]*$/, '').replace(/\s+/g, ' ');

//       // Only set if we have substantial content and it doesn't look truncated
//       if (intro.length > 10 && !intro.endsWith('...') && !intro.match(/[a-z][A-Z]/)) {
//         parsedData.response = intro;
//         flags.sentIntro = true;

//         if (onStream) {
//           onStream({ type: "intro", content: intro });
//         }
//         console.log("✓ Intro extracted:", intro);
//       }
//     }
//   }

//   // Process TITLE - extract everything after TITLE: until next major marker
//   if (!flags.sentTitle) {
//     const titleMatch = content.match(/TITLE:\s*(.+?)(?=\s*(?:EXPLANATION:|UPDATE:|FILE_START:|SETUP:|\n\s*(?:EXPLANATION:|UPDATE:|FILE_START:|SETUP:))|$)/s);
//     if (titleMatch) {
//       let title = titleMatch[1].trim();
//       title = title.replace(/[\s\.]*$/, '').replace(/\s+/g, ' ');

//       if (title.length > 5 && !title.endsWith('...') && !title.match(/[a-z][A-Z]/)) {
//         parsedData.projectTitle = title;
//         flags.sentTitle = true;

//         if (onStream) {
//           onStream({ type: "title", content: title });
//         }
//         console.log("✓ Title extracted:", title);
//       }
//     }
//   }

//   // Process EXPLANATION - extract everything after EXPLANATION: until next major marker
//   if (!flags.sentExplanation) {
//     const explanationMatch = content.match(/EXPLANATION:\s*(.+?)(?=\s*(?:UPDATE:|FILE_START:|SETUP:|\n\s*(?:UPDATE:|FILE_START:|SETUP:))|$)/s);
//     if (explanationMatch) {
//       let explanation = explanationMatch[1].trim();
//       explanation = explanation.replace(/[\s\.]*$/, '').replace(/\s+/g, ' ');

//       if (explanation.length > 10 && !explanation.endsWith('...') && !explanation.match(/[a-z][A-Z]/)) {
//         parsedData.explanation = explanation;
//         flags.sentExplanation = true;

//         if (onStream) {
//           onStream({ type: "explanation", content: explanation });
//         }
//         console.log("✓ Explanation extracted:", explanation);
//       }
//     }
//   }

//   // Process SETUP - extract everything after SETUP: until next major marker or end
//   if (!flags.sentSetup) {
//     const setupMatch = content.match(/SETUP:\s*(.+?)(?=\s*(?:INTRO:|TITLE:|EXPLANATION:|UPDATE:|FILE_START:|\n\s*(?:INTRO:|TITLE:|EXPLANATION:|UPDATE:|FILE_START:))|$)/s);
//     if (setupMatch) {
//       let setup = setupMatch[1].trim();
//       setup = setup.replace(/[\s\.]*$/, '').replace(/\s+/g, ' ');

//       if (setup.length > 5 && !setup.endsWith('...')) {
//         parsedData.setupInstructions = setup;
//         flags.sentSetup = true;

//         if (onStream) {
//           onStream({ type: "setup", content: setup });
//         }
//         console.log("✓ Setup extracted:", setup);
//       }
//     }
//   }

//   // Process UPDATE lines with better validation
//   const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
//   let match;

//   while ((match = updateRegex.exec(content)) !== null) {
//     const operation = match[1].trim().toLowerCase();
//     const file = match[2].trim();

//     // Clean up file name - more permissive cleaning
//     let cleanFileName = file
//       .replace(/^[\s\.]+|[\s\.]+$/g, '') // Remove leading/trailing spaces and dots
//       .replace(/\s+/g, '') // Remove internal spaces
//       .replace(/\.{2,}/g, '.') // Replace multiple dots with single dot
//       .replace(/\/+/g, '/') // Replace multiple slashes with single slash
//       .replace(/([^.])\/$/, '$1'); // Remove trailing slash if not part of extension

//     // Enhanced file name validation
//     if (isValidFileName(cleanFileName)) {
//       const updateKey = `${operation}|${cleanFileName}`;

//       if (!flags.sentUpdates.has(updateKey)) {
//         const update = {
//           operation: operation,
//           file: cleanFileName,
//         };

//         parsedData.updates.push(update);
//         flags.sentUpdates.add(updateKey);

//         if (onStream) {
//           onStream({
//             type: "update",
//             operation: update.operation,
//             file: update.file,
//           });
//         }
//         console.log(`✓ Update extracted: ${operation} ${cleanFileName}`);
//       }
//     } else {
//       console.log(`⚠ Skipping invalid file name: "${cleanFileName}" (original: "${file}")`);
//     }
//   }

//   setFlags(flags);
// }

// // Enhanced file name validation
// function isValidFileName(fileName) {
//   if (!fileName || fileName.length < 3) return false;

//   // Must have a valid extension for code files
//   if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) {
//     console.log(`❌ Invalid extension: ${fileName}`);
//     return false;
//   }

//   // Check for basic structure
//   if (fileName.includes('//')) {
//     console.log(`❌ Double slash: ${fileName}`);
//     return false; // No double slashes
//   }

//   // For component files, must have actual component name
//   if (fileName.includes("components/")) {
//     const parts = fileName.split("/");
//     if (parts.length !== 2) {
//       console.log(`❌ Invalid component path: ${fileName}`);
//       return false;
//     }

//     const componentName = parts[1];
//     // Component name should be more than just the extension and should be meaningful
//     const nameWithoutExt = componentName.replace(/\.[^/.]+$/, "");
//     if (!nameWithoutExt || nameWithoutExt.length < 2) {
//       console.log(`❌ Invalid component name: ${fileName}`);
//       return false;
//     }
//   }

//   // Should not contain only dots or invalid characters
//   if (fileName.match(/^[\.\/]+$/) || fileName.match(/[<>:"|?*]/)) {
//     console.log(`❌ Invalid characters: ${fileName}`);
//     return false;
//   }

//   return true;
// }

// module.exports = FullStackGenerator;

const axios = require("axios");
const { DEFAULT_MODELS } = require("../config/models");

const FullStackGenerator = async (
  userPrompt,
  model = DEFAULT_MODELS.codeGeneration,
  onStream,
  onFinal = null
) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;

  if (!API_KEY) {
    console.error(
      "Error: Missing OPENROUTER_API_KEY in environment variables."
    );
    throw new Error("API key is missing");
  }

  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  const responses = [
    "Alright! Here's how we'll create your",
    "Great! Let's build your",
    "Okay! Here's the plan for your",
    "Let's enhance this feature! We'll create your",
    "No problem! Here's how we'll approach your",
    "Let's get started! We'll create your",
  ];
  const randomResponse =
    responses[Math.floor(Math.random() * responses.length)];

  const CODE_GEN_PROMPT = `
# Streaming Response System

Generate a programming code structure for a React project using Vite. You MUST stream your response in this exact format:

## STREAMING FORMAT (Output line by line as you generate):

1. First, output the conversational introduction with markers:
INTRO_START
${randomResponse} [Project Type]: [Brief explanation of what you're building]
INTRO_END

Example: 
INTRO_START
Let's get started! We'll create your Modern Todo App: A beautiful task management application with dark mode support
INTRO_END

2. Then output the project title with markers:
TITLE_START
[Complete Project Title]
TITLE_END

Example: 
TITLE_START
Modern Todo Application with Dark Mode
TITLE_END

3. Then output the explanation with markers:
EXPLANATION_START
[Complete detailed description]
EXPLANATION_END

Example: 
EXPLANATION_START
This is a fully-featured todo application with add, delete, and mark complete functionality, featuring a beautiful dark mode UI and local storage persistence.
EXPLANATION_END

4. Then, as you create each file, output updates in this EXACT format (with pipe separator):
UPDATE: creating|App.js
UPDATE: creating|components/Header.jsx
UPDATE: creating|components/TodoList.jsx
UPDATE: creating|index.js
UPDATE: creating|index.css

CRITICAL FORMAT RULES:
- Each UPDATE must be: "UPDATE: creating|filename"
- Use lowercase "creating" 
- Use the pipe "|" character as separator
- NO spaces around the pipe
- Include proper file extensions (.js, .jsx, .css)
- For component files, use: components/ComponentName.jsx
- Make sure all the updates and the file generation in the sequential manner. 

5. Finally, stream each file's code with clear markers:
FILE_START: App.js
import React from 'react';
// ... complete code ...
export default App;
FILE_END: App.js

FILE_START: components/Header.jsx
import React from 'react';
// ... complete code ...
export default Header;
FILE_END: components/Header.jsx

6. End with setup instructions with markers:
SETUP_START
npm install && npm run dev
SETUP_END

CRITICAL INSTRUCTIONS:
- Use the START/END markers for INTRO, TITLE, EXPLANATION, and SETUP
- Content should be between the markers
- Each marker should be on its own line

IMPORTANT FILE STRUCTURE REQUIREMENTS:
- Root folder
  - components/
    - YourComponent.jsx
  - App.js (IMPORTANT: use .js extension, NOT .jsx)
  - index.js (at root level)
  - index.css (if needed)

Do not generate tailwind config file, postcss config file or vite config file, package.json file. they are already present in the base project.

USER REQUIREMENTS:
${userPrompt || "Create a simple React application"}

CRITICAL REQUIREMENTS:
1. ALWAYS use "App.js" (with .js extension) for the main App file
2. Use .jsx extension for component files in the components folder
3. DO NOT use src/ folder structure - all files at root or root/components/
4. Ensure code has no errors in imports, exports, syntax
5. Stream output progressively - output each section immediately
6. Use EXACTLY "FILE_START:" not "START:" for file markers
7. ALWAYS output UPDATE lines in format: "UPDATE: creating|filename"
8. Use START/END markers for metadata fields

CODING STANDARDS:
- Use functional components with React hooks
- Use modern JavaScript (ES6+)
- Include proper imports and exports
- Use Tailwind CSS for styling
- Make it visually appealing and modern

STYLING with Tailwind CSS:
- Use beautiful, modern UI/UX design
- Include animations and transitions
- Responsive layouts
- Proper spacing and contrast

Stream your response progressively. Output each section as soon as it's ready.
`;

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model || DEFAULT_MODELS.codeGeneration,
        messages: [
          {
            role: "user",
            content: CODE_GEN_PROMPT,
          },
        ],
        stream: true,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex",
          "Content-Type": "application/json",
        },
        responseType: "stream",
      }
    );

    return new Promise((resolve, reject) => {
      let buffer = "";
      let parsedData = {
        response: "",
        updates: [],
        projectTitle: "",
        explanation: "",
        files: {},
        setupInstructions: "",
      };

      // State tracking for file parsing
      let currentFile = null;
      let currentFileContent = "";
      let fullContent = "";
      let lastStreamedLength = 0;

      // Track metadata fields being streamed
      let currentMetaField = null; // 'intro', 'title', 'explanation', 'setup'
      let currentMetaContent = "";
      let lastMetaStreamedLength = 0;

      // Track what metadata we've already completed
      let completedMeta = {
        intro: false,
        title: false,
        explanation: false,
        setup: false,
      };
      let sentUpdates = new Set();
      let processedFiles = new Set();

      let usageData = null; // Track usage data from API response

      response.data.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);

            if (data === "[DONE]") {
              continue;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || "";

              // Capture usage data if available (usually in final chunk)
              if (parsed.usage) {
                usageData = parsed.usage;
              }

              if (content) {
                fullContent += content;

                // Process metadata fields first (INTRO, TITLE, EXPLANATION, SETUP)
                processMetadataWithMarkers(
                  fullContent,
                  parsedData,
                  onStream,
                  {
                    currentMetaField,
                    currentMetaContent,
                    lastMetaStreamedLength,
                    completedMeta,
                    sentUpdates,
                  },
                  (newState) => {
                    currentMetaField = newState.currentMetaField;
                    currentMetaContent = newState.currentMetaContent;
                    lastMetaStreamedLength = newState.lastMetaStreamedLength;
                  }
                );

                // Process files (only when not in metadata field)
                if (!currentMetaField) {
                  processFiles(
                    fullContent,
                    parsedData,
                    onStream,
                    {
                      currentFile,
                      currentFileContent,
                      processedFiles,
                      lastStreamedLength,
                    },
                    (newState) => {
                      currentFile = newState.currentFile;
                      currentFileContent = newState.currentFileContent;
                      lastStreamedLength = newState.lastStreamedLength;
                    }
                  );
                }
              }
            } catch (e) {
              console.error("Parse error:", e);
            }
          }
        }
      });

      response.data.on("end", async () => {
        if (buffer) {
          fullContent += buffer;
        }

        console.log("Stream ended. Finalizing data...");

        // Handle any unclosed metadata field
        if (currentMetaField && currentMetaContent) {
          finalizeMetaField(
            currentMetaField,
            currentMetaContent,
            parsedData,
            onStream
          );
        }

        // Handle any unclosed file
        if (currentFile && currentFileContent) {
          const cleanCode = cleanFileContent(currentFileContent, currentFile);
          parsedData.files[currentFile] = cleanCode;

          if (onStream && !processedFiles.has(currentFile)) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: cleanCode,
            });
          }
        }

        // Add usage data to parsedData
        if (usageData) {
          parsedData.usage = usageData;
        }

        if (onStream) {
          onStream({
            type: "done",
            data: parsedData,
            usage: usageData,
          });
        }

        // Call onFinal callback if provided
        if (onFinal && typeof onFinal === "function") {
          try {
            await onFinal({
              ...parsedData,
              usage: usageData,
            });
          } catch (error) {
            console.error("Error in onFinal callback:", error);
          }
        }

        resolve({
          ...parsedData,
          usage: usageData,
        });
      });

      response.data.on("error", (error) => {
        console.error("❌ Stream Error:", error);
        if (onStream) {
          onStream({
            type: "error",
            message: error.message || "Stream failed",
          });
        }
        reject({
          error: "Streaming failed",
          details: error.message,
        });
      });
    });
  } catch (error) {
    console.error("❌ AI Service Error:", error.message);
    throw error;
  }
};

// Process metadata fields with START/END markers
function processMetadataWithMarkers(
  content,
  parsedData,
  onStream,
  state,
  setState
) {
  const {
    currentMetaField,
    currentMetaContent,
    lastMetaStreamedLength,
    completedMeta,
    sentUpdates,
  } = state;

  // Check if we're currently in a metadata field
  if (currentMetaField) {
    const endMarker = `${currentMetaField.toUpperCase()}_END`;
    const endIndex = content.indexOf(endMarker);

    if (endIndex !== -1) {
      // Extract content between START and END
      const startMarker = `${currentMetaField.toUpperCase()}_START`;
      const startIndex = content.indexOf(startMarker);

      if (startIndex !== -1 && startIndex < endIndex) {
        const fieldContent = content
          .substring(startIndex + startMarker.length, endIndex)
          .trim();

        // Store in parsedData and send complete event
        finalizeMetaField(currentMetaField, fieldContent, parsedData, onStream);
        completedMeta[currentMetaField] = true;

        // Reset state
        setState({
          currentMetaField: null,
          currentMetaContent: "",
          lastMetaStreamedLength: 0,
          completedMeta,
          sentUpdates,
        });

        console.log(`✓ ${currentMetaField.toUpperCase()} completed`);
      }
    } else {
      // Still accumulating - STREAM IT PROGRESSIVELY
      const startMarker = `${currentMetaField.toUpperCase()}_START`;
      const startIndex = content.indexOf(startMarker);

      if (startIndex !== -1) {
        const contentAfterStart = content
          .substring(startIndex + startMarker.length)
          .trim();

        // Stream only the NEW content (delta)
        if (contentAfterStart.length > lastMetaStreamedLength) {
          const newChunk = contentAfterStart.substring(lastMetaStreamedLength);

          if (onStream && newChunk.trim()) {
            onStream({
              type: `${currentMetaField}_chunk`,
              chunk: newChunk,
              totalLength: contentAfterStart.length,
            });
          }

          setState({
            currentMetaField,
            currentMetaContent: contentAfterStart,
            lastMetaStreamedLength: contentAfterStart.length,
            completedMeta,
            sentUpdates,
          });
        }
      }
    }
  } else {
    // Look for new metadata field start
    const metaFields = ["intro", "title", "explanation", "setup"];

    for (const field of metaFields) {
      if (!completedMeta[field]) {
        const startMarker = `${field.toUpperCase()}_START`;

        if (content.includes(startMarker)) {
          setState({
            currentMetaField: field,
            currentMetaContent: "",
            lastMetaStreamedLength: 0,
            completedMeta,
            sentUpdates,
          });

          if (onStream) {
            onStream({
              type: `${field}_start`,
            });
          }

          console.log(`✓ ${field.toUpperCase()} started`);
          break; // Process one field at a time
        }
      }
    }

    // Process UPDATE lines (only when not in a metadata field)
    const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
    let match;

    while ((match = updateRegex.exec(content)) !== null) {
      const operation = match[1].trim().toLowerCase();
      const file = match[2].trim();

      let cleanFileName = file
        .replace(/^[\s\.]+|[\s\.]+$/g, "")
        .replace(/\s+/g, "")
        .replace(/\.{2,}/g, ".")
        .replace(/\/+/g, "/")
        .replace(/([^.])\/$/, "$1");

      if (isValidFileName(cleanFileName)) {
        const updateKey = `${operation}|${cleanFileName}`;

        if (!sentUpdates.has(updateKey)) {
          const update = {
            operation: operation,
            file: cleanFileName,
          };

          parsedData.updates.push(update);
          sentUpdates.add(updateKey);

          if (onStream) {
            onStream({
              type: "update",
              operation: update.operation,
              file: update.file,
            });
          }
          console.log(`✓ Update extracted: ${operation} ${cleanFileName}`);
        }
      }
    }
  }
}

// Finalize metadata field
function finalizeMetaField(field, content, parsedData, onStream) {
  const cleanContent = content.trim();

  switch (field) {
    case "intro":
      parsedData.response = cleanContent;
      if (onStream) {
        onStream({ type: "intro", content: cleanContent });
      }
      break;
    case "title":
      parsedData.projectTitle = cleanContent;
      if (onStream) {
        onStream({ type: "title", content: cleanContent });
      }
      break;
    case "explanation":
      parsedData.explanation = cleanContent;
      if (onStream) {
        onStream({ type: "explanation", content: cleanContent });
      }
      break;
    case "setup":
      parsedData.setupInstructions = cleanContent;
      if (onStream) {
        onStream({ type: "setup", content: cleanContent });
      }
      break;
  }
}

// Process file content with progressive streaming
function processFiles(content, parsedData, onStream, state, setState) {
  const {
    currentFile,
    currentFileContent,
    processedFiles,
    lastStreamedLength,
  } = state;

  if (currentFile) {
    const endMarker = `FILE_END: ${currentFile}`;
    const endIndex = content.indexOf(endMarker);

    if (endIndex !== -1) {
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.indexOf(fileStartMarker);

      if (startIndex !== -1 && startIndex < endIndex) {
        const fileContent = content.substring(
          startIndex + fileStartMarker.length,
          endIndex
        );

        const cleanCode = cleanFileContent(fileContent, currentFile);
        parsedData.files[currentFile] = cleanCode;
        processedFiles.add(currentFile);

        if (onStream) {
          onStream({
            type: "file_complete",
            file: currentFile,
            code: cleanCode,
          });
        }

        setState({
          currentFile: null,
          currentFileContent: "",
          processedFiles,
          lastStreamedLength: 0,
        });

        console.log(`✓ File completed: ${currentFile}`);
      }
    } else {
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.indexOf(fileStartMarker);

      if (startIndex !== -1) {
        const contentAfterStart = content.substring(
          startIndex + fileStartMarker.length
        );

        if (contentAfterStart.length > lastStreamedLength) {
          const newChunk = contentAfterStart.substring(lastStreamedLength);

          if (onStream && newChunk.trim()) {
            onStream({
              type: "code_chunk",
              file: currentFile,
              chunk: newChunk,
              totalLength: contentAfterStart.length,
            });
          }

          setState({
            currentFile,
            currentFileContent: contentAfterStart,
            processedFiles,
            lastStreamedLength: contentAfterStart.length,
          });
        }
      }
    }
  } else {
    const fileStartRegex = /FILE_START:\s*([^\n\r]+)/g;
    let match;
    let lastValidMatch = null;

    while ((match = fileStartRegex.exec(content)) !== null) {
      const filename = match[1].trim();

      if (isValidFileName(filename)) {
        lastValidMatch = filename;
      }
    }

    if (lastValidMatch && !processedFiles.has(lastValidMatch)) {
      setState({
        currentFile: lastValidMatch,
        currentFileContent: "",
        processedFiles,
        lastStreamedLength: 0,
      });

      if (onStream) {
        onStream({
          type: "file_start",
          file: lastValidMatch,
        });
      }

      console.log(`✓ File started: ${lastValidMatch}`);
    }
  }
}

// Clean file content
function cleanFileContent(content, filename) {
  let cleaned = content;

  cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
  cleaned = cleaned.replace(/FILE_END:.*$/m, "");
  cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
  cleaned = cleaned.replace(/\n```$/gm, "");
  cleaned = cleaned.trim();

  return cleaned;
}

// Validate file name
function isValidFileName(fileName) {
  if (!fileName || fileName.length < 3) return false;

  if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) {
    return false;
  }

  if (fileName.includes("//")) {
    return false;
  }

  if (fileName.includes("components/")) {
    const parts = fileName.split("/");
    if (parts.length !== 2) {
      return false;
    }

    const componentName = parts[1];
    const nameWithoutExt = componentName.replace(/\.[^/.]+$/, "");
    if (!nameWithoutExt || nameWithoutExt.length < 2) {
      return false;
    }
  }

  if (fileName.match(/^[\.\/]+$/) || fileName.match(/[<>:"|?*]/)) {
    return false;
  }

  return true;
}

module.exports = FullStackGenerator;
