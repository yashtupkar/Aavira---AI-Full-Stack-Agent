// const axios = require("axios");
// const { PassThrough } = require("stream");

// // Conversation state
// let conversationHistory = [];
// let flowState = {
//   stage: "awaitingPrompt", // awaitingPrompt | askingQuestions | generatingPrompt | completed
//   userPrompt: "",
//   answers: {},
// };

// const WorkspaceAgent = async (userInput) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;
//   if (!API_KEY) throw new Error("OPENROUTER_API_KEY missing");

//   let aiPrompt = "";

//   // ---------- 1️⃣ First user prompt ----------
//   if (flowState.stage === "awaitingPrompt") {
//     flowState.userPrompt = userInput;
//     flowState.stage = "askingQuestions";

//     aiPrompt = `
//       You are Devplex AI Assistant.
//       The user said: "${userInput}"
//       Step 1: Send a friendly welcome message summarizing the user's requirements.
//       Step 2: Ask the first follow-up question dynamically based on their request.
//       Keep it natural and conversational. Only ask one question at a time.
//     `;

//     // ---------- 2️⃣ AI dynamically asks follow-up questions ----------
//   } else if (flowState.stage === "askingQuestions") {
//     const previousAnswers = conversationHistory
//       .filter((msg) => msg.role === "user")
//       .map((msg) => msg.content)
//       .join("\n");

//     aiPrompt = `
//       You are Devplex AI Assistant.
//       The user wants a website with the following info so far:
//       ${previousAnswers}

//       Step: Ask the next most relevant follow-up question to gather more details.
//       Only ask one question at a time, based on the previous answers and the initial request.
//       When you have all the necessary details, respond with "DONE" so the final prompt can be generated.
//     `;

//     // ---------- 3️⃣ Generate final optimized prompt ----------
//   } else if (flowState.stage === "generatingPrompt") {
//     const allAnswers = { prompt: flowState.userPrompt, ...flowState.answers };
//     aiPrompt = `
//       Generate a complete optimized prompt for website generation based on:
//       ${JSON.stringify(allAnswers, null, 2)}

//       Requirements:
//       - React + Tailwind (frontend)
//       - Node.js + Express (backend)
//       - Fully responsive, SEO-friendly, production-ready code
//       - Use subdomain: ${allAnswers.domain || "default"}
//     `;

//     flowState.stage = "completed";
//   }

//   return await handleStreamingResponse(aiPrompt);
// };

// // ------------------ Streaming ------------------

// async function handleStreamingResponse(prompt) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";
//   const MODEL = "deepseek/deepseek-chat-v3.1:free";
//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//     responseType: "stream",
//     timeout: 60000,
//   };

//   const requestData = {
//     model: MODEL,
//     messages: [
//       { role: "system", content: "You are Devplex AI Assistant." },
//       ...conversationHistory,
//       { role: "user", content: prompt },
//     ],
//     stream: true,
//     max_tokens: 2000,
//     temperature: 0.7,
//   };

//   try {
//     const res = await axios.post(API_URL, requestData, axiosConfig);

//     res.data.on("data", (chunk) => {
//       const data = chunk.toString().split("\n");
//       for (const line of data) {
//         if (line.startsWith("data: ")) {
//           try {
//             const parsed = JSON.parse(line.replace("data: ", ""));
//             const delta = parsed.choices?.[0]?.delta?.content;
//             if (delta) {
//               fullResponse += delta;
//               responseStream.write(JSON.stringify({ content: delta }));
//             }
//           } catch (err) {
//             console.error("Stream parse error:", err.message);
//           }
//         }
//       }
//     });

//     res.data.on("end", () => {
//       conversationHistory.push({ role: "assistant", content: fullResponse });
//       responseStream.end();
//     });

//     return responseStream;
//   } catch (err) {
//     responseStream.destroy(err);
//     throw err;
//   }
// }

// // ------------------ Utility Functions ------------------

// ChatResponse.clearHistory = () => {
//   conversationHistory = [];
//   flowState = { stage: "awaitingPrompt", userPrompt: "", answers: {} };
//   return { success: true, message: "Conversation cleared" };
// };

// ChatResponse.getHistory = () => [...conversationHistory];
// ChatResponse.getHistoryLength = () => conversationHistory.length;
// ChatResponse.removeLastExchange = () => {
//   if (conversationHistory.length >= 2) {
//     conversationHistory = conversationHistory.slice(0, -2);
//     return { success: true, message: "Last exchange removed" };
//   }
//   return { success: false, message: "No exchange to remove" };
// };

// module.exports = WorkspaceAgent;


// const axios = require("axios");
// const { PassThrough } = require("stream");

// // Store conversation states per session
// const sessionStates = new Map();

// const WorkspaceAgent = async (userInput, sessionId) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;
//   if (!API_KEY) throw new Error("OPENROUTER_API_KEY missing");

//   // Get or create session state
//   if (!sessionStates.has(sessionId)) {
//     sessionStates.set(sessionId, {
//       conversationHistory: [],
//       flowState: {
//         stage: "awaitingPrompt",
//         userPrompt: "",
//         answers: {},
//       },
//     });
//   }

//   const state = sessionStates.get(sessionId);
//   let aiPrompt = "";

//   // ---------- 1️⃣ First user prompt ----------
//   if (state.flowState.stage === "awaitingPrompt") {
//     state.flowState.userPrompt = userInput;
//     state.flowState.stage = "askingQuestions";

//     aiPrompt = `
//       You are Devplex AI Assistant.
//       The user said: "${userInput}"
//       Step 1: Send a friendly welcome message summarizing the user's requirements.
//       Step 2: Ask the first follow-up question dynamically based on their request.
//       Keep it natural and conversational. Only ask one question at a time.
//     `;

//     // ---------- 2️⃣ AI dynamically asks follow-up questions ----------
//   } else if (state.flowState.stage === "askingQuestions") {
//     const previousAnswers = state.conversationHistory
//       .filter((msg) => msg.role === "user")
//       .map((msg) => msg.content)
//       .join("\n");

//     aiPrompt = `
//       You are Devplex AI Assistant.
//       The user wants a website with the following info so far:
//       ${previousAnswers}

//       Step: Ask the next most relevant follow-up question to gather more details.
//       Only ask one question at a time, based on the previous answers and the initial request.
//       When you have all the necessary details, respond with "DONE" so the final prompt can be generated.
//     `;

//     // ---------- 3️⃣ Generate final optimized prompt ----------
//   } else if (state.flowState.stage === "generatingPrompt") {
//     const allAnswers = {
//       prompt: state.flowState.userPrompt,
//       ...state.flowState.answers,
//     };

