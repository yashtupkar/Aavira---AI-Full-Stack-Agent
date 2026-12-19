const axios = require("axios");
const { PassThrough } = require("stream");
const { logUsageFromStream } = require("./TokenManagementService");
const { DEFAULT_MODELS, resolveModelId } = require("../config/models");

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

  const resolvedModel = resolveModelId(model) || DEFAULT_MODELS.chatAssistant;

  const baseRequestConfig = {
    model: resolvedModel,
    messages: messages,
    temperature: 0.7,
    max_tokens: 4000,
    // Enable usage accounting to get real cost from OpenRouter
    usage: { include: true },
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
    } else if (error.response?.status === 404) {
      errorMessage = "Selected AI model is unavailable. Please switch models and try again.";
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

      console.log("Complete Usage Data:", usageData);

      // Log token usage asynchronously
      // if (usageData && userId) {
      //   logUsageFromStream(usageData, {
      //     userId: userId,
      //     model: requestConfig.model || model,
      //     projectId: null,
      //     sessionId: sessionId,
      //     requestType: "chat",
      //     endpoint: "ChatAssistant",
      //     metadata: {
      //       streamed: true,
      //     },
      //   });
      // }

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
          model: requestConfig.model,
        },
      };

      responseStream.write(JSON.stringify(finalMessage));
      responseStream.end();
    }

    return responseStream;
  } catch (error) {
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
  console.log("Complete Usage Data:", usage);

  if (!responseText) {
    console.error("❌ No response text found in API response.");
    return {
      error: "No response received",
      details: "AI response was empty",
    };
  }

  // Note: We don't update the conversationHistory array here since it's passed by reference
  // The router will handle saving to database

  // Log token usage asynchronously
  // if (usage && userId && (usage.prompt_tokens || usage.completion_tokens)) {
  //   logUsageFromStream(usage, {
  //     userId: userId,
  //     model: requestConfig.model || model,
  //     projectId: null,
  //     sessionId: sessionId,
  //     requestType: "chat",
  //     endpoint: "ChatAssistant",
  //     metadata: {
  //       streamed: false,
  //     },
  //   });
  // }

  return {
    success: true,
    response: responseText.trim(),
    usage: {
      ...usage,
      model: requestConfig.model,
    },
  };
}

// Remove the global conversationHistory and related functions since history is now managed by the router
// Keep only the utility functions that don't depend on global state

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
