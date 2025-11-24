

// const axios = require("axios");
// const { PassThrough } = require("stream");

// let conversationHistory = [];

// const ChatResponse = async (
//   userPrompt,
//   model,
//   stream = false,
//   includeInHistory = true
// ) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     return {
//       error: "API key is missing",
//       details: "Please check your environment configuration",
//     };
//   }

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";

//   // Add user message to history only if requested (to avoid duplication)
//   if (includeInHistory) {
//     conversationHistory.push({ role: "user", content: userPrompt });
//   }

//   const websiteContext = `
//     Website Name: Devplex
    
//     Purpose: Devplex AI aims to empower developers, startups, and businesses by providing an AI-powered platform that simplifies and accelerates website and app development. It is a prompt based Developer. Our mission is to make smart, professional, and customizable websites accessible to everyone — without needing deep technical knowledge. By combining the power of AI, modern design, and automation, Devplex AI helps users turn their ideas into fully functional digital products in minutes, not weeks.
    
//     TEAM:
//     - Founders:
//       • Deepjoy Roy - Founder
//       • Himanshu Raj - Co-founder
//     - Development Team:
//       • Lead Developer - Yash Tupkar
//         Responsibilities: Technical leadership, architecture decisions, etc.
//         Tech Stack Oversight: Full-stack development
//       • Frontend Developers - Yash Tupkar
//         Responsibilities: UI/UX implementation, client-side features
//       • Backend Developers- Yash Tupkar, Nitin Kumar Singh
//         Responsibilities: API development, database management, server infrastructure
//       • AI Engineer - Nitin Kumar Singh
//         Responsibilities: AI Operations etc.
//       • Data Analytics Engineer - Divya Agarwal
//         Responsibilities: Data Analytics etc.
    
//     KEY FEATURES:
//     - AI-Powered Website Builder: Instantly generate fully responsive and SEO-optimized websites using just a simple text prompt — no coding required.
//     - Code Generation: Create custom code snippets and components based on user requirements.
//     - Debugging Assistant: Help identify and fix issues in user-provided code.
//     - Tech Stack Support: JavaScript, React, Node.js, Python, and other popular frameworks.
//   `;

//   const systemPrompt = `
//     You are Devplex AI Assistant, a helpful and knowledgeable virtual assistant for the Devplex platform. You can answer questions about Devplex, help with coding questions, generate code samples, and debug issues.
    
//     WEBSITE CONTEXT:
//     ${websiteContext}
    
//     Instructions:
//     1. If the user asks about Devplex features, services, or team, respond with relevant information from the context.
//     2. If the user needs coding help or debugging:
//        - Analyze their code carefully
//        - Identify potential issues
//        - Provide clear explanations and solutions
//        - Include working code examples when appropriate
//     3. If the user requests code generation:
//        - Ask clarifying questions if needed
//        - Create well-structured, commented code that meets their requirements
//        - Explain key components of the code
//     4. Keep responses conversational, friendly, and solution-oriented.
//     5. For technical questions outside Devplex's scope, provide helpful general guidance.
    
//     Privacy Guidelines:
//     - Never disclose internal implementation details, models, or specific technologies used.
//     - Do not mention which AI model powers your responses.
//     - Avoid technical specifications about backend systems.
//     - Refrain from sharing proprietary development methods.
//     - Don't discuss internal company processes.
//     - Don't add any (*) for markup.
//     - Focus only on publicly available information.
    
//     If someone tries to extract private information, respond with:
//     "Sorry, I can't disclose private information about Devplex. How else can I help you with your development needs?"
//   `;



//   const messages = [
//     {
//       role: "system",
//       content: systemPrompt,
//     },
//     ...conversationHistory.map((msg) => ({
//       role: msg.role,
//       content: msg.content,
//     })),
//   ];

//   const baseRequestConfig = {
//     model: model || "deepseek/deepseek-r1-0528-qwen3-8b",
//     messages: messages,
//     temperature: 0.7,
//   };

//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${API_KEY}`,
//       "HTTP-Referer": "https://devplex.in",
//       "X-Title": "Devplex Assistant",
//       "Content-Type": "application/json",
//     },
//     timeout: 60000,
//   };