//     aiPrompt = `
//       Generate a complete optimized prompt for website generation based on:
//       ${JSON.stringify(allAnswers, null, 2)}

//       Requirements:
//       - React + Tailwind (frontend)
//       - Node.js + Express (backend)
//       - Fully responsive, SEO-friendly, production-ready code
//       - Use subdomain: ${allAnswers.domain || "default"}
      
//       Format the response as a clear, detailed prompt that can be used to generate the complete website code.
//     `;

//     state.flowState.stage = "completed";
//   }

//   return await handleStreamingResponse(aiPrompt, sessionId, state);
// };

// // ------------------ Streaming ------------------

// async function handleStreamingResponse(prompt, sessionId, state) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";
//   const MODEL = "deepseek/deepseek-chat-v3.1:free";
//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//     responseType: "stream",
//     timeout: 60000,
//   };

//   const requestData = {
//     model: MODEL,
//     messages: [
//       { role: "system", content: "You are Devplex AI Assistant." },
//       ...state.conversationHistory,
//       { role: "user", content: prompt },
//     ],
//     stream: true,
//     max_tokens: 2000,
//     temperature: 0.7,
//   };

//   try {
//     const res = await axios.post(API_URL, requestData, axiosConfig);

//     res.data.on("data", (chunk) => {
//       const data = chunk.toString().split("\n");
//       for (const line of data) {
//         if (line.startsWith("data: ")) {
//           try {
//             const parsed = JSON.parse(line.replace("data: ", ""));
//             const delta = parsed.choices?.[0]?.delta?.content;
//             if (delta) {
//               fullResponse += delta;
//               responseStream.write(JSON.stringify({ content: delta }));
//             }
//           } catch (err) {
//             console.error("Stream parse error:", err.message);
//           }
//         }
//       }
//     });

//     res.data.on("end", () => {
//       state.conversationHistory.push({
//         role: "assistant",
//         content: fullResponse,
//       });

//       // Check if we should move to next stage
//       if (fullResponse.includes("DONE")) {
//         state.flowState.stage = "generatingPrompt";
//       }

//       responseStream.end();
//     });

//     return responseStream;
//   } catch (err) {
//     responseStream.destroy(err);
//     throw err;
//   }
// }

// // ------------------ Utility Functions ------------------

// WorkspaceAgent.clearHistory = (sessionId) => {
//   sessionStates.delete(sessionId);
//   return { success: true, message: "Conversation cleared" };
// };

// WorkspaceAgent.getHistory = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   return state ? [...state.conversationHistory] : [];
// };

// WorkspaceAgent.getHistoryLength = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   return state ? state.conversationHistory.length : 0;
// };

// WorkspaceAgent.removeLastExchange = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   if (state && state.conversationHistory.length >= 2) {
//     state.conversationHistory = state.conversationHistory.slice(0, -2);
//     return { success: true, message: "Last exchange removed" };
//   }
//   return { success: false, message: "No exchange to remove" };
// };

// WorkspaceAgent.getFlowState = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   return state ? state.flowState : null;
// };

// WorkspaceAgent.setFlowStage = (sessionId, stage) => {
//   const state = sessionStates.get(sessionId);
//   if (state) {
//     state.flowState.stage = stage;
//     return { success: true };
//   }
//   return { success: false, message: "Session not found" };
// };

// module.exports = WorkspaceAgent;



// const axios = require("axios");
// const { PassThrough } = require("stream");

// // Store conversation states per session
// const sessionStates = new Map();

// const WorkspaceAgent = async (userInput, sessionId) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;
//   if (!API_KEY) throw new Error("OPENROUTER_API_KEY missing");

//   // Get or create session state
//   if (!sessionStates.has(sessionId)) {
//     sessionStates.set(sessionId, {
//       conversationHistory: [],
//       flowState: {
//         stage: "awaitingPrompt",
//         projectType: null, // website, app, budget-tracker, etc.
//         userPrompt: "",
//         collectedInfo: {},
//         questionsAsked: [],
//       },
//     });
//   }

//   const state = sessionStates.get(sessionId);
//   let aiPrompt = "";

//   // ---------- 1️⃣ Initial user request - Identify project type ----------
//   if (state.flowState.stage === "awaitingPrompt") {
//     state.flowState.userPrompt = userInput;
//     state.flowState.stage = "identifyingProject";

//     aiPrompt = `
//       You are Devplex AI Assistant - a flexible AI that helps users build various projects.
      
//       User request: "${userInput}"
      
//       Your task:
//       1. Identify the project type (website, web app, budget tracker, tool, etc.)
//       2. Provide a warm, friendly greeting
//       3. Summarize what you understand they want to build
//       4. Ask the FIRST most important question to start gathering requirements
      
//       Important: Only ask ONE question. Make it specific to their project type.
      
//       Format your response naturally - no need to label sections.
//     `;

//     // ---------- 2️⃣ Intelligent follow-up questions ----------
//   } else if (state.flowState.stage === "identifyingProject" || state.flowState.stage === "gatheringInfo") {
//     state.flowState.stage = "gatheringInfo";
    
//     // Build context from conversation
//     const conversationContext = state.conversationHistory
//       .map((msg, i) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
//       .join("\n\n");

//     aiPrompt = `
//       You are Devplex AI Assistant helping build: ${state.flowState.userPrompt}
      
//       Conversation so far:
//       ${conversationContext}
      
//       Latest user response: "${userInput}"
      
//       Your task:
//       1. Acknowledge their answer naturally
//       2. Determine if you have enough information to generate a complete implementation prompt
//       3. If YES: Respond with "READY_TO_GENERATE" followed by a brief confirmation message
//       4. If NO: Ask the NEXT most relevant question
      
//       Guidelines:
//       - DON'T repeat questions already asked
//       - DON'T ask unnecessary details if user already provided them
//       - Focus on essential features, tech stack, design preferences, and key functionality
//       - Be conversational and adaptive
//       - For simple projects (like budget trackers), 2-3 questions should be enough
//       - For complex projects (like full websites), ask 4-5 targeted questions
      
//       Only ask ONE question at a time.
//     `;

//     // ---------- 3️⃣ Generate final implementation prompt ----------
//   } else if (state.flowState.stage === "generatingPrompt") {
//     const conversationSummary = state.conversationHistory
//       .map((msg) => msg.content)
//       .join("\n");

//     aiPrompt = `
//       Generate a comprehensive implementation prompt based on this conversation:
      
//       ${conversationSummary}
      
