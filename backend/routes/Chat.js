const express = require("express");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const { v4: uuidv4 } = require("uuid");
const  generateCodeFromAI  = require("../services/ClaudeService");
const generateCodeFromGemini = require("../services/geminiService");
const mongoose = require("mongoose");
const User = require("../models/User");
const enhanceGeneratedCode = require("../services/CodeEnhancer");
const ChatResponse = require("../services/ChatAssistant");


const router = express.Router();

router.post("/start-chat", async (req, res) => {
  try {
    const { userId, prompt } = req.body;

    // Validate input
    if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
      return res.status(400).json({
        error: "Invalid prompt",
        details: "Prompt must be a non-empty string",
        code: "INVALID_PROMPT",
      });
    }

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        error: "Invalid user ID",
        details: "Must provide a valid MongoDB ObjectId",
        code: "INVALID_USER_ID",
      });
    }
   
const sessionId = uuidv4();
    
    let aiResponse,
      aiError = null;

    // try {
    //   aiResponse = await generateCodeFromAI(prompt);

    //   if (!aiResponse) {
    //     console.log("gemini service activated");
    //      aiResponse = await generateCodeFromGemini(prompt);
    //   }

    //   if (!aiResponse || !aiResponse.files || !aiResponse.projectTitle) {
    //     aiError = new Error("Incomplete AI response");
    //     aiError.code = "AI_INCOMPLETE_RESPONSE";
    //     throw aiError;
    //   }
    // } catch (error) {
    //   console.error("AI Service Error:", {
    //     message: error.message,
    //     stack: error.stack,
    //     code: error.code || "UNKNOWN_AI_ERROR",
    //   });
    //   aiError = error;
    // }

try {
  try {
    aiResponse = await generateCodeFromAI(prompt); // Attempts to use Claude

    // Check if the response contains an error object from our function
    if (aiResponse && aiResponse.error) {
      // This means the generateCodeFromAI function returned an error object
      if (
        aiResponse.code === "HTTP_401" ||
        (aiResponse.details && aiResponse.details.includes("401")) ||
        aiResponse.apiErrorDetails?.error?.code === 401
      ) {
        console.log(
          "Claude API authentication failed, falling back to Gemini:",
          aiResponse.details
        );
        aiResponse = await generateCodeFromGemini(prompt);
      } else {
        // For other errors returned by the function, create a proper error object
        const funcError = new Error(aiResponse.details || aiResponse.error);
        funcError.code = aiResponse.code;
        funcError.details = aiResponse;
        throw funcError;
      }
    }
  } catch (claudeError) {
    // This handles errors thrown during the API call or those we threw above
    if (
      claudeError.response?.error?.code === 401 ||
      claudeError.response?.status === 401 ||
      claudeError.message?.includes("401") ||
      claudeError.code === "HTTP_401"
    ) {
      console.log(
        "Claude API authentication failed, falling back to Gemini:",
        claudeError.response?.error?.message || claudeError.message
      );
      aiResponse = await generateCodeFromGemini(prompt);
    } else {
      // If it's a different type of error with Claude, re-throw it
      throw claudeError;
    }
  }

  // Validate the response regardless of which service provided it
  if (!aiResponse || !aiResponse.files || !aiResponse.projectTitle) {
    aiError = new Error("Incomplete AI response");
    aiError.code = "AI_INCOMPLETE_RESPONSE";
    throw aiError;
  }
} catch (error) {
  console.error("AI Service Error:", {
    message: error.message,
    stack: error.stack,
    code: error.code || "UNKNOWN_AI_ERROR",
    response: error.response?.error || error.response || error.details,
  });
  aiError = error;
}
    const messages = [
      { role: "user", content: prompt },
      {
        role: "assistant",
        content: aiError ? `Error: ${aiError.message}` : aiResponse.response,
        updates: aiError ? "No updates generated" : aiResponse.updates,
      },
    ];

    const chatData = {
      userId: new mongoose.Types.ObjectId(userId),
      sessionId,
      messages,
      metadata: {
        aiError: aiError
          ? {
              message: aiError.message,
              code: aiError.code,
              timestamp: new Date(),
            }
          : null,
        aiSuccess: !aiError,
      },
    };

    const [savedChat, savedProject] = await Promise.all([
      Chat.create(chatData),
      !aiError
        ? Project.create({
            sessionId,
            userId: new mongoose.Types.ObjectId(userId),
            response: aiResponse.response,
            updates: aiResponse.updates,
            projectTitle: aiResponse.projectTitle,
            explanation: aiResponse.explanation || "No explanation provided",
            files: Object.entries(aiResponse.files || {}).map(
              ([filename, file]) => ({
                filename,
                code: file.code || "",
              })
            ),
          })
        : null,
    ]);

    await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          chats: savedChat._id,
          ...(savedProject && { projects: savedProject._id }),
        },
      },
      { new: true }
    );

    return res.status(201).json({
      success: true,
      sessionId: savedChat.sessionId,
      messages: savedChat.messages.map(({ role, content, timestamp }) => ({
        role,
        content,
        timestamp,
      })),
      createdAt: savedChat.createdAt,
      status: aiError ? "partial_success" : "complete_success",
      error: aiError
        ? { message: aiError.message, code: aiError.code, retrySuggested: true }
        : null,
      project: savedProject
        ? {
            id: savedProject._id,
            title: savedProject.projectTitle,
            files: savedProject.files.map((file) => file.filename),
          }
        : null,
    });
  } catch (error) {
    console.error("Chat Endpoint Error:", {
      name: error.name,
      message: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });

    return res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
      ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
  }
});