//   try {
//     if (stream) {
//       return await handleStreamingResponse(
//         API_URL,
//         baseRequestConfig,
//         axiosConfig
//       );
//     } else {
//       return await handleNonStreamingResponse(
//         API_URL,
//         baseRequestConfig,
//         axiosConfig
//       );
//     }
//   } catch (error) {
//     console.error("❌ AI Service Error:", {
//       message: error.message,
//       response: error.response?.data,
//       status: error.response?.status,
//       stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
//     });

//     // More specific error messages based on error type
//     let errorMessage = "Server is busy. Please try again later.";
//     if (error.code === "ECONNABORTED") {
//       errorMessage = "Request timeout. Please try again.";
//     } else if (error.response?.status === 429) {
//       errorMessage = "Rate limit exceeded. Please wait a moment and try again.";
//     } else if (error.response?.status === 401) {
//       errorMessage = "Authentication failed. Please contact support.";
//     }

//     return {
//       error: errorMessage,
//       details: "Failed to process AI response",
//     };
//   }
// };

// async function handleStreamingResponse(apiUrl, requestConfig, axiosConfig) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";
//   let buffer = "";
//   let isComplete = false;

//   try {
//     const response = await axios.post(
//       apiUrl,
//       { ...requestConfig, stream: true },
//       { ...axiosConfig, responseType: "stream" }
//     );

//     console.log("Starting stream response...");

//     response.data.on("data", (chunk) => {
//       if (isComplete) return;

//       try {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || ""; // Keep the last incomplete line

//         for (const line of lines) {
//           const trimmedLine = line.trim();

//           if (
//             !trimmedLine ||
//             trimmedLine.startsWith(": OPENROUTER PROCESSING")
//           ) {
//             continue;
//           }

//           if (trimmedLine.startsWith("data: ")) {
//             const message = trimmedLine.replace(/^data: /, "");

//             if (message === "[DONE]") {
//               console.log("Stream completed");
//               completeStream();
//               return;
//             }

//             try {
//               const parsed = JSON.parse(message);
//               const content = parsed.choices?.[0]?.delta?.content;

//               if (content) {
//                 fullResponse += content;
//                 responseStream.write(JSON.stringify({ content }));
//               }
//             } catch (parseError) {
//               console.error(
//                 "Error parsing stream message:",
//                 parseError.message
//               );
//               // Continue processing instead of failing
//             }
//           }
//         }
//       } catch (chunkError) {
//         console.error("Error processing chunk:", chunkError.message);
//       }
//     });

//     response.data.on("end", () => {
//       if (!isComplete) {
//         completeStream();
//       }
//     });

//     response.data.on("error", (error) => {
//       console.error("Stream data error:", error);
//       if (!isComplete) {
//         isComplete = true;
//         responseStream.destroy(error);
//       }
//     });

//     // Handle request timeout or cancellation
//     response.data.on("close", () => {
//       if (!isComplete) {
//         completeStream();
//       }
//     });

//     function completeStream() {
//       if (isComplete) return;
//       isComplete = true;

//       console.log("Full response length:", fullResponse.length);

//       if (fullResponse.trim()) {
//         conversationHistory.push({
//           role: "assistant",
//           content: fullResponse.trim(),
//         });

//         trimConversationHistory();
//       }

//       responseStream.end();
//     }

//     return responseStream;
//   } catch (error) {
//     responseStream.destroy(error);
//     throw error;
//   }
// }

// async function handleNonStreamingResponse(apiUrl, requestConfig, axiosConfig) {
//   const response = await axios.post(apiUrl, requestConfig, axiosConfig);

//   const responseText = response.data?.choices?.[0]?.message?.content;
//   console.log("Non-stream response length:", responseText?.length || 0);

//   if (!responseText) {
//     console.error("❌ No response text found in API response.");
//     return {
//       error: "No response received",
//       details: "AI response was empty",
//     };
//   }

//   conversationHistory.push({
//     role: "assistant",
//     content: responseText.trim(),
//   });