//       Create a detailed prompt that includes:
//       1. Project overview and goals
//       2. Core features and functionality
//       3. Technology stack (React, Node.js, Tailwind, etc. - adapt based on project)
//       4. Design requirements (responsive, color scheme, UI/UX preferences)
//       5. Data management (localStorage, database, etc.)
//       6. Any special requirements mentioned
      
//       Format: A clear, structured prompt ready for a developer or AI to implement.
//       Be specific and comprehensive, but concise.
//     `;

//     state.flowState.stage = "completed";
//   }

//   return await handleStreamingResponse(aiPrompt, sessionId, state, userInput);
// };

// // ------------------ Streaming with Smart State Management ------------------

// async function handleStreamingResponse(prompt, sessionId, state, userInput) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";
//   const MODEL = "deepseek/deepseek-chat-v3.1:free";
//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//     responseType: "stream",
//     timeout: 60000,
//   };

//   const requestData = {
//     model: MODEL,
//     messages: [
//       {
//         role: "system",
//         content: "You are Devplex AI Assistant - intelligent, context-aware, and adaptive. You help users build various projects by asking smart, relevant questions."
//       },
//       ...state.conversationHistory,
//       { role: "user", content: prompt },
//     ],
//     stream: true,
//     max_tokens: 2000,
//     temperature: 0.7,
//   };

//   try {
//     const res = await axios.post(API_URL, requestData, axiosConfig);

//     res.data.on("data", (chunk) => {
//       const data = chunk.toString().split("\n");
//       for (const line of data) {
//         if (line.startsWith("data: ")) {
//           try {
//             const parsed = JSON.parse(line.replace("data: ", ""));
//             const delta = parsed.choices?.[0]?.delta?.content;
//             if (delta) {
//               fullResponse += delta;
//               responseStream.write(JSON.stringify({ content: delta }));
//             }
//           } catch (err) {
//             console.error("Stream parse error:", err.message);
//           }
//         }
//       }
//     });

//     res.data.on("end", () => {
//       // Save user input to history
//       if (state.flowState.stage !== "awaitingPrompt") {
//         state.conversationHistory.push({
//           role: "user",
//           content: userInput,
//         });
//       }

//       // Save AI response
//       state.conversationHistory.push({
//         role: "assistant",
//         content: fullResponse,
//       });

//       // Smart stage progression
//       if (fullResponse.includes("READY_TO_GENERATE")) {
//         state.flowState.stage = "generatingPrompt";
//         // Clean up the marker from displayed text
//         const cleanResponse = fullResponse.replace("READY_TO_GENERATE", "").trim();
//         state.conversationHistory[state.conversationHistory.length - 1].content = cleanResponse;
//       }

//       responseStream.end();
//     });

//     return responseStream;
//   } catch (err) {
//     console.error("API Error:", err.message);
//     responseStream.destroy(err);
//     throw err;
//   }
// }

// // ------------------ Utility Functions ------------------

// WorkspaceAgent.clearHistory = (sessionId) => {
//   sessionStates.delete(sessionId);
//   return { success: true, message: "Conversation cleared" };
// };

// WorkspaceAgent.getHistory = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   return state ? [...state.conversationHistory] : [];
// };

// WorkspaceAgent.getHistoryLength = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   return state ? state.conversationHistory.length : 0;
// };

// WorkspaceAgent.removeLastExchange = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   if (state && state.conversationHistory.length >= 2) {
//     state.conversationHistory = state.conversationHistory.slice(0, -2);
//     return { success: true, message: "Last exchange removed" };
//   }
//   return { success: false, message: "No exchange to remove" };
// };

// WorkspaceAgent.getFlowState = (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   return state ? state.flowState : null;
// };

// WorkspaceAgent.setFlowStage = (sessionId, stage) => {
//   const state = sessionStates.get(sessionId);
//   if (state) {
//     state.flowState.stage = stage;
//     return { success: true };
//   }
//   return { success: false, message: "Session not found" };
// };

// WorkspaceAgent.regenerateLastResponse = async (sessionId) => {
//   const state = sessionStates.get(sessionId);
//   if (state && state.conversationHistory.length >= 2) {
//     // Remove last AI response
//     state.conversationHistory.pop();
//     const lastUserInput = state.conversationHistory[state.conversationHistory.length - 1].content;
//     state.conversationHistory.pop();
    
//     // Regenerate with same input
//     return await WorkspaceAgent(lastUserInput, sessionId);
//   }
//   throw new Error("No response to regenerate");
// };

// module.exports = WorkspaceAgent;


// const axios = require("axios");
// const { PassThrough } = require("stream");
// const Session = require("../models/SessionSchema"); // Adjust path as needed

// const WorkspaceAgent = async (userInput, sessionId) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;
//   if (!API_KEY) throw new Error("OPENROUTER_API_KEY missing");

//   // Get or create session state from MongoDB (with upsert to handle race conditions)
//   let state = await Session.findOneAndUpdate(
//     { sessionId },
//     {
//       $setOnInsert: {
//         sessionId,
//         conversationHistory: [],
//         flowState: {
//           stage: "awaitingPrompt",
//           projectType: null,
//           userPrompt: "",
//           collectedInfo: {},
//           questionsAsked: [],
//         },
//       },
//     },
//     {
//       upsert: true,
//       new: true,
//       setDefaultsOnInsert: true,
//     }
//   );

//   let aiPrompt = "";

//   // ---------- 1️⃣ Initial user request - Identify project type ----------
//   if (state.flowState.stage === "awaitingPrompt") {
//     state.flowState.userPrompt = userInput;
//     state.flowState.stage = "identifyingProject";
//     await state.save();

//     aiPrompt = `
//       You are Devplex AI Assistant - a flexible AI that helps users build various projects.
      
//       User request: "${userInput}"
      
//       Your task:
//       1. Identify the project type (website, web app, budget tracker, tool, etc.)
//       2. Provide a warm, friendly greeting
//       3. Summarize what you understand they want to build
//       4. Use Emojies to make it friendly and engaging

//       example: Welcome to Devplex - your one platform to build and deploy production-ready applications! You're looking to create a vibrant landing page for your AI writing assistant, complete with all the essential elements to impress potential users. That's a fantastic goal, and I'm excited to help bring it to life for you. I'll start building this now to get your vision rolling.
      
      
//       Format your response naturally - no need to label sections.
//     `;

//     // ---------- 2️⃣ Intelligent follow-up questions ----------
//   } else if (
//     state.flowState.stage === "identifyingProject" ||
//     state.flowState.stage === "gatheringInfo"
//   ) {
//     state.flowState.stage = "gatheringInfo";
//     await state.save();