// router.post("/start-chat", async (req, res) => {
//   const startTime = Date.now();

//   try {
//     const { userId, prompt } = req.body;

//     // Enhanced input validation with detailed error messages
//     const validationErrors = [];

//     if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
//       validationErrors.push("Prompt must be a non-empty string");
//     }

//     if (prompt && prompt.length > 10000) {
//       validationErrors.push("Prompt must be less than 10,000 characters");
//     }

//     if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
//       validationErrors.push("Must provide a valid MongoDB ObjectId for userId");
//     }

//     if (validationErrors.length > 0) {
//       return res.status(400).json({
//         success: false,
//         error: "Validation failed",
//         details: validationErrors,
//         code: "VALIDATION_ERROR",
//       });
//     }

//     // Verify user exists
//     const userExists = await User.findById(userId).select("_id");
//     if (!userExists) {
//       return res.status(404).json({
//         success: false,
//         error: "User not found",
//         details: "The specified user ID does not exist",
//         code: "USER_NOT_FOUND",
//       });
//     }

//     const sessionId = uuidv4();
//     let aiResponse = null;
//     let aiError = null;
//     let serviceUsed = null;

//     // Prepare options for the enhanced generateCodeFromAI function
//     const aiOptions = {
//       model: "anthropic/claude-3.7-sonnet",
//       temperature: 0.7,
//       maxRetries: 3,
//       timeout: 60000,
//       projectType: "React",
//       framework: "Vite",
//     };

//     // Enhanced AI service handling with better fallback logic
//     try {
//       console.log(`🚀 Starting AI code generation for session ${sessionId}`);

//       // Try Claude first with enhanced service
//       try {
//         console.log("🤖 Attempting code generation with Claude...");
//         aiResponse = await generateCodeFromAI(prompt, aiOptions);

//         // Check if the enhanced service returned success: false
//         if (aiResponse && !aiResponse.success) {
//           // Handle specific error codes for fallback decision
//           if (
//             aiResponse.code === "HTTP_401" ||
//             aiResponse.code === "MISSING_API_KEY" ||
//             (aiResponse.details && aiResponse.details.includes("401")) ||
//             aiResponse.apiErrorDetails?.error?.code === 401
//           ) {
//             console.log(
//               "🔄 Claude authentication failed, falling back to Gemini"
//             );
//             throw new Error("Claude authentication failed");
//           } else if (
//             aiResponse.code === "HTTP_429" ||
//             aiResponse.code === "RATE_LIMITED"
//           ) {
//             console.log("🔄 Claude rate limited, falling back to Gemini");
//             throw new Error("Claude rate limited");
//           } else if (
//             aiResponse.code === "PARSE_ERROR" ||
//             aiResponse.code === "EMPTY_RESPONSE"
//           ) {
//             console.log(
//               "🔄 Claude response parsing failed, falling back to Gemini"
//             );
//             throw new Error("Claude response invalid");
//           } else {
//             // For other errors, don't fallback - return the error
//             const funcError = new Error(aiResponse.error || aiResponse.details);
//             funcError.code = aiResponse.code;
//             funcError.details = aiResponse;
//             funcError.service = "claude";
//             throw funcError;
//           }
//         }