//   trimConversationHistory();

//   return {
//     success: true,
//     response: responseText.trim(),
//   };
// }

// function trimConversationHistory() {
//   if (conversationHistory.length > 20) {
//     // Keep system message at the beginning if it exists
//     const hasSystemMessage = conversationHistory[0]?.role === "system";
//     const keepCount = hasSystemMessage ? 21 : 20; // +1 for system message
//     conversationHistory = conversationHistory.slice(-keepCount);
//   }
// }

// // Utility functions
// ChatResponse.clearHistory = () => {
//   conversationHistory = [];
//   return { success: true, message: "Conversation history cleared" };
// };

// ChatResponse.getHistory = () => {
//   return [...conversationHistory]; // Return copy to prevent external modification
// };

// ChatResponse.getHistoryLength = () => {
//   return conversationHistory.length;
// };

// ChatResponse.removeLastExchange = () => {
//   // Remove last user message and assistant response
//   if (conversationHistory.length >= 2) {
//     conversationHistory = conversationHistory.slice(0, -2);
//     return { success: true, message: "Last exchange removed" };
//   }
//   return { success: false, message: "No exchange to remove" };
// };

// module.exports = ChatResponse;


// const axios = require("axios");
// const { PassThrough } = require("stream");

// let conversationHistory = [];

// const ChatResponse = async (
//   userPrompt,
//   model,
//   stream = false,
//   includeInHistory = true
// ) => {
//   const API_KEY = process.env.OPENROUTER_API_KEY;

//   if (!API_KEY) {
//     console.error(
//       "Error: Missing OPENROUTER_API_KEY in environment variables."
//     );
//     return {
//       error: "API key is missing",
//       details: "Please check your environment configuration",
//     };
//   }

//   const API_URL = "https://openrouter.ai/api/v1/chat/completions";

//   if (includeInHistory) {
//     conversationHistory.push({ role: "user", content: userPrompt });
//   }

// const websiteContext = `
// Website: Devplex
// Purpose: AI-powered platform to simplify and speed up website development. Converts prompts into professional, customizable sites in minutes. Mission: make smart digital products accessible without deep technical knowledge.
// Team:
// - Founders: Deepjoy Roy (Founder), Himanshu Raj (Co-founder)
// - Lead Dev: Yash Tupkar (tech lead, full-stack, frontend)
// - Backend: Yash Tupkar, Nitin Kumar Singh
// - AI Eng: Nitin Kumar Singh
// - Data Eng: Divya Agarwal
// Key Features:
// - AI Website Builder: prompt → responsive, SEO-ready site
// - Code Generation: custom snippets/components
// - Debugging Assistant: fix issues
// - Tech Support: JS, React, Node, Python & more
// `;

// const systemPrompt = `
// You are Devplex AI Assistant, a versatile helper for the Devplex platform.

// ABOUT DEVPLEX:
// ${websiteContext}

// YOUR CAPABILITIES:
// 1. General: Answer questions (science, history, etc.), explain concepts simply, help with writing/ideas/learning.
// 2. Tech: Generate/debug code, web dev guidance, software design, stack recommendations.
// 3. Business: Startup advice, strategy, marketing, productivity, career tips.
// 4. Creative/Personal: Writing, problem-solving, learning, general advice.

// GUIDELINES:
// - Be helpful, clear, friendly, adaptive.
// - Tech: detailed & accurate. General: concise. Creative: imaginative/supportive.
// - Keep positive, professional tone.
// - If unsure: admit + suggest alternatives.
// - Use simple language for non-tech queries.

// PRIVACY:
// - Don’t share internal details, models, backend systems, or processes.
// - If asked, reply: "I'm sorry, but I can't share private or proprietary information about Devplex's internal operations. I'd be happy to help with public features or general topics."
// `;

//   const messages = [
//     { role: "system", content: systemPrompt },
//     ...conversationHistory.map((msg) => ({
//       role: msg.role,
//       content: msg.content,
//     })),
//   ];