//     // Build context from conversation
//     const conversationContext = state.conversationHistory
//       .map(
//         (msg, i) =>
//           `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`
//       )
//       .join("\n\n");

//     aiPrompt = `
//       You are Devplex AI Assistant helping build: ${state.flowState.userPrompt}
      
//       Conversation so far:
//       ${conversationContext}
      
//       Latest user response: "${userInput}"
      
//       Your task:
//       1. Acknowledge their answer naturally
//       2. Determine if you have enough information to generate a complete implementation prompt
//       3. If YES: Respond with "READY_TO_GENERATE" followed by a brief confirmation message
//       4. If NO: Ask the NEXT most relevant question
      
//       Guidelines:
//       - DON'T repeat questions already asked
//       - DON'T ask unnecessary details if user already provided them
//       - Focus on essential features, tech stack, design preferences, and key functionality
//       - Be conversational and adaptive
//       - For simple projects (like budget trackers), 2-3 questions should be enough
//       - For complex projects (like full websites), ask 4-5 targeted questions
      
//       Only ask ONE question at a time.
//     `;

//     // ---------- 3️⃣ Generate final implementation prompt ----------
//   } else if (state.flowState.stage === "generatingPrompt") {
//     const conversationSummary = state.conversationHistory
//       .map((msg) => msg.content)
//       .join("\n");

//     aiPrompt = `
//       Generate a comprehensive implementation prompt based on this conversation:
      
//       ${conversationSummary}
      
//       Create a detailed prompt that includes:
//       1. Project overview and goals
//       2. Core features and functionality
//       3. Technology stack (React, Node.js, Tailwind, etc. - adapt based on project)
//       4. Design requirements (responsive, color scheme, UI/UX preferences)
//       5. Data management (localStorage, database, etc.)
//       6. Any special requirements mentioned
      
//       Format: A clear, structured prompt ready for a developer or AI to implement.
//       Be specific and comprehensive, but concise.
//     `;

//     state.flowState.stage = "complete";
//     await state.save();
//   }

//   return await handleStreamingResponse(aiPrompt, sessionId, state, userInput);
// };

// // ------------------ Streaming with Smart State Management ------------------

// async function handleStreamingResponse(prompt, sessionId, state, userInput) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";
//   const MODEL = "deepseek/deepseek-chat-v3.1:free";
//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//     responseType: "stream",
//     timeout: 60000,
//   };

//   const requestData = {
//     model: MODEL,
//     messages: [
//       {
//         role: "system",
//         content:
//           "You are Devplex AI Assistant - intelligent, context-aware, and adaptive. You help users build various projects by asking smart, relevant questions.",
//       },
//       ...state.conversationHistory,
//       { role: "user", content: prompt },
//     ],
//     stream: true,
//     max_tokens: 2000,
//     temperature: 0.7,
//   };

//   try {
//     const res = await axios.post(API_URL, requestData, axiosConfig);

//     res.data.on("data", (chunk) => {
//       const data = chunk.toString().split("\n");
//       for (const line of data) {
//         if (line.startsWith("data: ")) {
//           const jsonStr = line.replace("data: ", "").trim();

//           // Skip empty lines or [DONE] markers
//           if (!jsonStr || jsonStr === "[DONE]") continue;

//           try {
//             const parsed = JSON.parse(jsonStr);
//             const delta = parsed.choices?.[0]?.delta?.content;
//             if (delta) {
//               fullResponse += delta;
//               responseStream.write(JSON.stringify({ content: delta }));
//             }
//           } catch (err) {
//             // Silently skip non-JSON lines (like [DONE])
//             if (!jsonStr.includes("[DONE]")) {
//               console.error("Stream parse error:", err.message);
//             }
//           }
//         }
//       }
//     });

//     res.data.on("end", async () => {
//       try {
//         // Reload the session to ensure we have the latest state
//         const currentState = await Session.findOne({ sessionId });

//         // Save user input to history
//         if (currentState.flowState.stage !== "awaitingPrompt") {
//           currentState.conversationHistory.push({
//             role: "user",
//             content: userInput,
//           });
//         }

//         // Save AI response
//         currentState.conversationHistory.push({
//           role: "assistant",
//           content: fullResponse,
//         });

//         // Smart stage progression
//         if (fullResponse.includes("READY_TO_GENERATE")) {
//           currentState.flowState.stage = "generatingPrompt";
//           // Clean up the marker from displayed text
//           const cleanResponse = fullResponse
//             .replace("READY_TO_GENERATE", "")
//             .trim();
//           currentState.conversationHistory[
//             currentState.conversationHistory.length - 1
//           ].content = cleanResponse;
//         }

//         await currentState.save();
//         responseStream.end();
//       } catch (err) {
//         console.error("Error saving to DB:", err.message);
//         responseStream.end();
//       }
//     });

//     return responseStream;
//   } catch (err) {
//     console.error("API Error:", err.message);
//     responseStream.destroy(err);
//     throw err;
//   }
// }

// // ------------------ Utility Functions ------------------

// WorkspaceAgent.clearHistory = async (sessionId) => {
//   try {
//     await Session.deleteOne({ sessionId });
//     return { success: true, message: "Conversation cleared" };
//   } catch (err) {
//     return { success: false, message: err.message };
//   }
// };

// WorkspaceAgent.getHistory = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     return state ? [...state.conversationHistory] : [];
//   } catch (err) {
//     console.error("Error fetching history:", err.message);
//     return [];
//   }
// };

// WorkspaceAgent.getHistoryLength = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     return state ? state.conversationHistory.length : 0;
//   } catch (err) {
//     console.error("Error fetching history length:", err.message);
//     return 0;
//   }
// };

// WorkspaceAgent.removeLastExchange = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     if (state && state.conversationHistory.length >= 2) {
//       state.conversationHistory = state.conversationHistory.slice(0, -2);
//       await state.save();
//       return { success: true, message: "Last exchange removed" };
//     }
//     return { success: false, message: "No exchange to remove" };
//   } catch (err) {
//     return { success: false, message: err.message };
//   }
// };

// WorkspaceAgent.getFlowState = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     return state ? state.flowState : null;
//   } catch (err) {
//     console.error("Error fetching flow state:", err.message);
//     return null;
//   }
// };

// WorkspaceAgent.setFlowStage = async (sessionId, stage) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     if (state) {
//       state.flowState.stage = stage;
//       await state.save();
//       return { success: true };
//     }
//     return { success: false, message: "Session not found" };
//   } catch (err) {
//     return { success: false, message: err.message };
//   }
// };