//         serviceUsed = "claude";
//         console.log("✅ Claude code generation successful");
//       } catch (claudeError) {
//         console.log(`⚠️ Claude failed: ${claudeError.message}`);

//         // Only fallback for specific error types
//         const shouldFallback =
//           claudeError.message?.includes("authentication") ||
//           claudeError.message?.includes("401") ||
//           claudeError.message?.includes("rate limited") ||
//           claudeError.message?.includes("429") ||
//           claudeError.message?.includes("response invalid") ||
//           claudeError.response?.status === 401 ||
//           claudeError.response?.status === 429 ||
//           claudeError.code === "HTTP_401" ||
//           claudeError.code === "HTTP_429";

//         if (shouldFallback) {
//           console.log("🔄 Falling back to Gemini service...");
//           try {
//             aiResponse = await generateCodeFromGemini(prompt);
//             serviceUsed = "gemini";
//             console.log("✅ Gemini code generation successful");
//           } catch (geminiError) {
//             console.error("❌ Gemini also failed:", geminiError.message);
//             throw geminiError;
//           }
//         } else {
//           // Don't fallback, re-throw the error
//           throw claudeError;
//         }
//       }

//       // Enhanced response validation
//       if (!aiResponse) {
//         throw new Error("No response received from AI service");
//       }

//       // For enhanced Claude service responses
//       if (aiResponse.success === false) {
//         const error = new Error(
//           aiResponse.error || "AI service returned error"
//         );
//         error.code = aiResponse.code || "AI_SERVICE_ERROR";
//         error.details = aiResponse;
//         error.service = serviceUsed;
//         throw error;
//       }

//       // Validate response structure (works for both old and new format)
//       const requiredFields = ["files", "projectTitle"];
//       const missingFields = requiredFields.filter(
//         (field) => !aiResponse[field]
//       );

//       if (missingFields.length > 0) {
//         throw new Error(
//           `Incomplete AI response: missing ${missingFields.join(", ")}`
//         );
//       }

//       // Validate files structure
//       if (!aiResponse.files || typeof aiResponse.files !== "object") {
//         throw new Error("Invalid files structure in AI response");
//       }

//       const fileCount = Object.keys(aiResponse.files).length;
//       if (fileCount === 0) {
//         throw new Error("AI response contains no files");
//       }

//       console.log(
//         `✅ AI generation completed: ${fileCount} files generated using ${serviceUsed}`
//       );
//     } catch (error) {
//       console.error("❌ AI Service Error:", {
//         message: error.message,
//         code: error.code || "UNKNOWN_AI_ERROR",
//         service: error.service || serviceUsed || "unknown",
//         details: error.details || null,
//       });
//       aiError = error;
//     }

//     // Enhanced message structure
//     const messages = [
//       {
//         role: "user",
//         content: prompt,
//         timestamp: new Date(),
//       },
//       {
//         role: "assistant",
//         content: aiError
//           ? `I encountered an error while generating your project: ${aiError.message}. Please try again or contact support if the issue persists.`
//           : aiResponse.response || "Project generated successfully!",
//         updates: aiError ? [] : aiResponse.updates || [],
//         timestamp: new Date(),
//         metadata: {
//           serviceUsed,
//           hasError: !!aiError,
//           generationTime: Date.now() - startTime,
//           ...(aiResponse?.metadata && { aiMetadata: aiResponse.metadata }),
//         },
//       },
//     ];

