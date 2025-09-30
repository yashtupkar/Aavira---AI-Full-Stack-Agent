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



const axios = require("axios");
const { PassThrough } = require("stream");

// Store conversation states per session
const sessionStates = new Map();

const WorkspaceAgent = async (userInput, sessionId) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  if (!API_KEY) throw new Error("OPENROUTER_API_KEY missing");

  // Get or create session state
  if (!sessionStates.has(sessionId)) {
    sessionStates.set(sessionId, {
      conversationHistory: [],
      flowState: {
        stage: "awaitingPrompt",
        projectType: null, // website, app, budget-tracker, etc.
        userPrompt: "",
        collectedInfo: {},
        questionsAsked: [],
      },
    });
  }

  const state = sessionStates.get(sessionId);
  let aiPrompt = "";

  // ---------- 1️⃣ Initial user request - Identify project type ----------
  if (state.flowState.stage === "awaitingPrompt") {
    state.flowState.userPrompt = userInput;
    state.flowState.stage = "identifyingProject";

    aiPrompt = `
      You are Devplex AI Assistant - a flexible AI that helps users build various projects.
      
      User request: "${userInput}"
      
      Your task:
      1. Identify the project type (website, web app, budget tracker, tool, etc.)
      2. Provide a warm, friendly greeting
      3. Summarize what you understand they want to build
      4. Ask the FIRST most important question to start gathering requirements
      
      Important: Only ask ONE question. Make it specific to their project type.
      
      Format your response naturally - no need to label sections.
    `;

    // ---------- 2️⃣ Intelligent follow-up questions ----------
  } else if (state.flowState.stage === "identifyingProject" || state.flowState.stage === "gatheringInfo") {
    state.flowState.stage = "gatheringInfo";
    
    // Build context from conversation
    const conversationContext = state.conversationHistory
      .map((msg, i) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
      .join("\n\n");

    aiPrompt = `
      You are Devplex AI Assistant helping build: ${state.flowState.userPrompt}
      
      Conversation so far:
      ${conversationContext}
      
      Latest user response: "${userInput}"
      
      Your task:
      1. Acknowledge their answer naturally
      2. Determine if you have enough information to generate a complete implementation prompt
      3. If YES: Respond with "READY_TO_GENERATE" followed by a brief confirmation message
      4. If NO: Ask the NEXT most relevant question
      
      Guidelines:
      - DON'T repeat questions already asked
      - DON'T ask unnecessary details if user already provided them
      - Focus on essential features, tech stack, design preferences, and key functionality
      - Be conversational and adaptive
      - For simple projects (like budget trackers), 2-3 questions should be enough
      - For complex projects (like full websites), ask 4-5 targeted questions
      
      Only ask ONE question at a time.
    `;

    // ---------- 3️⃣ Generate final implementation prompt ----------
  } else if (state.flowState.stage === "generatingPrompt") {
    const conversationSummary = state.conversationHistory
      .map((msg) => msg.content)
      .join("\n");

    aiPrompt = `
      Generate a comprehensive implementation prompt based on this conversation:
      
      ${conversationSummary}
      
      Create a detailed prompt that includes:
      1. Project overview and goals
      2. Core features and functionality
      3. Technology stack (React, Node.js, Tailwind, etc. - adapt based on project)
      4. Design requirements (responsive, color scheme, UI/UX preferences)
      5. Data management (localStorage, database, etc.)
      6. Any special requirements mentioned
      
      Format: A clear, structured prompt ready for a developer or AI to implement.
      Be specific and comprehensive, but concise.
    `;

    state.flowState.stage = "completed";
  }

  return await handleStreamingResponse(aiPrompt, sessionId, state, userInput);
};

// ------------------ Streaming with Smart State Management ------------------

async function handleStreamingResponse(prompt, sessionId, state, userInput) {
  const responseStream = new PassThrough();
  let fullResponse = "";

  const API_URL = "https://openrouter.ai/api/v1/chat/completions";
  const MODEL = "deepseek/deepseek-chat-v3.1:free";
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
      { 
        role: "system", 
        content: "You are Devplex AI Assistant - intelligent, context-aware, and adaptive. You help users build various projects by asking smart, relevant questions." 
      },
      ...state.conversationHistory,
      { role: "user", content: prompt },
    ],
    stream: true,
    max_tokens: 2000,
    temperature: 0.7,
  };

  try {
    const res = await axios.post(API_URL, requestData, axiosConfig);

    res.data.on("data", (chunk) => {
      const data = chunk.toString().split("\n");
      for (const line of data) {
        if (line.startsWith("data: ")) {
          try {
            const parsed = JSON.parse(line.replace("data: ", ""));
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullResponse += delta;
              responseStream.write(JSON.stringify({ content: delta }));
            }
          } catch (err) {
            console.error("Stream parse error:", err.message);
          }
        }
      }
    });

    res.data.on("end", () => {
      // Save user input to history
      if (state.flowState.stage !== "awaitingPrompt") {
        state.conversationHistory.push({
          role: "user",
          content: userInput,
        });
      }

      // Save AI response
      state.conversationHistory.push({
        role: "assistant",
        content: fullResponse,
      });

      // Smart stage progression
      if (fullResponse.includes("READY_TO_GENERATE")) {
        state.flowState.stage = "generatingPrompt";
        // Clean up the marker from displayed text
        const cleanResponse = fullResponse.replace("READY_TO_GENERATE", "").trim();
        state.conversationHistory[state.conversationHistory.length - 1].content = cleanResponse;
      }

      responseStream.end();
    });

    return responseStream;
  } catch (err) {
    console.error("API Error:", err.message);
    responseStream.destroy(err);
    throw err;
  }
}

// ------------------ Utility Functions ------------------

WorkspaceAgent.clearHistory = (sessionId) => {
  sessionStates.delete(sessionId);
  return { success: true, message: "Conversation cleared" };
};

WorkspaceAgent.getHistory = (sessionId) => {
  const state = sessionStates.get(sessionId);
  return state ? [...state.conversationHistory] : [];
};

WorkspaceAgent.getHistoryLength = (sessionId) => {
  const state = sessionStates.get(sessionId);
  return state ? state.conversationHistory.length : 0;
};

WorkspaceAgent.removeLastExchange = (sessionId) => {
  const state = sessionStates.get(sessionId);
  if (state && state.conversationHistory.length >= 2) {
    state.conversationHistory = state.conversationHistory.slice(0, -2);
    return { success: true, message: "Last exchange removed" };
  }
  return { success: false, message: "No exchange to remove" };
};

WorkspaceAgent.getFlowState = (sessionId) => {
  const state = sessionStates.get(sessionId);
  return state ? state.flowState : null;
};

WorkspaceAgent.setFlowStage = (sessionId, stage) => {
  const state = sessionStates.get(sessionId);
  if (state) {
    state.flowState.stage = stage;
    return { success: true };
  }
  return { success: false, message: "Session not found" };
};

WorkspaceAgent.regenerateLastResponse = async (sessionId) => {
  const state = sessionStates.get(sessionId);
  if (state && state.conversationHistory.length >= 2) {
    // Remove last AI response
    state.conversationHistory.pop();
    const lastUserInput = state.conversationHistory[state.conversationHistory.length - 1].content;
    state.conversationHistory.pop();
    
    // Regenerate with same input
    return await WorkspaceAgent(lastUserInput, sessionId);
  }
  throw new Error("No response to regenerate");
};

module.exports = WorkspaceAgent;