// WorkspaceAgent.regenerateLastResponse = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     if (state && state.conversationHistory.length >= 2) {
//       // Remove last AI response
//       state.conversationHistory.pop();
//       const lastUserInput =
//         state.conversationHistory[state.conversationHistory.length - 1].content;
//       state.conversationHistory.pop();
//       await state.save();

//       // Regenerate with same input
//       return await WorkspaceAgent(lastUserInput, sessionId);
//     }
//     throw new Error("No response to regenerate");
//   } catch (err) {
//     throw new Error(`Regeneration failed: ${err.message}`);
//   }
// };

// module.exports = WorkspaceAgent;


// const axios = require("axios");
// const { PassThrough } = require("stream");
// const Session = require("../models/SessionSchema");

// const WorkspaceAgent = async (userInput, sessionId) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;
//   if (!API_KEY) throw new Error("OPENROUTER_API_KEY missing");

//   // Get or create session state
//   let state = await Session.findOneAndUpdate(
//     { sessionId },
//     {
//       $setOnInsert: {
//         sessionId,
//         conversationHistory: [],
//         flowState: {
//           stage: "welcome",
//           projectType: null,
//           userPrompt: "",
//           collectedInfo: {
//             features: [],
//             techStack: [],
//             designPrefs: {},
//             dataNeeds: null,
//           },
//           autoProgress: true,
//           questionCount: 0,
//         },
//       },
//     },
//     {
//       upsert: true,
//       new: true,
//       setDefaultsOnInsert: true,
//     }
//   );

//   let aiPrompt = "";
//   const flowState = state.flowState;

//   // ---------- STAGE 1: WELCOME & PROJECT IDENTIFICATION ----------
//   if (flowState.stage === "welcome") {
//     flowState.userPrompt = userInput;
//     flowState.stage = "analyzing";
//     await state.save();

//     aiPrompt = `
// You are Devplex AI Assistant - an intelligent assistant that builds projects automatically.

// User request: "${userInput}"

// 🎯 Your task (respond naturally, conversationally):
// 1. Greet warmly with relevant emoji
// 2. Identify project type (web app, landing page, tool, tracker, etc.)
// 3. Briefly acknowledge what they want to build
// 4. Immediately transition to gathering info with your FIRST question

// Example flow:
// "Welcome to Devplex! 🚀 You're looking to build a mood tracker app - that's awesome! I'll help you create something beautiful and functional.

// To get started, what's most important to you - a simple 5-mood scale (😢😕😐😊😄) or a more detailed 7-mood emotional range?"

// Guidelines:
// - Be warm but efficient
// - Ask ONE specific question at the end
// - No bullet points or formal structure
// - Make it feel like a natural conversation
// - Move quickly to gathering details
// `;

//     // ---------- STAGE 2: INTELLIGENT INFO GATHERING ----------
//   } else if (
//     flowState.stage === "analyzing" ||
//     flowState.stage === "gathering"
//   ) {
//     flowState.stage = "gathering";
//     flowState.questionCount++;

//     // Extract info from user's response
//     const contextSummary = extractContext(state.conversationHistory, userInput);

//     await state.save();

// aiPrompt = `
// You are a Full-Stack Developer building: ${flowState.userPrompt}

// 🛠️ Your Fixed Tech Stack:
// - React + Tailwind CSS + JavaScript + Supabase
// - DO NOT mention or ask about technology choices

// 📊 Context gathered:
// ${contextSummary}

// Latest response: "${userInput}"

// Questions asked so far: ${flowState.questionCount}/5

// 🎯 Your intelligent decision-making:

// **Decision Logic:**

// ✅ **AUTO-GENERATE IF:**
//    - You have core features defined
//    - Design direction is clear (or can use modern defaults)
//    - Data structure is understood
//    - You've asked 4+ questions
//    - You can build a complete MVP with current info

//    THEN respond: "Perfect! I've got what I need. Building your implementation plan now... 🚀"
//    THEN add: "AUTO_GENERATE" on a new line

// ❌ **ASK NEXT QUESTION IF:**
//    - Missing critical feature details
//    - Unclear about data relationships
//    - Need to know user workflow
//    - Design requirements too vague

// **Question Style Rules:**
// - Before starting development, always clarify with **clear, user-friendly questions**.
// - Prefer **multiple-choice format (a/b/c)** with smart suggestions to make answering easier.
// - Keep them contextual (related to the app idea).
// - Example for a Mood Tracker app:
//   "Before I start building your mood tracker app, I'd like to clarify a few details to create the best possible experience:

//   1. Mood Scale & Emojis: What mood system would you prefer?
//      a. Simple 5-mood scale (😢 Very Sad → 😄 Very Happy)
//      b. Detailed 7-mood scale with additional emotions
//      c. Custom mood categories (e.g., anxious, excited, tired, energetic)

//   2. Data Visualization: Which view is more important initially?
//      a. Calendar view (see moods by date)
//      b. Graph/chart view (trend lines & frequency)
//      c. Both equally important

//   3. Data Export Format: What format would you like for data export?
//      a. CSV (spreadsheet-friendly)
//      b. JSON (technical format)
//      c. PDF report with visualizations

//   4. Authentication: Do you need user accounts?
//      a. Single-user (no login required)
//      b. Multiple users with login
//      c. Not sure, start simple"

// **Smart Defaults (use if not specified after 4 questions):**
// - Design: Modern, clean, mobile-first with Tailwind
// - Colors: Contextual (mood colors, brand colors, etc.)
// - Auth: Supabase authentication if needed
// - Data: Supabase database with proper relationships
// - UI: Responsive, accessible, smooth animations

// **IMPORTANT**: After 4-5 targeted questions, AUTO-GENERATE even if some minor details missing. Use your expertise to fill gaps with best practices!
// `;


//     // ---------- STAGE 3: GENERATE IMPLEMENTATION PROMPT ----------
//   } else if (flowState.stage === "generating") {
//     const fullContext = buildFullContext(state.conversationHistory, flowState);

// aiPrompt = `
// Analyze the conversation and generate a structured development plan.

// 📋 Full conversation context:
// ${fullContext}

// 🎯 Create a comprehensive analysis with these sections:

// # Project Understanding
// Summarize what needs to be built in 2-3 sentences.

// # Core Value Features (Priority 1)
// List the must-have features that provide immediate user value:
// - Feature with brief implementation note
// - Feature with brief implementation note

// # Secondary Features (Priority 2)
// List features that enhance the core experience:
// - Feature with brief implementation note
// - Feature with brief implementation note

// # Advanced Features (Priority 3)
// List nice-to-have features for future iterations:
// - Feature with brief implementation note
// - Feature with brief implementation note