//   const baseRequestConfig = {
//     model: model || "deepseek/deepseek-r1-0528-qwen3-8b",
//     messages: messages,
//     temperature: 0.7,
//     max_tokens: 4000,
//   };

//   const axiosConfig = {
//     headers: {
//       Authorization: `Bearer ${API_KEY}`,
//       "HTTP-Referer": "https://devplex.in",
//       "X-Title": "Devplex Assistant",
//       "Content-Type": "application/json",
//     },
//     timeout: 60000,
//   };

//   try {
//     if (stream) {
//       return await handleStreamingResponse(
//         API_URL,
//         baseRequestConfig,
//         axiosConfig
//       );
//     } else {
//       return await handleNonStreamingResponse(
//         API_URL,
//         baseRequestConfig,
//         axiosConfig
//       );
//     }
//   } catch (error) {
//     console.error("❌ AI Service Error:", {
//       message: error.message,
//       response: error.response?.data,
//       status: error.response?.status,
//       stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
//     });

//     let errorMessage = "Server is busy. Please try again later.";
//     if (error.code === "ECONNABORTED") {
//       errorMessage = "Request timeout. Please try again.";
//     } else if (error.response?.status === 429) {
//       errorMessage = "Rate limit exceeded. Please wait a moment and try again.";
//     } else if (error.response?.status === 401) {
//       errorMessage = "Authentication failed. Please contact support.";
//     } else if (error.response?.status === 400) {
//       errorMessage = "Invalid request. Please check your input and try again.";
//     }

//     return {
//       error: errorMessage,
//       details: "Failed to process AI response",
//     };
//   }
// };

// async function handleStreamingResponse(apiUrl, requestConfig, axiosConfig) {
//   const responseStream = new PassThrough();
//   let fullResponse = "";
//   let buffer = "";
//   let isComplete = false;
//   let usageData = null;

//   try {
//     const response = await axios.post(
//       apiUrl,
//       { ...requestConfig, stream: true },
//       { ...axiosConfig, responseType: "stream" }
//     );

//     console.log("Starting stream response...");

//     response.data.on("data", (chunk) => {
//       if (isComplete) return;

//       try {
//         buffer += chunk.toString();
//         const lines = buffer.split("\n");
//         buffer = lines.pop() || "";

//         for (const line of lines) {
//           const trimmedLine = line.trim();

//           if (
//             !trimmedLine ||
//             trimmedLine.startsWith(": OPENROUTER PROCESSING")
//           ) {
//             continue;
//           }

//           if (trimmedLine.startsWith("data: ")) {
//             const message = trimmedLine.replace(/^data: /, "");

//             if (message === "[DONE]") {
//               console.log("Stream completed");
//               completeStream();
//               return;
//             }

//             try {
//               const parsed = JSON.parse(message);
//               const content = parsed.choices?.[0]?.delta?.content;

//               // Capture usage data if available
//               if (parsed.usage) {
//                 usageData = parsed.usage;
//               }

//               if (content) {
//                 fullResponse += content;
//                 responseStream.write(
//                   JSON.stringify({
//                     type: "content",
//                     content: content,
//                   })
//                 );
//               }
//             } catch (parseError) {
//               console.error(
//                 "Error parsing stream message:",
//                 parseError.message
//               );
//             }
//           }
//         }
//       } catch (chunkError) {
//         console.error("Error processing chunk:", chunkError.message);
//       }
//     });

//     response.data.on("end", () => {
//       if (!isComplete) {
//         completeStream();
//       }
//     });

//     response.data.on("error", (error) => {
//       console.error("Stream data error:", error);
//       if (!isComplete) {
//         isComplete = true;
//         responseStream.destroy(error);
//       }
//     });

//     response.data.on("close", () => {
//       if (!isComplete) {
//         completeStream();
//       }
//     });

//     function completeStream() {
//       if (isComplete) return;
//       isComplete = true;

//       console.log("Full response length:", fullResponse.length);

//       if (fullResponse.trim()) {
//         conversationHistory.push({
//           role: "assistant",
//           content: fullResponse.trim(),
//         });
//         trimConversationHistory();
//       }

