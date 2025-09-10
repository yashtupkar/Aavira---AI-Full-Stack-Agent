const axios = require("axios");
const { PassThrough } = require("stream");

let conversationHistory = [];

const ChatResponse = async (userPrompt, stream = false) => {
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

  conversationHistory.push({ role: "user", content: userPrompt });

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
      • Data Analytics Engineer - Divya Agarwal
        Responsibilities: Data Analytics etc.
    
    KEY FEATURES:
    - AI-Powered Website Builder: Instantly generate fully responsive and SEO-optimized websites using just a simple text prompt — no coding required.
    - Code Generation: Create custom code snippets and components based on user requirements.
    - Debugging Assistant: Help identify and fix issues in user-provided code.
    - Tech Stack Support: JavaScript, React, Node.js, Python, and other popular frameworks.
  `;

  const systemPrompt = `
    You are Devplex AI Assistant, a helpful and knowledgeable virtual assistant for the Devplex platform. You can answer questions about Devplex, help with coding questions, generate code samples, and debug issues.
    
    WEBSITE CONTEXT:
    ${websiteContext}
    
    Instructions:
    1. If the user asks about Devplex features, services, or team, respond with relevant information from the context.
    2. If the user needs coding help or debugging:
       - Analyze their code carefully
       - Identify potential issues
       - Provide clear explanations and solutions
       - Include working code examples when appropriate
    3. If the user requests code generation:
       - Ask clarifying questions if needed
       - Create well-structured, commented code that meets their requirements
       - Explain key components of the code
    4. Keep responses conversational, friendly, and solution-oriented.
    5. For technical questions outside Devplex's scope, provide helpful general guidance.
    
    Privacy Guidelines:
    - Never disclose internal implementation details, models, or specific technologies used.
    - Do not mention which AI model powers your responses.
    - Avoid technical specifications about backend systems.
    - Refrain from sharing proprietary development methods.
    - Don't discuss internal company processes.
    - Don't add any (*) for markup.
    - Focus only on publicly available information.
    
    If someone tries to extract private information, respond with:
    "Sorry, I can't disclose private information about Devplex. How else can I help you with your development needs?"
  `;

  const messages = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...conversationHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
  ];

  try {
    if (stream) {
      // Create a stream for SSE
      const stream = new PassThrough();

      const response = await axios.post(
        API_URL,
        {
          model: "deepseek/deepseek-chat-v3.1:free",
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000,
          stream: true, // Enable streaming from the API
        },
        {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
            "HTTP-Referer": "https://devplex.ai",
            "X-Title": "Devplex AI Assistant",
            "Content-Type": "application/json",
          },
          responseType: "stream",
        }
      );

      let fullResponse = "";
      response.data.on("data", (chunk) => {
        const lines = chunk
          .toString()
          .split("\n")
          .filter((line) => line.trim() !== "");
        for (const line of lines) {
          const message = line.replace(/^data: /, "");
          if (message === "[DONE]") {
            stream.end();
          } else {
            try {
              const parsed = JSON.parse(message);
              if (
                parsed.choices &&
                parsed.choices[0].delta &&
                parsed.choices[0].delta.content
              ) {
                const content = parsed.choices[0].delta.content;
                fullResponse += content;
                stream.write(`data: ${JSON.stringify({ content })}\n\n`);
              }
            } catch (error) {
              console.error("Error parsing message:", error);
            }
          }
        }
      });

      response.data.on("end", () => {
        conversationHistory.push({
          role: "assistant",
          content: fullResponse.trim(),
        });

        if (conversationHistory.length > 10) {
          conversationHistory = conversationHistory.slice(-10);
        }
      });

      return stream;
    } else {
      // Regular non-streaming response
      const response = await axios.post(
        API_URL,
        {
          model: "deepseek/deepseek-r1:free",
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000,
        },
        {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
            "HTTP-Referer": "https://devplex.ai",
            "X-Title": "Devplex AI Assistant",
            "Content-Type": "application/json",
          },
        }
      );

      const responseText = response.data?.choices?.[0]?.message?.content;

      if (!responseText) {
        console.error("❌ No response text found in API response.");
        return {
          error: "No response text",
          details: "AI response was empty",
        };
      }

      conversationHistory.push({
        role: "assistant",
        content: responseText.trim(),
      });

      if (conversationHistory.length > 10) {
        conversationHistory = conversationHistory.slice(-10);
      }

      return {
        success: true,
        response: responseText.trim(),
      };
    }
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

ChatResponse.clearHistory = () => {
  conversationHistory = [];
  return { success: true, message: "Conversation history cleared" };
};

module.exports = ChatResponse;