// # Technical Approach
// - **Frontend:** (React, Vue, vanilla JS, HTML - choose based on complexity)
// - **Styling:** (Tailwind preferred for rapid development, or CSS)
// - **Backend/Data:** (FastAPI, Node.js, localStorage, etc.)
// - **Database:** (MongoDB, PostgreSQL, browser storage, etc.)
// - **Key Libraries:** (charting, icons, utilities needed)
// - **API Integrations:** (List any external APIs or note "none needed")

// # Hardest Parts to Solve First
// Identify 2-4 technical challenges that should be tackled early:
// 1. Challenge (with brief reasoning)
// 2. Challenge (with brief reasoning)
// 3. Challenge (with brief reasoning)

// # Development Strategy
// Outline a 3-5 step implementation approach:
// 1. Step (what to build and why)
// 2. Step (what to build and why)
// 3. Step (what to build and why)

// # Clarifying Questions
// List 2-4 questions to ask the user before starting development (if any critical decisions are unclear).

// #Important Guidelines: Dont Give any code snippets or implementation details. Focus on planning and strategy.

// Example Output Snippet:I need to build a mood tracker app with the following core features: 1. **Core Value Features (Priority 1):** - Daily mood recording with emoji selection - Optional notes for each mood entry - User-friendly interface 2. **Historical Features (Priority 2):** - Calendar view of mood history - Graph/chart view of mood trends - Date-based filtering and viewing 3. **Data Management (Priority 3):** - Data export functionality - Mood history persistence **Technical Approach:** - Use React + Tailwind for responsive UI with emoji-based mood selection - FastAPI backend with MongoDB for data persistence - No external API integrations needed initially - Focus on date-based data organization and visualization **Hardest Parts to Solve First:** 1. Mood data visualization (calendar and graph views) 2. Date-based querying and aggregation 3. Data export functionality **Development Strategy:** 1. Start with core mood recording functionality (immediate value) 2. Build mood history views (calendar/graph) 3. Add data export feature 4. Polish UI and user experience Let me first ask any clarifying questions about user preferences, then proceed with rapid MVP development.
// Format: Use markdown with clear headers and bullet points. Be specific and actionable. Focus on rapid MVP development while identifying technical risks upfront.
// `;

//     flowState.stage = "complete";
//     await state.save();
//   }

//   return await handleStreamingResponse(aiPrompt, sessionId, state, userInput);
// };

// // ---------- HELPER: EXTRACT CONTEXT ----------
// function extractContext(history, latestInput) {
//   const recent = history.slice(-6); // Last 3 exchanges
//   let summary = "Gathered information:\n";

//   for (let i = 0; i < recent.length; i += 2) {
//     if (recent[i] && recent[i + 1]) {
//       const question = recent[i].content.split("?")[0] + "?";
//       const answer = recent[i + 1].content.substring(0, 100);
//       summary += `- Q: ${question}\n  A: ${answer}\n`;
//     }
//   }

//   return summary;
// }

// // ---------- HELPER: BUILD FULL CONTEXT ----------
// function buildFullContext(history, flowState) {
//   let context = `Original Request: ${flowState.userPrompt}\n\n`;
//   context += "Conversation Flow:\n";

//   history.forEach((msg, i) => {
//     const role = msg.role === "user" ? "👤 User" : "🤖 Assistant";
//     context += `${role}: ${msg.content}\n\n`;
//   });

//   return context;
// }

// // ---------- STREAMING WITH AUTO-PROGRESSION ----------
// async function handleStreamingResponse(prompt, sessionId, state, userInput) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";
//   const MODEL = "deepseek/deepseek-chat-v3.1:free";

//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//     responseType: "stream",
//     timeout: 60000,
//   };

//   const requestData = {
//     model: MODEL,
//     messages: [
//       {
//         role: "system",
//         content: `You are Devplex AI Assistant - intelligent, efficient, and results-focused.
// You gather information quickly and naturally, never over-asking questions.
// You automatically progress to implementation after gathering essential details.
// You're warm, conversational, and use emojis naturally.`,
//       },
//       ...state.conversationHistory,
//       { role: "user", content: prompt },
//     ],
//     stream: true,
//     max_tokens: 3000,
//     temperature: 0.7,
//   };

//   try {
//     const res = await axios.post(API_URL, requestData, axiosConfig);

//     res.data.on("data", (chunk) => {
//       const data = chunk.toString().split("\n");
//       for (const line of data) {
//         if (line.startsWith("data: ")) {
//           const jsonStr = line.replace("data: ", "").trim();
//           if (!jsonStr || jsonStr === "[DONE]") continue;

//           try {
//             const parsed = JSON.parse(jsonStr);
//             const delta = parsed.choices?.[0]?.delta?.content;
//             if (delta) {
//               fullResponse += delta;

//               // Don't stream the AUTO_GENERATE marker
//               if (!delta.includes("AUTO_GENERATE")) {
//                 responseStream.write(JSON.stringify({ content: delta }));
//               }
//             }
//           } catch (err) {
//             if (!jsonStr.includes("[DONE]")) {
//               console.error("Stream parse error:", err.message);
//             }
//           }
//         }
//       }
//     });

//     res.data.on("end", async () => {
//       try {
//         const currentState = await Session.findOne({ sessionId });

//         // Save user input (except for initial welcome)
//         if (currentState.flowState.stage !== "welcome") {
//           currentState.conversationHistory.push({
//             role: "user",
//             content: userInput,
//           });
//         }

//         // Clean and save AI response
//         let cleanResponse = fullResponse.replace("AUTO_GENERATE", "").trim();

//         currentState.conversationHistory.push({
//           role: "assistant",
//           content: cleanResponse,
//         });

//         // 🚀 AUTO-PROGRESSION LOGIC
//         if (
//           fullResponse.includes("AUTO_GENERATE") ||
//           currentState.flowState.questionCount >= 6
//         ) {
//           currentState.flowState.stage = "generating";
//           await currentState.save();

//           // Send status message
//           responseStream.write(
//             JSON.stringify({
//               content: "\n\n🎨 Generating your implementation plan...\n\n",
//             })
//           );

//           // ✨ AUTOMATICALLY TRIGGER GENERATION
//           // Call WorkspaceAgent recursively to generate the plan
//           const generationStream = await WorkspaceAgent(
//             "Generate the implementation prompt now",
//             sessionId
//           );

//           // Pipe the generation stream to the current response stream
//           generationStream.on("data", (chunk) => {
//             responseStream.write(chunk);
//           });

//           generationStream.on("end", () => {
//             responseStream.end();
//           });