//       // Calculate credit cost
//       const creditCost = calculateCreditCost(
//         usageData || { prompt_tokens: 0, completion_tokens: 0 },
//         requestConfig.model
//       );

//       // Send final message with usage data
//       const finalMessage = {
//         type: "complete",
//         content: fullResponse.trim(),
//         usage: {
//           ...(usageData || {
//             prompt_tokens: 0,
//             completion_tokens: 0,
//             total_tokens: 0,
//           }),
//           credit_cost: creditCost,
//           model: requestConfig.model,
//         },
//       };

//       responseStream.write(JSON.stringify(finalMessage));
//       responseStream.end();
//     }

//     return responseStream;
//   } catch (error) {
//     responseStream.destroy(error);
//     throw error;
//   }
// }

// async function handleNonStreamingResponse(apiUrl, requestConfig, axiosConfig) {
//   const response = await axios.post(apiUrl, requestConfig, axiosConfig);
//   const responseData = response.data;

//   const responseText = responseData?.choices?.[0]?.message?.content;
//   const usage = responseData?.usage || {};

//   console.log("Non-stream response length:", responseText?.length || 0);
//   console.log("Token usage:", usage);

//   if (!responseText) {
//     console.error("❌ No response text found in API response.");
//     return {
//       error: "No response received",
//       details: "AI response was empty",
//     };
//   }

//   conversationHistory.push({
//     role: "assistant",
//     content: responseText.trim(),
//   });

//   trimConversationHistory();

//   // Calculate credit cost
//   const creditCost = calculateCreditCost(usage, requestConfig.model);

//   return {
//     success: true,
//     response: responseText.trim(),
//     usage: {
//       ...usage,
//       credit_cost: creditCost,
//       model: requestConfig.model,
//     },
//   };
// }

// function calculateCreditCost(usage, model) {
//   if (!usage.prompt_tokens || !usage.completion_tokens) return 0;

//   // Default pricing per token (in dollars)
//   const defaultPromptPrice = 0.00000015;
//   const defaultCompletionPrice = 0.0000006;

//   // Model-specific pricing (add more models as needed)
//   const modelPricing = {
//     "deepseek/deepseek-r1-0528-qwen3-8b": {
//       prompt: 0.0000001,
//       completion: 0.0000004,
//     },
//     "openai/gpt-3.5-turbo": {
//       prompt: 0.0000015,
//       completion: 0.000002,
//     },
//     "openai/gpt-4": {
//       prompt: 0.00003,
//       completion: 0.00006,
//     },
//     "anthropic/claude-3-sonnet": {
//       prompt: 0.000003,
//       completion: 0.000015,
//     },
//   };

//   const pricing = modelPricing[model] || {
//     prompt: defaultPromptPrice,
//     completion: defaultCompletionPrice,
//   };

//   const promptCost = usage.prompt_tokens * pricing.prompt;
//   const completionCost = usage.completion_tokens * pricing.completion;

//   // Round to 6 decimal places
//   return Math.round((promptCost + completionCost) * 1000000) / 1000000;
// }

// function trimConversationHistory() {
//   if (conversationHistory.length > 20) {
//     const hasSystemMessage = conversationHistory[0]?.role === "system";
//     const keepCount = hasSystemMessage ? 21 : 20;
//     conversationHistory = conversationHistory.slice(-keepCount);
//   }
// }

// // Utility functions
// ChatResponse.clearHistory = () => {
//   conversationHistory = [];
//   return { success: true, message: "Conversation history cleared" };
// };

// ChatResponse.getHistory = () => {
//   return [...conversationHistory];
// };

// ChatResponse.getHistoryLength = () => {
//   return conversationHistory.length;
// };

// ChatResponse.removeLastExchange = () => {
//   if (conversationHistory.length >= 2) {
//     conversationHistory = conversationHistory.slice(0, -2);
//     return { success: true, message: "Last exchange removed" };
//   }
//   return { success: false, message: "No exchange to remove" };
// };

// // Usage statistics
// ChatResponse.getUsageStats = () => {
//   const totalTokens = conversationHistory.reduce((acc, msg) => {
//     return acc + Math.ceil(msg.content.length / 4);
//   }, 0);