//     // Enhanced chat data structure
//     const chatData = {
//       userId: new mongoose.Types.ObjectId(userId),
//       sessionId,
//       messages,
//       metadata: {
//         serviceUsed,
//         generationTime: Date.now() - startTime,
//         aiError: aiError
//           ? {
//               message: aiError.message,
//               code: aiError.code || "UNKNOWN_ERROR",
//               service: aiError.service || serviceUsed || "unknown",
//               timestamp: new Date(),
//               retriable: isRetriableError(aiError),
//             }
//           : null,
//         aiSuccess: !aiError,
//         promptLength: prompt.length,
//         options: aiOptions || {},
//       },
//     };

//     // Enhanced project data structure
//     let projectData = null;
//     if (!aiError && aiResponse) {
//       projectData = {
//         sessionId,
//         userId: new mongoose.Types.ObjectId(userId),
//         response: aiResponse.response || "Project generated successfully",
//         updates: aiResponse.updates || [],
//         projectTitle: aiResponse.projectTitle,
//         explanation: aiResponse.explanation || "No explanation provided",
//         techStack: aiResponse.techStack || ["React", "Vite"],
//         features: aiResponse.features || [],
//         setupInstructions: aiResponse.setupInstructions || [
//           "npm install",
//           "npm run dev",
//         ],
//         nextSteps: aiResponse.nextSteps || [],
//         files: Object.entries(aiResponse.files || {}).map(
//           ([filename, file]) => ({
//             filename,
//             code: typeof file === "object" ? file.code || "" : file,
//             description:
//               typeof file === "object" ? file.description : undefined,
//             dependencies:
//               typeof file === "object" ? file.dependencies : undefined,
//             styles: typeof file === "object" ? file.styles : undefined,
//           })
//         ),
//         metadata: {
//           serviceUsed,
//           generationTime: Date.now() - startTime,
//           filesCount: Object.keys(aiResponse.files || {}).length,
//           ...(aiResponse.metadata && { aiMetadata: aiResponse.metadata }),
//         },
//       };
//     }

//     // Database operations with better error handling
//     const dbOperations = [];

//     // Always create chat record
//     dbOperations.push(Chat.create(chatData));

//     // Create project only if successful
//     if (!aiError && projectData) {
//       dbOperations.push(Project.create(projectData));
//     } else {
//       dbOperations.push(Promise.resolve(null));
//     }

//     const [savedChat, savedProject] = await Promise.all(dbOperations);

//     // Update user with new chat and project references
//     const userUpdateData = {
//       $push: {
//         chats: savedChat._id,
//         ...(savedProject && { projects: savedProject._id }),
//       },
//       $set: {
//         lastActivity: new Date(),
//       },
//     };

//     await User.findByIdAndUpdate(userId, userUpdateData, { new: true });

//     // Enhanced success response
//     const responseData = {
//       success: true,
//       sessionId: savedChat.sessionId,
//       messages: savedChat.messages.map(
//         ({ role, content, timestamp, updates, metadata }) => ({
//           role,
//           content,
//           timestamp,
//           ...(updates && { updates }),
//           ...(metadata && { metadata }),
//         })
//       ),
//       createdAt: savedChat.createdAt,
//       status: aiError ? "partial_success" : "complete_success",
//       serviceUsed,
//       generationTime: Date.now() - startTime,

//       // Error information (if any)
//       ...(aiError && {
//         error: {
//           message: aiError.message,
//           code: aiError.code || "UNKNOWN_ERROR",
//           service: aiError.service || serviceUsed || "unknown",
//           retriable: isRetriableError(aiError),
//           suggestions: getErrorSuggestions(aiError),
//         },
//       }),

//       // Project information (if successful)
//       ...(savedProject && {
//         project: {
//           id: savedProject._id,
//           title: savedProject.projectTitle,
//           explanation: savedProject.explanation,
//           techStack: savedProject.techStack,
//           features: savedProject.features,
//           setupInstructions: savedProject.setupInstructions,
//           nextSteps: savedProject.nextSteps,
//           files: savedProject.files.map((file) => ({
//             filename: file.filename,
//             description: file.description,
//             dependencies: file.dependencies,
//             hasCode: !!file.code,
//           })),
//           filesCount: savedProject.files.length,
//           metadata: savedProject.metadata,
//         },
//       }),
//     };