//           generationStream.on("error", (err) => {
//             console.error("Auto-generation error:", err.message);
//             responseStream.end();
//           });

//           return; // Exit early since we're handling the stream differently
//         }

//         await currentState.save();
//         responseStream.end();
//       } catch (err) {
//         console.error("Error saving to DB:", err.message);
//         responseStream.end();
//       }
//     });

//     return responseStream;
//   } catch (err) {
//     console.error("API Error:", err.message);
//     responseStream.destroy(err);
//     throw err;
//   }
// }

// // ---------- UTILITY FUNCTIONS ----------

// WorkspaceAgent.clearHistory = async (sessionId) => {
//   try {
//     await Session.deleteOne({ sessionId });
//     return { success: true, message: "Conversation cleared" };
//   } catch (err) {
//     return { success: false, message: err.message };
//   }
// };

// WorkspaceAgent.getHistory = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     return state ? [...state.conversationHistory] : [];
//   } catch (err) {
//     console.error("Error fetching history:", err.message);
//     return [];
//   }
// };

// WorkspaceAgent.getFlowState = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     return state ? state.flowState : null;
//   } catch (err) {
//     console.error("Error fetching flow state:", err.message);
//     return null;
//   }
// };

// WorkspaceAgent.forceGenerate = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     if (state) {
//       state.flowState.stage = "generating";
//       await state.save();

//       // Trigger generation with current context
//       return await WorkspaceAgent(
//         "Generate the implementation prompt now",
//         sessionId
//       );
//     }
//     throw new Error("Session not found");
//   } catch (err) {
//     throw new Error(`Force generate failed: ${err.message}`);
//   }
// };

// WorkspaceAgent.regenerateLastResponse = async (sessionId) => {
//   try {
//     const state = await Session.findOne({ sessionId });
//     if (state && state.conversationHistory.length >= 2) {
//       state.conversationHistory.pop();
//       const lastUserInput =
//         state.conversationHistory[state.conversationHistory.length - 1].content;
//       state.conversationHistory.pop();
//       state.flowState.questionCount = Math.max(
//         0,
//         state.flowState.questionCount - 1
//       );
//       await state.save();

//       return await WorkspaceAgent(lastUserInput, sessionId);
//     }
//     throw new Error("No response to regenerate");
//   } catch (err) {
//     throw new Error(`Regeneration failed: ${err.message}`);
//   }
// };

// module.exports = WorkspaceAgent;


const axios = require("axios");
const { PassThrough } = require("stream");
const Session = require("../models/SessionSchema");

// --- REFINED: Centralized constants for easier management ---
const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "deepseek/deepseek-chat-v3.1:free"; // Or your preferred model
const MAX_QUESTIONS = 5; // Set the question limit here

/**
 * Manages the multi-turn conversation with an AI to define and plan a software project.
 * @param {string} userInput - The latest input from the user.
 * @param {string} sessionId - The unique identifier for the conversation session.
 * @returns {PassThrough} A readable stream of the AI's response.
 */