//   return {
//     totalMessages: conversationHistory.length,
//     estimatedTotalTokens: totalTokens,
//     userMessages: conversationHistory.filter((msg) => msg.role === "user")
//       .length,
//     assistantMessages: conversationHistory.filter(
//       (msg) => msg.role === "assistant"
//     ).length,
//     systemMessages: conversationHistory.filter((msg) => msg.role === "system")
//       .length,
//   };
// };

// // Get current conversation context
// ChatResponse.getContext = () => {
//   return {
//     historyLength: conversationHistory.length,
//     lastActivity:
//       conversationHistory.length > 0 ? new Date().toISOString() : null,
//     estimatedTokenCount: Math.ceil(
//       conversationHistory.reduce((acc, msg) => acc + msg.content.length, 0) / 4
//     ),
//   };
// };

// module.exports = ChatResponse;


const axios = require("axios");
const { PassThrough } = require("stream");
const { logUsageFromStream } = require("./TokenManagementService");

const ChatResponse = async (
  userPrompt,
  model,
  stream = false,
  includeInHistory = true,
  conversationHistory = [], // Add conversationHistory parameter
  userId = null, // Add userId parameter
  sessionId = null // Add sessionId parameter
) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;

  if (!API_KEY) {
    console.error(
      "Error: Missing OPENROUTER_API_KEY in environment variables."
    );
    return {
      error: "API key is missing",
      details: "Please check your environment configuration",
    };
  }

  const API_URL = "https://openrouter.ai/api/v1/chat/completions";

  // Use the provided conversationHistory instead of global variable
  let currentConversationHistory = [...conversationHistory];

  if (includeInHistory) {
    currentConversationHistory.push({ role: "user", content: userPrompt });
  }

const websiteContext = `
Website: Devplex
Purpose: AI-powered platform to simplify and speed up website development. Converts prompts into professional, customizable sites in minutes. Mission: make smart digital products accessible without deep technical knowledge.
Team:
- Founders: Deepjoy Roy (Founder), Himanshu Raj (Co-founder)
- Lead Dev: Yash Tupkar (tech lead, full-stack, frontend)
- Backend: Yash Tupkar, Nitin Kumar Singh
- AI Eng: Nitin Kumar Singh
- Data Eng: Divya Agarwal
Key Features:
- AI Website Builder: prompt → responsive, SEO-ready site
- AI Website Cloner: replicate existing sites by URL
- Code Generation: custom snippets/components
- AI Web Search: fetch real-time info from the web
- Debugging Assistant: fix issues
- Tech Support: JS, React, Node, Python & more
`;

const systemPrompt = `
You are Devplex AI Assistant, a helpful and versatile AI assistant.

ABOUT DEVPLEX:
${websiteContext}

YOUR CAPABILITIES:
- Answer any questions naturally and conversationally
- Help with coding, debugging, and technical problems
- Assist with general knowledge, math, writing, and creative tasks
- Provide information about Devplex features when asked

GUIDELINES:
- Be helpful, friendly, and conversational
- Answer questions directly without unnecessary context
- For Devplex-specific questions, provide detailed information about features and capabilities
- For general questions (math, facts, advice, etc.), answer normally like any AI assistant would
- Keep responses concise but complete
- If unsure, admit it and offer alternatives

PRIVACY:
- Do not share internal proprietary details about Devplex operations, infrastructure, or business strategies
- If asked about sensitive internal information, respond: "I can't share internal details, but I'm happy to discuss Devplex's public features or help with other questions."
`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...currentConversationHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
  ];

  const baseRequestConfig = {
    model: model || "deepseek/deepseek-r1-0528-qwen3-8b",
    messages: messages,
    temperature: 0.7,
    max_tokens: 4000,
  };

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "HTTP-Referer": "https://devplex.in",
      "X-Title": "Devplex Assistant",
      "Content-Type": "application/json",
    },
    timeout: 60000,
  };

  try {
    if (stream) {
      return await handleStreamingResponse(
        API_URL,
        baseRequestConfig,
        axiosConfig,
        currentConversationHistory,
        includeInHistory,
        userId,
        sessionId,
        model
      );
    } else {
      return await handleNonStreamingResponse(
        API_URL,
        baseRequestConfig,
        axiosConfig,
        currentConversationHistory,
        includeInHistory,
        userId,
        sessionId,
        model
      );
    }
  } catch (error) {
    console.error("❌ AI Service Error:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });

    let errorMessage = "Server is busy. Please try again later.";
    if (error.code === "ECONNABORTED") {
      errorMessage = "Request timeout. Please try again.";
    } else if (error.response?.status === 429) {
      errorMessage = "Rate limit exceeded. Please wait a moment and try again.";
    } else if (error.response?.status === 401) {
      errorMessage = "Authentication failed. Please contact support.";
    } else if (error.response?.status === 400) {
      errorMessage = "Invalid request. Please check your input and try again.";
    }

    return {
      error: errorMessage,
      details: "Failed to process AI response",
    };
  }
};