//     console.log(
//       `✅ Chat endpoint completed successfully in ${Date.now() - startTime}ms`
//     );
//     return res.status(201).json(responseData);
//   } catch (error) {
//     const errorTime = Date.now() - startTime;
//     console.error("❌ Chat Endpoint Error:", {
//       name: error.name,
//       message: error.message,
//       code: error.code,
//       duration: errorTime,
//       stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
//     });

//     // Determine appropriate status code
//     let statusCode = 500;
//     if (error.name === "ValidationError" || error.code === "VALIDATION_ERROR") {
//       statusCode = 400;
//     } else if (error.code === "USER_NOT_FOUND") {
//       statusCode = 404;
//     } else if (
//       error.code === "HTTP_429" ||
//       error.message?.includes("rate limit")
//     ) {
//       statusCode = 429;
//     }

//     return res.status(statusCode).json({
//       success: false,
//       error: getPublicErrorMessage(error),
//       code: error.code || "INTERNAL_ERROR",
//       duration: errorTime,
//       retriable: isRetriableError(error),
//       suggestions: getErrorSuggestions(error),
//       ...(process.env.NODE_ENV === "development" && {
//         details: error.message,
//         stack: error.stack,
//       }),
//     });
//   }
// });

// Helper function to determine if an error is retriable


function isRetriableError(error) {
  if (!error) return false;

  const retriableCodes = [
    "HTTP_429",
    "HTTP_500",
    "HTTP_502",
    "HTTP_503",
    "HTTP_504",
    "ECONNABORTED",
    "ENOTFOUND",
    "ECONNRESET",
    "ETIMEDOUT",
    "RATE_LIMITED",
    "SERVER_ERROR",
    "TIMEOUT_ERROR",
  ];

  const retriableMessages = [
    "timeout",
    "rate limit",
    "server error",
    "connection",
    "network",
  ];

  return (
    retriableCodes.includes(error.code) ||
    retriableMessages.some((msg) => error.message?.toLowerCase().includes(msg))
  );
}

// Helper function to get user-friendly error messages
function getPublicErrorMessage(error) {
  const errorMap = {
    HTTP_401: "Authentication failed. Please check your API credentials.",
    HTTP_403: "Access forbidden. Please verify your permissions.",
    HTTP_429: "Too many requests. Please try again later.",
    HTTP_500: "Server error. Please try again later.",
    MISSING_API_KEY: "Configuration error. Please contact support.",
    PARSE_ERROR: "Failed to process AI response. Please try again.",
    VALIDATION_ERROR: "Invalid input provided.",
    USER_NOT_FOUND: "User not found.",
    AI_INCOMPLETE_RESPONSE:
      "AI service returned incomplete data. Please try again.",
    TIMEOUT_ERROR: "Request timed out. Please try again.",
  };

  return (
    errorMap[error.code] || "An unexpected error occurred. Please try again."
  );
}

// Helper function to provide error-specific suggestions
function getErrorSuggestions(error) {
  if (!error) return [];

  const suggestionMap = {
    HTTP_401: [
      "Check API key configuration",
      "Verify authentication credentials",
    ],
    HTTP_429: [
      "Wait a few minutes before retrying",
      "Consider upgrading your API plan",
    ],
    HTTP_500: [
      "Try again in a few moments",
      "Contact support if issue persists",
    ],
    PARSE_ERROR: ["Try simplifying your request", "Rephrase your prompt"],
    TIMEOUT_ERROR: ["Try a shorter prompt", "Check your internet connection"],
    AI_INCOMPLETE_RESPONSE: [
      "Retry with the same prompt",
      "Try rephrasing your request",
    ],
    USER_NOT_FOUND: [
      "Verify the user ID is correct",
      "Check if user account exists",
    ],
  };

  return (
    suggestionMap[error.code] || [
      "Try again later",
      "Contact support if issue continues",
    ]
  );
}