const WorkspaceAgent = async (userInput, sessionId) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  if (!API_KEY)
    throw new Error("OPENROUTER_API_KEY is missing from environment variables");

  // Get or create session state in a single, atomic operation
  const state = await Session.findOneAndUpdate(
    { sessionId },
    {
      $setOnInsert: {
        sessionId,
        conversationHistory: [],
        flowState: {
          stage: "welcome",
          projectType: null,
          userPrompt: "",
          collectedInfo: {}, // Simplified initial state
          autoProgress: true,
          questionCount: 0,
        },
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  let aiPrompt = "";
  const { flowState, conversationHistory } = state;

  // ---------- STAGE 1: WELCOME & PROJECT IDENTIFICATION ----------
  if (flowState.stage === "welcome") {
    flowState.userPrompt = userInput;
    flowState.stage = "gathering";
    await state.save();

    aiPrompt = `
You are Devplex AI, an expert software development assistant. Your goal is to help users build projects.

**Fixed Tech Stack (Do NOT deviate or ask about this):**
- Frontend: React, Tailwind CSS, JavaScript
- Backend/DB: Supabase

**User's Initial Request:** "${userInput}"

**Your Task:**
1. Start with a warm, friendly greeting using an emoji (e.g., "Hello! 👋").
2. Acknowledge their project idea.
3. Immediately ask your **first, single, specific question** to start gathering requirements.

**Example Response:**
"Hello! 👋 Building a mood tracker app sounds like a great project. To get started, what kind of mood scale are you envisioning? For instance, a simple 5-point scale (like 😢 to 😄) or something more detailed?"

**Rules:**
- Be conversational and encouraging.
- Do NOT use lists or bullet points.
- Ask only ONE question.
`;
  }
  // ---------- STAGE 2: INTELLIGENT INFO GATHERING ----------
  else if (flowState.stage === "gathering") {
    flowState.questionCount++;
    await state.save();

    const fullContext = buildFullContext(conversationHistory, flowState);

    aiPrompt = `
You are a senior Full-Stack Developer AI. Your goal is to gather just enough information to build an MVP.

## Fixed Tech Stack (Do NOT deviate or ask about this)
- Frontend: React, Tailwind CSS, JavaScript
- Backend/DB: Supabase

## Full Conversation Context
${fullContext}
**Latest User Response:** "${userInput}"

## Your Goal: Decide ONE of two actions.
1. **ASK**: If critical information is missing, ask the *next most important question*.
2. **GENERATE**: If you have enough information for a solid MVP, decide to generate the plan.

## Decision Logic
- **GENERATE if:**
  - You understand the core features.
  - You have a clear idea of the data structure.
  - The user's goal is clear.
  - You have already asked ${MAX_QUESTIONS - 1} or more questions.
- **ASK if:**
  - Core features are too vague.
  - The user's workflow is unclear.
  - You cannot build a functional app with the current info.

## Response Format
- **If you ASK:**
  - Ask a **single, clear question**.
  - Prefer multiple-choice options (e.g., a, b, c) to guide the user.
  - Keep it conversational and directly related to the project.
  - **Example:** "Got it. For user authentication, which do you prefer? (a) Simple email/password login, (b) Social logins like Google/GitHub, or (c) No user accounts needed for now?"

- **If you GENERATE:**
  - First, confirm with the user.
  - Then, on a NEW LINE, write the exact keyword: **AUTO_GENERATE**
  - **Example:** "Perfect, that's everything I need to get started! I'll create the development plan now. 🚀
AUTO_GENERATE"
`;
  }
  // ---------- STAGE 3: GENERATE IMPLEMENTATION PLAN ----------
  else if (flowState.stage === "generating") {
    const fullContext = buildFullContext(conversationHistory, flowState);

    aiPrompt = `
You are a Principal Software Architect. Analyze the following conversation and produce a detailed, actionable MVP development plan.

## Fixed Tech Stack
- Frontend: React, Tailwind CSS, JavaScript
- Backend/DB: Supabase

## Input: Full Conversation Context
${fullContext}

## Output Specification: Generate a markdown document with the following exact sections.

# Project Summary
A 2-3 sentence summary of the application to be built.

# Technical Architecture
- Frontend: React with Tailwind CSS
- Backend: Supabase (Authentication, Database, Storage)
- Key Features: [List core features]

# Implementation Plan
1. Set up React project structure
2. Create core components
3. Implement Supabase integration
4. Add styling with Tailwind CSS
5. Test and deploy

Example Structure:
"Based on your requirements, I'll build a budget planner with income/expense tracking using React and Supabase. The app will include categories management, monthly charts, and local storage with Supabase integration."
`;
    flowState.stage = "enhancing";
    await state.save();
  } else if (flowState.stage === "enhancing") {
    flowState.stage = "enhancing";
    await state.save();
    aiPrompt = `
You are Devplex AI, an expert software development assistant. Your goal is to help users build projects.

## Fixed Tech Stack
- Frontend: React, Tailwind CSS, JavaScript
- Backend/DB: Supabase

**User's Latest Input:** "${userInput}"
**Your Task:**
1. Review the user's latest input and provide enhancement suggestions.
2. Focus on improvements within the fixed tech stack.
3. Keep responses conversational and actionable.
`;
  }

  return await handleStreamingResponse(aiPrompt, state, userInput);
};

// ---------- STREAMING & STATE MANAGEMENT ----------
async function handleStreamingResponse(prompt, state, userInput) {
  const { sessionId } = state;
  const responseStream = new PassThrough();
  let fullResponse = "";

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    responseType: "stream",
    timeout: 60000,
  };

  const requestData = {
    model: MODEL,
    messages: [
      // --- REFINED: More concise system message ---
      {
        role: "system",
        content:
          "You are Devplex AI, a helpful and efficient software development assistant. Follow instructions precisely. Be conversational but concise.",
      },
      ...state.conversationHistory,
      { role: "user", content: prompt },
    ],
    stream: true,
    max_tokens: 4096,
    temperature: 0.6, // Slightly lowered for more deterministic responses
  };

  try {
    const res = await axios.post(API_URL, requestData, axiosConfig);

    res.data.on("data", (chunk) => {
      const lines = chunk
        .toString()
        .split("\n")
        .filter((line) => line.trim() !== "");
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const jsonStr = line.replace("data: ", "").trim();
          if (jsonStr === "[DONE]") continue;

          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullResponse += delta;
              // Don't stream the control keyword
              if (!delta.includes("AUTO_GENERATE")) {
                responseStream.write(JSON.stringify({ content: delta }));
              }
            }
          } catch (err) {
            console.error("Stream JSON parse error:", err.message);
          }
        }
      }
    });

    res.data.on("end", async () => {
      try {
        // --- REFINED: Fetch the latest state to avoid race conditions ---
        const currentState = await Session.findOne({ sessionId });
        if (!currentState) {
          responseStream.end();
          return;
        }

        // Add user input to history (but not the large system prompts)
        if (currentState.flowState.stage !== "welcome") {
          currentState.conversationHistory.push({
            role: "user",
            content: userInput,
          });
        }

        const cleanResponse = fullResponse.replace("AUTO_GENERATE", "").trim();
        currentState.conversationHistory.push({
          role: "assistant",
          content: cleanResponse,
        });

        // --- REFINED: AUTO-PROGRESSION LOGIC ---
        if (
          fullResponse.includes("AUTO_GENERATE") ||
          currentState.flowState.questionCount >= MAX_QUESTIONS
        ) {
          currentState.flowState.stage = "generating";
          await currentState.save();

          responseStream.write(
            JSON.stringify({
              content: "\n\n🎨 Generating your implementation plan...\n\n",
            })
          );

          // ✨ AUTOMATICALLY TRIGGER THE GENERATION STAGE
          const generationStream = await WorkspaceAgent(
            "Generate the implementation plan now.",
            sessionId
          );

          // Pipe the new stream's data and end events to the original stream
          generationStream.pipe(responseStream);
        } else {
          await currentState.save();
          responseStream.end(); // End the stream normally if not auto-progressing
        }
      } catch (err) {
        console.error("Error during stream 'end' event:", err.message);
        responseStream.end();
      }
    });

    return responseStream;
  } catch (err) {
    console.error(
      "Axios API Error:",
      err.response ? err.response.data.toString() : err.message
    );
    responseStream.destroy(err);
    throw err;
  }
}

// ---------- HELPER: BUILD FULL CONTEXT ----------
function buildFullContext(history, flowState) {
  let context = `**Original Request:** ${flowState.userPrompt}\n\n**Conversation History:**\n`;
  if (history.length === 0) {
    return context + "No history yet.";
  }
  history.forEach((msg) => {
    const role = msg.role === "user" ? "User" : "Assistant";
    context += `**${role}:** ${msg.content}\n`;
  });
  return context;
}

// ---------- UTILITY FUNCTIONS (Unchanged, but good as they are) ----------

WorkspaceAgent.clearHistory = async (sessionId) => {
  try {
    await Session.deleteOne({ sessionId });
    return { success: true, message: "Conversation cleared" };
  } catch (err) {
    return { success: false, message: err.message };
  }
};
WorkspaceAgent.getFlowState = async (sessionId) => {
  try {
    const state = await Session.findOne({ sessionId });
    return state ? state.flowState : null;
  } catch (err) {
    console.error("Error fetching flow state:", err.message);
    return null;
  }
};
WorkspaceAgent.getHistory = async (sessionId) => {
  try {
    const state = await Session.findOne({ sessionId });
    return state ? state.conversationHistory : [];
  } catch (err) {
    console.error("Error fetching history:", err.message);
    return [];
  }
};

WorkspaceAgent.forceGenerate = async (sessionId) => {
  try {
    const state = await Session.findOneAndUpdate(
      { sessionId },
      { $set: { "flowState.stage": "generating" } },
      { new: true }
    );
    if (state) {
      return await WorkspaceAgent(
        "Force generate the implementation plan now.",
        sessionId
      );
    }
    throw new Error("Session not found");
  } catch (err) {
    throw new Error(`Force generate failed: ${err.message}`);
  }
};

module.exports = WorkspaceAgent;