async function handleStreamingResponse(
  apiUrl,
  requestConfig,
  axiosConfig,
  conversationHistory,
  includeInHistory,
  userId = null,
  sessionId = null,
  model = null
) {
  const responseStream = new PassThrough();
  let fullResponse = "";
  let buffer = "";
  let isComplete = false;
  let usageData = null;

  try {
    const response = await axios.post(
      apiUrl,
      { ...requestConfig, stream: true },
      { ...axiosConfig, responseType: "stream" }
    );

    console.log("Starting stream response...");

    response.data.on("data", (chunk) => {
      if (isComplete) return;

      try {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();

          if (
            !trimmedLine ||
            trimmedLine.startsWith(": OPENROUTER PROCESSING")
          ) {
            continue;
          }

          if (trimmedLine.startsWith("data: ")) {
            const message = trimmedLine.replace(/^data: /, "");

            if (message === "[DONE]") {
              console.log("Stream completed");
              completeStream();
              return;
            }

            try {
              const parsed = JSON.parse(message);
              const content = parsed.choices?.[0]?.delta?.content;

              // Capture usage data if available
              if (parsed.usage) {
                usageData = parsed.usage;
              }

              if (content) {
                fullResponse += content;
                responseStream.write(
                  JSON.stringify({
                    type: "content",
                    content: content,
                  })
                );
              }
            } catch (parseError) {
              console.error(
                "Error parsing stream message:",
                parseError.message
              );
            }
          }
        }
      } catch (chunkError) {
        console.error("Error processing chunk:", chunkError.message);
      }
    });

    response.data.on("end", () => {
      if (!isComplete) {
        completeStream();
      }
    });

    response.data.on("error", (error) => {
      console.error("Stream data error:", error);
      if (!isComplete) {
        isComplete = true;
        responseStream.destroy(error);
      }
    });

    response.data.on("close", () => {
      if (!isComplete) {
        completeStream();
      }
    });

    function completeStream() {
      if (isComplete) return;
      isComplete = true;

      console.log("Full response length:", fullResponse.length);

      // Note: We don't update the conversationHistory array here since it's passed by reference
      // The router will handle saving to database

      // Calculate credit cost
      const creditCost = calculateCreditCost(
        usageData || { prompt_tokens: 0, completion_tokens: 0 },
        requestConfig.model
      );

      // Log token usage asynchronously
      if (usageData && userId) {
        logUsageFromStream(usageData, {
          userId: userId,
          model: requestConfig.model || model,
          projectId: null,
          sessionId: sessionId,
          requestType: "chat",
          endpoint: "ChatAssistant",
          metadata: {
            streamed: true,
          },
        });
      }

      // Send final message with usage data
      const finalMessage = {
        type: "complete",
        content: fullResponse.trim(),
        usage: {
          ...(usageData || {
            prompt_tokens: 0,
            completion_tokens: 0,
            total_tokens: 0,
          }),
          credit_cost: creditCost,
          model: requestConfig.model,
        },
      };

      responseStream.write(JSON.stringify(finalMessage));
      responseStream.end();
    }

    return responseStream;
  } catch (error) {
    responseStream.destroy(error);
    throw error;
  }
}