router.post("/enhance-chat", async (req, res) => {
  try {
    const { sessionId, prompt } = req.body;

    // Validate input
    if (!sessionId || !prompt?.trim()) {
      return res.status(400).json({
        success: false,
        error: "Missing or invalid parameters",
        details: !sessionId
          ? "sessionId is required"
          : "prompt cannot be empty",
        code: "INVALID_INPUT",
      });
    }

    // Fetch project and chat in parallel for better performance
    const [project, chat] = await Promise.all([
      Project.findOne({ sessionId }).lean(),
      Chat.findOne({ sessionId }).lean(),
    ]);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found",
        code: "PROJECT_NOT_FOUND",
        retrySuggested: false,
      });
    }

    if (!chat) {
      return res.status(404).json({
        success: false,
        error: "Chat session not found",
        code: "CHAT_NOT_FOUND",
        retrySuggested: false,
      });
    }

    // Prepare files for enhancement
    const currentFiles = project.files.reduce((acc, file) => {
      acc[file.filename] = { code: file.code };
      return acc;
    }, {});

    // Process AI enhancement
    let aiResponse,
      aiError = null;
    try {
      aiResponse = await enhanceGeneratedCode(prompt, currentFiles);

      if (!aiResponse?.enhancedFiles) {
        throw new Error("AI response did not contain enhanced files");
      }
    } catch (error) {
      console.error("AI Enhancement Error:", {
        sessionId,
        error: error.message,
        code: error.code || "AI_ENHANCEMENT_FAILED",
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
      aiError = error;
    }

    // Normalize AI response
    const normalizedResponse = {
      files: aiResponse?.enhancedFiles || currentFiles, // Fallback to original files if enhancement failed
      response: aiError
        ? `Enhancement failed: ${aiError.message}`
        : aiResponse?.response || "Code enhancement applied successfully",
      updates: aiResponse?.updates || [],
      explanation:
        aiResponse?.explanation || "No detailed explanation provided",
      timestamp: new Date().toISOString(),
    };

    // Prepare updates for chat and project
    const chatUpdate = {
      $push: {
        messages: {
          $each: [
            { role: "user", content: prompt, timestamp: new Date() },
            {
              role: "assistant",
              content: normalizedResponse.response,
              updates: normalizedResponse.updates,
              timestamp: new Date(),
            },
          ],
        },
      },
    };

    const projectUpdate = {
      $set: {
        files: Object.entries(normalizedResponse.files).map(
          ([filename, file]) => ({
            filename,
            code: file.code || "",
          })
        ),
        lastUpdated: new Date(),
        response: normalizedResponse.response,
        explanation: normalizedResponse.explanation,
        updates: Array.isArray(normalizedResponse.updates)
          ? normalizedResponse.updates
          : [{ message: "No specific updates recorded" }],
      },
    };

    // Update database
    await Promise.all([
      Chat.updateOne({ _id: chat._id }, chatUpdate),
      Project.updateOne({ _id: project._id }, projectUpdate),
    ]);

    // Fetch updated documents
    const [updatedProject, updatedChat] = await Promise.all([
      Project.findById(project._id).lean(),
      Chat.findById(chat._id).lean(),
    ]);

    return res.status(200).json({
      success: !aiError,
      status: aiError ? "partial_success" : "complete_success",
      enhancedFiles: updatedProject.files,
      chat: {
        messages: updatedChat.messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
          ...(msg.updates && { updates: msg.updates }),
          timestamp: msg.timestamp,
        })),
        sessionId: updatedChat.sessionId,
      },
      project: {
        id: updatedProject._id,
        title: updatedProject.projectTitle,
        explanation: updatedProject.explanation,
        updates: updatedProject.updates,
      },
      ...(aiError && {
        error: {
          message: aiError.message,
          code: aiError.code || "AI_ENHANCEMENT_ERROR",
          retrySuggested: true,
        },
      }),
    });
  } catch (error) {
    console.error("Enhance Chat Endpoint Error:", {
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    });

    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details:
        process.env.NODE_ENV === "production"
          ? "Please try again later"
          : error.message,
      code: "SERVER_ERROR",
      ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
  }
});

