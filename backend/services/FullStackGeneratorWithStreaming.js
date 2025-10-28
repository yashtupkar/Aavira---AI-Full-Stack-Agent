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

const axios = require("axios");

const FullStackGenerator = async (userPrompt, onStream) => {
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

1. First, output the conversational introduction on a SINGLE LINE:
INTRO: ${randomResponse} [Project Type]: [Brief explanation of what you're building]

Example: INTRO: Let's get started! We'll create your Modern Todo App: A beautiful task management application with dark mode support

2. Then output the project title on a SINGLE LINE:
TITLE: [Complete Project Title]

Example: TITLE: Modern Todo Application with Dark Mode

3. Then output the explanation on a SINGLE LINE:
EXPLANATION: [Complete detailed description in one line]

Example: EXPLANATION: This is a fully-featured todo application with add, delete, and mark complete functionality, featuring a beautiful dark mode UI and local storage persistence.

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

6. End with setup instructions on a SINGLE LINE:
SETUP: npm install && npm run dev

CRITICAL INSTRUCTIONS:
- INTRO, TITLE, EXPLANATION, and SETUP must each be on a SINGLE LINE
- Do NOT split these across multiple lines
- Do NOT use line breaks within these fields
- Each field should contain the complete text in one continuous line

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
8. KEEP INTRO, TITLE, EXPLANATION, SETUP as single-line entries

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
        model: "anthropic/claude-3.7-sonnet",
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
        timeout: 120000,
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

      // Track what metadata we've already sent
      let sentIntro = false;
      let sentTitle = false;
      let sentExplanation = false;
      let sentSetup = false;
      let sentUpdates = new Set();
      let processedFiles = new Set();

      // Buffers for multi-line content accumulation
      let introBuffer = "";
      let titleBuffer = "";
      let explanationBuffer = "";
      let setupBuffer = "";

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

              if (content) {
                fullContent += content;

                // Process files first (priority)
                processFiles(
                  fullContent,
                  parsedData,
                  onStream,
                  {
                    currentFile,
                    currentFileContent,
                    processedFiles,
                  },
                  (newState) => {
                    currentFile = newState.currentFile;
                    currentFileContent = newState.currentFileContent;
                  }
                );

                // Process metadata only if not in a file
                if (!currentFile) {
                  processMetadata(
                    fullContent,
                    parsedData,
                    onStream,
                    {
                      sentIntro,
                      sentTitle,
                      sentExplanation,
                      sentSetup,
                      sentUpdates,
                      introBuffer,
                      titleBuffer,
                      explanationBuffer,
                      setupBuffer,
                    },
                    (flags) => {
                      sentIntro = flags.sentIntro;
                      sentTitle = flags.sentTitle;
                      sentExplanation = flags.sentExplanation;
                      sentSetup = flags.sentSetup;
                      introBuffer = flags.introBuffer;
                      titleBuffer = flags.titleBuffer;
                      explanationBuffer = flags.explanationBuffer;
                      setupBuffer = flags.setupBuffer;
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

      response.data.on("end", () => {
        // Process any remaining buffer
        if (buffer) {
          fullContent += buffer;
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

        // Final metadata processing
        processMetadata(
          fullContent,
          parsedData,
          onStream,
          {
            sentIntro,
            sentTitle,
            sentExplanation,
            sentSetup,
            sentUpdates,
            introBuffer,
            titleBuffer,
            explanationBuffer,
            setupBuffer,
          },
          () => {}
        );

        if (onStream) {
          onStream({
            type: "done",
            data: parsedData,
          });
        }

        resolve(parsedData);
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

// Process file content
function processFiles(content, parsedData, onStream, state, setState) {
  const { currentFile, currentFileContent, processedFiles } = state;

  // Check if we're in a file
  if (currentFile) {
    // Look for file end marker
    const endMarker = `FILE_END: ${currentFile}`;
    const endIndex = content.lastIndexOf(endMarker);

    if (endIndex !== -1) {
      // Extract content between FILE_START and FILE_END
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.lastIndexOf(fileStartMarker);

      if (startIndex !== -1) {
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

        // Reset state
        setState({
          currentFile: null,
          currentFileContent: "",
          processedFiles,
        });
      }
    } else {
      // Still accumulating file content
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.lastIndexOf(fileStartMarker);
      if (startIndex !== -1) {
        const newContent = content.substring(
          startIndex + fileStartMarker.length
        );
        setState({
          currentFile,
          currentFileContent: newContent,
          processedFiles,
        });
      }
    }
  } else {
    // Look for new file start
    const fileStartRegex = /(?:FILE_)?START:\s*([^\n]+)/g;
    let match;
    let lastMatch = null;

    while ((match = fileStartRegex.exec(content)) !== null) {
      lastMatch = match;
    }

    if (lastMatch) {
      const filename = lastMatch[1].trim();

      // Only process if we haven't completed this file yet
      if (!processedFiles.has(filename)) {
        setState({
          currentFile: filename,
          currentFileContent: "",
          processedFiles,
        });

        if (onStream) {
          onStream({
            type: "file_start",
            file: filename,
          });
        }
      }
    }
  }
}

// Clean file content
function cleanFileContent(content, filename) {
  let cleaned = content;

  // Remove any file markers that might be in the content
  cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
  cleaned = cleaned.replace(/FILE_END:.*$/m, "");

  // Remove code block markers if present
  cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
  cleaned = cleaned.replace(/\n```$/gm, "");

  // Trim whitespace
  cleaned = cleaned.trim();

  return cleaned;
}

// Extract complete field content (handles multi-line accumulation)
function extractFieldContent(content, fieldName, startPattern) {
  // Find the field start
  const fieldRegex = new RegExp(`${startPattern}\\s*(.*)`, "i");
  const match = content.match(fieldRegex);

  if (!match) return null;

  const startIndex = match.index + match[0].length - match[1].length;

  // Find the end (next field marker or double newline)
  const remainingContent = content.substring(startIndex);
  const endMarkers = [
    /\n(?:INTRO|TITLE|EXPLANATION|UPDATE|FILE_START|FILE_END|SETUP):/i,
    /\n\n/,
  ];

  let endIndex = remainingContent.length;
  for (const marker of endMarkers) {
    const markerMatch = remainingContent.match(marker);
    if (markerMatch && markerMatch.index < endIndex) {
      endIndex = markerMatch.index;
    }
  }

  // Extract and clean the content
  let extractedContent = remainingContent.substring(0, endIndex).trim();

  // Remove any trailing incomplete words or periods
  extractedContent = extractedContent.replace(/\s+\w{1,2}$/, "");

  return extractedContent;
}

// Process metadata (non-file content)
function processMetadata(content, parsedData, onStream, flags, setFlags) {
  // Process INTRO
  if (!flags.sentIntro) {
    const intro = extractFieldContent(content, "intro", "INTRO:");
    if (intro && intro.length > 10) {
      // Ensure we have substantial content
      parsedData.response = intro;
      flags.sentIntro = true;
      flags.introBuffer = "";

      if (onStream) {
        onStream({ type: "intro", content: intro });
      }
      console.log("✓ Intro extracted:", intro);
    }
  }

  // Process TITLE
  if (!flags.sentTitle) {
    const title = extractFieldContent(content, "title", "TITLE:");
    if (title && title.length > 3) {
      parsedData.projectTitle = title;
      flags.sentTitle = true;
      flags.titleBuffer = "";

      if (onStream) {
        onStream({ type: "title", content: title });
      }
      console.log("✓ Title extracted:", title);
    }
  }

  // Process EXPLANATION
  if (!flags.sentExplanation) {
    const explanation = extractFieldContent(
      content,
      "explanation",
      "EXPLANATION:"
    );
    if (explanation && explanation.length > 10) {
      parsedData.explanation = explanation;
      flags.sentExplanation = true;
      flags.explanationBuffer = "";

      if (onStream) {
        onStream({ type: "explanation", content: explanation });
      }
      console.log("✓ Explanation extracted:", explanation);
    }
  }

  // Process SETUP
  if (!flags.sentSetup) {
    const setup = extractFieldContent(content, "setup", "SETUP:");
    if (setup && setup.length > 5) {
      parsedData.setupInstructions = setup;
      flags.sentSetup = true;
      flags.setupBuffer = "";

      if (onStream) {
        onStream({ type: "setup", content: setup });
      }
      console.log("✓ Setup extracted:", setup);
    }
  }

  // Process UPDATE lines
  const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
  let match;

  while ((match = updateRegex.exec(content)) !== null) {
    const operation = match[1].trim().toLowerCase();
    const file = match[2].trim();

    // Clean up file name - remove any trailing periods or incomplete extensions
    let cleanFileName = file.replace(/\.+$/, ""); // Remove trailing periods

    // Ensure proper file extension
    if (!cleanFileName.includes(".")) {
      // If no extension, try to infer it
      if (
        cleanFileName.toLowerCase().includes("component") ||
        cleanFileName.includes("/")
      ) {
        cleanFileName += ".jsx";
      } else if (cleanFileName.toLowerCase() === "app") {
        cleanFileName = "App.js";
      } else if (cleanFileName.toLowerCase() === "index") {
        cleanFileName = "index.js";
      }
    }

    const updateKey = `${operation}|${cleanFileName}`;

    if (!flags.sentUpdates.has(updateKey) && cleanFileName.length > 2) {
      const update = {
        operation: operation,
        file: cleanFileName,
      };

      parsedData.updates.push(update);
      flags.sentUpdates.add(updateKey);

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

  setFlags(flags);
}

module.exports = FullStackGenerator;