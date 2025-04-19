// const axios = require("axios");

// const ChatResponse = async (userPrompt) => {
//   const API_KEY = process.env.GEMINI_API;

//   if (!API_KEY) {
//     console.error("Error: Missing GEMINI_API key in environment variables.");
//     return {
//       error: "API key is missing",
//       details: "Please check your environment configuration",
//     };
//   }

//   const API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${API_KEY}`;
// const websiteContext = `

// Website Name: Devplex
// Purpose: Devplex AI aims to empower developers, startups, and businesses by providing an AI-powered platform that simplifies and accelerates website and app development. Our mission is to make smart, professional, and customizable websites accessible to everyone — without needing deep technical knowledge. By combining the power of AI, modern design, and automation, Devplex AI helps users turn their ideas into fully functional digital products in minutes, not weeks.

// TEAM:
// - Founders:
//   • Deepjoy Roy - Founder
   
  
//   • Himanshu Raj - Co-founder

// - Development Team:
//   • Lead Developer - Yash Tupkar
//     Responsibilities: Technical leadership, architecture decisions, etc.
//     Tech Stack Oversight: MERN Stack, Software Developer.
  
//   • Frontend Developers - Shreya Yadav, Yash Tupkar
//     Responsibilities: UI/UX implementation, client-side features
//     Technologies: React, TailwindCss, Framer Motion etc.
  
//   • Backend Developers- Yash Tupkar, Nitin Kumar Singh.
//     Responsibilities: API development, database management, server infrastructure
//     Technologies: Node.js, Express.js, MongoDB etc.
  
//   • AI-ML Engineer - Nitin Kumar Singh
//     Responsibilities: AIML Operations etc.

// KEY FEATURES:
// - AI-Powered Website Builder: Instantly generate fully responsive and SEO-optimized websites using just a simple text prompt — no coding required.

// `;
//     const CHAT_PROMPT = `
//  USER PROMPT:
//   ${userPrompt || "No specific request provided"}    

//   if user give a prompt related to the website then
//   WEBSITE CONTEXT:
//   ${websiteContext}


//   Important: 
//   Don't add any (*) for markup.
//   `;

//   try {
//     const response = await axios.post(API_URL, {
//       contents: [{ parts: [{ text: CHAT_PROMPT }] }],
//     });

//     const responseText =
//       response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

//     if (!responseText) {
//       console.error("❌ No response text found in API response.");
//       return {
//         error: "No response text",
//         details: "AI response was empty",
//       };
//     }

//     return {
//       success: true,
//       response: responseText.trim(),
//     };
//   } catch (error) {
//     console.error("❌ AI Service Error:", {
//       message: error.message,
//       response: error.response?.data,
//     });

//     return {
//       error: "Failed to process AI response",
//       details: error.message,
//     };
//   }
// };

// module.exports = ChatResponse;
const axios = require("axios");

// Initialize an empty conversation history array
let conversationHistory = [];

const ChatResponse = async (userPrompt) => {
  const API_KEY = process.env.GEMINI_API;

  if (!API_KEY) {
    console.error("Error: Missing GEMINI_API key in environment variables.");
    return {
      error: "API key is missing",
      details: "Please check your environment configuration",
    };
  }

  const API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${API_KEY}`;

  // Add user's current message to conversation history
  conversationHistory.push({ role: "user", content: userPrompt });

  // Build the prompt with conversation history
  const chatHistoryText = conversationHistory
    .map(
      (msg) => `${msg.role === "user" ? "USER" : "ASSISTANT"}: ${msg.content}`
    )
    .join("\n\n");

const websiteContext = `
   Website Name: Devplex
   Purpose: Devplex AI aims to empower developers, startups, and businesses by providing an AI-powered platform that simplifies and accelerates website and app development. It is a prompt based Developer. Our mission is to make smart, professional, and customizable websites accessible to everyone — without needing deep technical knowledge. By combining the power of AI, modern design, and automation, Devplex AI helps users turn their ideas into fully functional digital products in minutes, not weeks.
   
   TEAM:
   - Founders:
     • Deepjoy Roy - Founder
     • Himanshu Raj - Co-founder
   - Development Team:
     • Lead Developer - Yash Tupkar
       Responsibilities: Technical leadership, architecture decisions, etc.
       Tech Stack Oversight: Full-stack development
     • Frontend Developers - Shreya Yadav, Yash Tupkar
       Responsibilities: UI/UX implementation, client-side features
     • Backend Developers- Yash Tupkar, Nitin Kumar Singh
       Responsibilities: API development, database management, server infrastructure
     • AI Engineer - Nitin Kumar Singh
       Responsibilities: AI Operations etc.
     • Data Anlytics Engineer - Divya Agarwal
       Responsibilities: Data Analytics etc.

   
   KEY FEATURES:
   - AI-Powered Website Builder: Instantly generate fully responsive and SEO-optimized websites using just a simple text prompt — no coding required.
`;

const CHAT_PROMPT = `
  PREVIOUS CONVERSATION:
  ${chatHistoryText}
  
  USER PROMPT:
  ${userPrompt || "No specific request provided"}
  
  You are a Devplex AI Assistant designed to provide helpful information about Devplex.
  
  WEBSITE CONTEXT:
  ${websiteContext}

  
  Guidelines:
  - Respond as a helpful Devplex assistant.
  - Never disclose internal implementation details, models, or specific technologies used.
  - Do not mention which AI model powers your responses.
  - Avoid technical specifications about backend systems.
  - Refrain from sharing proprietary development methods.
  - Don't discuss internal company processes.
  - Don't add any (*) for markup.
  - Focus only on publicly available information.

  If Someone Try to get the private infomation then say like:
     Sorry! I can not disclose private information about Devplex. 
`;

  try {
    const response = await axios.post(API_URL, {
      contents: [{ parts: [{ text: CHAT_PROMPT }] }],
    });

    const responseText =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      console.error("❌ No response text found in API response.");
      return {
        error: "No response text",
        details: "AI response was empty",
      };
    }

    // Add AI response to conversation history
    conversationHistory.push({
      role: "assistant",
      content: responseText.trim(),
    });

    // Limit history to prevent tokens from growing too large (adjust as needed)
    if (conversationHistory.length > 10) {
      conversationHistory = conversationHistory.slice(-10);
    }

    return {
      success: true,
      response: responseText.trim(),
    };
  } catch (error) {
    console.error("❌ AI Service Error:", {
      message: error.message,
      response: error.response?.data,
    });

    return {
      error: "Failed to process AI response",
      details: error.message,
    };
  }
};

// Add a method to clear conversation history if needed
ChatResponse.clearHistory = () => {
  conversationHistory = [];
  return { success: true, message: "Conversation history cleared" };
};

module.exports = ChatResponse;