router.get("/chats/:sessionId", async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    console.log(`Fetching chat for sessionId: ${sessionId}`); // Debugging log

    const chat = await Chat.findOne({ sessionId });
    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json({ messages: chat.messages });
  } catch (error) {
    console.error("Error fetching chat history:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/chatHistory/:id", async (req, res) => {
  try {
    const userId = req.params.id; // Fetch userId from request parameters

    const chats = await Chat.find({ userId }); // Fetch all chats matching the userId

    if (!chats.length) {
      return res.status(404).json({ error: "No chats found for this user" });
    }

    res.json(chats);
  } catch (error) {
    console.error("Error fetching chat history:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/projects/:sessionId", async (req, res) => {
  try {
    const sessionId = req.params.sessionId;

    const project = await Project.findOne({ sessionId });

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json({ files: project.files });
  } catch (error) {
    console.error("Error fetching project files:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/project/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json({ project });
  } catch (error) {
    console.error("Error fetching project files:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// router.delete("/delete-project/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     const project = await Project.deleteOne({ _id: id });
    

//     if (!project) {
//       return res.status(404).json({ error: "Project not found" });
//     }

//     res.json("Project deleted successfully!");
//   } catch (error) {
//     console.error("Error fetching project files:", error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// });

router.delete("/delete-project/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // First find the project to get the sessionId
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Store sessionId before deletion
    const sessionId = project.sessionId;

    // Delete both project and chat in parallel for better performance
    const [projectDeleteResult, chatDeleteResult] = await Promise.all([
      Project.deleteOne({ _id: id }),
      Chat.deleteOne({ sessionId: sessionId }), // Assuming sessionId is the _id in Chat
    ]);

    // Check if project was actually deleted
    if (projectDeleteResult.deletedCount === 0) {
      return res
        .status(404)
        .json({ error: "Project not found or already deleted" });
    }

    res.json({ message: "Project and associated chat deleted successfully!" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/projectDetails/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;


    // Select only necessary fields for security
    const project = await Project.findOne({ sessionId });
   

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found",
      });
    }

    // Format the response data
    const responseData = {
      success: true,
      project
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error("Error fetching project details:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

// router.post("/chatResponse", async (req, res) => {
//   const { prompt } = req.body;

//   if (!prompt) {
//     return res.status(400).json({ error: "Prompt is required" });
//   }

//   const result = await ChatResponse(prompt);


//   if (result.error) {
//     return res.status(500).json(result);
//   }


//   res.json({
//     user: { role: "user", content: prompt },
//     ai: { role: "ai", content: result.response },
//   });
// });

router.post("/chatResponse", async (req, res) => {
  const { prompt, stream = false } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  // Non-streaming response (original behavior)
  if (!stream) {
    const result = await ChatResponse(prompt);

    if (result.error) {
      return res.status(500).json(result);
    }

    return res.json({
      user: { role: "user", content: prompt },
      ai: { role: "ai", content: result.response },
    });
  }

  // Streaming response
  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const streamResponse = await ChatResponse(prompt, true);

    let fullResponse = "";

    streamResponse.on("data", (data) => {
      const parsed = JSON.parse(data.toString());
      if (parsed.content) {
        fullResponse += parsed.content;
        res.write(`data: ${JSON.stringify({ content: parsed.content })}\n\n`);
      }
    });

    streamResponse.on("end", () => {
      // Add the complete response to conversation history
      conversationHistory.push({
        role: "assistant",
        content: fullResponse.trim(),
      });

      // Limit history size
      if (conversationHistory.length > 10) {
        conversationHistory = conversationHistory.slice(-10);
      }

      res.end();
    });

    streamResponse.on("error", (err) => {
      console.error("Stream error:", err);
      res.write(
        `data: ${JSON.stringify({ error: "Stream error occurred" })}\n\n`
      );
      res.end();
    });

    req.on("close", () => {
      streamResponse.destroy();
    });
  } catch (error) {
    console.error("Error setting up stream:", error);
    return res.status(500).json({ error: "Failed to initiate stream" });
  }
});

module.exports = router;