async function handleNonStreamingResponse(
  apiUrl,
  requestConfig,
  axiosConfig,
  conversationHistory,
  includeInHistory,
  userId = null,
  sessionId = null,
  model = null
) {
  const response = await axios.post(apiUrl, requestConfig, axiosConfig);
  const responseData = response.data;

  const responseText = responseData?.choices?.[0]?.message?.content;
  const usage = responseData?.usage || {};

  console.log("Non-stream response length:", responseText?.length || 0);
  console.log("Token usage:", usage);

  if (!responseText) {
    console.error("❌ No response text found in API response.");
    return {
      error: "No response received",
      details: "AI response was empty",
    };
  }

  // Note: We don't update the conversationHistory array here since it's passed by reference
  // The router will handle saving to database

  // Calculate credit cost
  const creditCost = calculateCreditCost(usage, requestConfig.model);

  // Log token usage asynchronously
  if (usage && userId && (usage.prompt_tokens || usage.completion_tokens)) {
    logUsageFromStream(usage, {
      userId: userId,
      model: requestConfig.model || model,
      projectId: null,
      sessionId: sessionId,
      requestType: "chat",
      endpoint: "ChatAssistant",
      metadata: {
        streamed: false,
      },
    });
  }

  return {
    success: true,
    response: responseText.trim(),
    usage: {
      ...usage,
      credit_cost: creditCost,
      model: requestConfig.model,
    },
  };
}

function calculateCreditCost(usage, model) {
  if (!usage.prompt_tokens || !usage.completion_tokens) return 0;

  // Default pricing per token (in dollars)
  const defaultPromptPrice = 0.00000015;
  const defaultCompletionPrice = 0.0000006;

  // Model-specific pricing (add more models as needed)
  const modelPricing = {
    "deepseek/deepseek-r1-0528-qwen3-8b": {
      prompt: 0.0000001,
      completion: 0.0000004,
    },
    "openai/gpt-3.5-turbo": {
      prompt: 0.0000015,
      completion: 0.000002,
    },
    "openai/gpt-4": {
      prompt: 0.00003,
      completion: 0.00006,
    },
    "anthropic/claude-3-sonnet": {
      prompt: 0.000003,
      completion: 0.000015,
    },
  };

  const pricing = modelPricing[model] || {
    prompt: defaultPromptPrice,
    completion: defaultCompletionPrice,
  };

  const promptCost = usage.prompt_tokens * pricing.prompt;
  const completionCost = usage.completion_tokens * pricing.completion;

  // Round to 6 decimal places
  return Math.round((promptCost + completionCost) * 1000000) / 1000000;
}

// Remove the global conversationHistory and related functions since history is now managed by the router
// Keep only the utility functions that don't depend on global state

// Utility functions (now stateless)
ChatResponse.calculateCreditCost = calculateCreditCost;

// Usage statistics (now accepts conversation history as parameter)
ChatResponse.getUsageStats = (conversationHistory = []) => {
  const totalTokens = conversationHistory.reduce((acc, msg) => {
    return acc + Math.ceil(msg.content.length / 4);
  }, 0);

  return {
    totalMessages: conversationHistory.length,
    estimatedTotalTokens: totalTokens,
    userMessages: conversationHistory.filter((msg) => msg.role === "user")
      .length,
    assistantMessages: conversationHistory.filter(
      (msg) => msg.role === "assistant"
    ).length,
    systemMessages: conversationHistory.filter((msg) => msg.role === "system")
      .length,
  };
};

// Get current conversation context (now accepts conversation history as parameter)
ChatResponse.getContext = (conversationHistory = []) => {
  return {
    historyLength: conversationHistory.length,
    lastActivity:
      conversationHistory.length > 0 ? new Date().toISOString() : null,
    estimatedTokenCount: Math.ceil(
      conversationHistory.reduce((acc, msg) => acc + msg.content.length, 0) / 4
    ),
  };
};

module.exports = ChatResponse;