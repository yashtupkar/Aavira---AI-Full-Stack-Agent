const express = require("express");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const ChatSession = require("../models/ChatSessionSchema");
const ChatMessage = require("../models/ChatMessageSchema");
const { v4: uuidv4 } = require("uuid");
const mongoose = require("mongoose");
const User = require("../models/User");
const enhanceGeneratedCode = require("../services/CodeEnhancer");
const ChatResponse = require("../services/ChatAssistant");
const { createLog } = require("../utils/activityLogger");
const {
  checkUserTokens,
  deductUserTokens,
} = require("../utils/userTokenManager");
const FullStackGenerator = require("../services/FullStackGeneratorWithStreaming");
const UnifiedAgent = require("../services/UnifiedAgentService");
const UnifiedAgentV2 = require("../services/agent/UnifiedAgentV2");
const { runBuilderAgent } = require("../services/agentGraph/buildGraph");
const { scrapeWebsite } = require("../webScrapper/scraper");
const { DEFAULT_MODELS } = require("../config/models");
const VersionControlService = require("../services/VersionControlService");

async function captureSnapshotSafe(project, { userId, source, label }) {
  if (!project || !Array.isArray(project.files) || project.files.length === 0) {
    return null;
  }
  try {
    const result = await VersionControlService.createVersionSnapshot({
      project,
      userId,
      source,
      label,
    });
    return result?.version?.versionNumber || null;
  } catch (err) {
    console.error("[VersionControl] Snapshot failed:", err.message);
    return null;
  }
}

async function attachVersionToLatestAssistantMsg(sessionId, versionNumber) {
  if (!sessionId || !versionNumber) return;
  try {
    const chatDoc = await Chat.findOne({ sessionId });
    if (!chatDoc || !Array.isArray(chatDoc.messages) || chatDoc.messages.length === 0) {
      return;
    }
    const lastMsg = chatDoc.messages[chatDoc.messages.length - 1];
    if (lastMsg && lastMsg.role === "assistant") {
      lastMsg.versionNumber = versionNumber;
      await chatDoc.save();
    }
  } catch (err) {
    console.error("[VersionControl] Attach version to chat failed:", err.message);
  }
}

const router = express.Router();

// router.post("/start-chat", async (req, res) => {
//   try {
//     const { userId, prompt } = req.body;

//     await createLog({
//       userId: userId ? new mongoose.Types.ObjectId(userId) : null,
//       username: null,
//       activity: "GENERATION",
//       description: `User ${userId} initiated a new generation request`,
//       status: "info",

//     })

//     // Validate input
//     if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
//       return res.status(400).json({
//         error: "Invalid prompt",
//         details: "Prompt must be a non-empty string",
//         code: "INVALID_PROMPT",
//       });
//     }

//     if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({
//         error: "Invalid user ID",
//         details: "Must provide a valid MongoDB ObjectId",
//         code: "INVALID_USER_ID",
//       });
//     }

// const sessionId = uuidv4();

//     let aiResponse,
//       aiError = null;

// try {
//   try {
//     aiResponse = await generateCodeFromAI(prompt); // Attempts to use Claude

//     // Check if the response contains an error object from our function
//     if (aiResponse && aiResponse.error) {
//           await createLog({
//             userId: userId ? new mongoose.Types.ObjectId(userId) : null,
//             username: null,
//             activity: "GENERATION",
//             description: `Error during AI generation: ${aiResponse.details || aiResponse.error}`,
//             status: "error",
//           });

//       // This means the generateCodeFromAI function returned an error object
//       if (
//         aiResponse.code === "HTTP_401" ||
//         (aiResponse.details && aiResponse.details.includes("401")) ||
//         aiResponse.apiErrorDetails?.error?.code === 401
//       ) {
//         console.log(
//           "Claude API authentication failed, falling back to Gemini:",
//           aiResponse.details
//         );
//         aiResponse = await generateCodeFromGemini(prompt);
//       } else {
//         // For other errors returned by the function, create a proper error object
//         const funcError = new Error(aiResponse.details || aiResponse.error);
//         funcError.code = aiResponse.code;
//         funcError.details = aiResponse;
//         throw funcError;
//       }
//     }
//   } catch (claudeError) {
//     // This handles errors thrown during the API call or those we threw above
//     if (
//       claudeError.response?.error?.code === 401 ||
//       claudeError.response?.status === 401 ||
//       claudeError.message?.includes("401") ||
//       claudeError.code === "HTTP_401"
//     ) {
//       console.log(
//         "Claude API authentication failed, falling back to Gemini:",
//         claudeError.response?.error?.message || claudeError.message
//       );
//       aiResponse = await generateCodeFromGemini(prompt);
//     } else {
//       // If it's a different type of error with Claude, re-throw it
//       throw claudeError;
//     }
//   }

//   // Validate the response regardless of which service provided it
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
//     response: error.response?.error || error.response || error.details,
//   });
//   aiError = error;
// }
//     const messages = [
//       { role: "user", content: prompt },
//       {
//         role: "assistant",
//         content: aiError ? `Error: ${aiError.message}` : aiResponse.response,
//         updates: aiError ? "No updates generated" : aiResponse.updates,
//       },
//     ];

//     const chatData = {
//       userId: new mongoose.Types.ObjectId(userId),
//       sessionId,
//       messages,
//       metadata: {
//         aiError: aiError
//           ? {
//               message: aiError.message,
//               code: aiError.code,
//               timestamp: new Date(),
//             }
//           : null,
//         aiSuccess: !aiError,
//       },
//     };

//     const [savedChat, savedProject] = await Promise.all([
//       Chat.create(chatData),
//       !aiError
//         ? Project.create({
//             sessionId,
//             userId: new mongoose.Types.ObjectId(userId),
//             response: aiResponse.response,
//             updates: aiResponse.updates,
//             projectTitle: aiResponse.projectTitle,
//             explanation: aiResponse.explanation || "No explanation provided",
//             files: Object.entries(aiResponse.files || {}).map(
//               ([filename, file]) => ({
//                 filename,
//                 code: file.code || "",
//               })
//             ),
//           })
//         : null,
//     ]);

//     await User.findByIdAndUpdate(
//       userId,
//       {
//         $push: {
//           chats: savedChat._id,
//           ...(savedProject && { projects: savedProject._id }),
//         },
//       },
//       { new: true }
//     );

//   await createLog({
//     userId,
//     activity: "GENERATION",
//     description: aiError
//       ? `Generation but failed with error: ${aiError.message}`
//       : `Generation successfully (Project: ${savedProject?.projectTitle})`,
//     status: aiError ? "error" : "success",
//     duration: aiResponse?.duration || undefined,
//   });

//     return res.status(201).json({
//       success: true,
//       sessionId: savedChat.sessionId,
//       messages: savedChat.messages.map(({ role, content, timestamp }) => ({
//         role,
//         content,
//         timestamp,
//       })),
//       createdAt: savedChat.createdAt,
//       status: aiError ? "partial_success" : "complete_success",
//       error: aiError
//         ? { message: aiError.message, code: aiError.code, retrySuggested: true }
//         : null,
//       project: savedProject
//         ? {
//             id: savedProject._id,
//             title: savedProject.projectTitle,
//             files: savedProject.files.map((file) => file.filename),
//           }
//         : null,
//     });
//   } catch (error) {
//     console.error("Chat Endpoint Error:", {
//       name: error.name,
//       message: error.message,
//       stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
//     });

//     return res.status(error.name === "ValidationError" ? 400 : 500).json({
//       success: false,
//       error: "Internal server error",
//       details: error.message,
//       ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
//     });
//   }
// });

router.post("/start-chat", async (req, res) => {
  try {
    const { userId, prompt } = req.body;

    // Validate input FIRST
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

    // Find user AFTER validation
    const ExistingUser = await User.findById(userId);
    if (!ExistingUser) {
      return res.status(404).json({
        error: "User not found",
        details: "No user exists with the provided ID",
        code: "USER_NOT_FOUND",
      });
    }

    // Now you can safely access user.username
    await createLog({
      userId: new mongoose.Types.ObjectId(userId),
      username: ExistingUser.name,
      activity: "GENERATION",
      description: `User ${ExistingUser.name} with id:${userId} initiated a new generation request`,
      status: "info",
    });

    const sessionId = uuidv4();

    let aiResponse,
      aiError = null;

    try {
      try {
        aiResponse = await generateCodeFromAI(prompt);

        if (aiResponse && aiResponse.error) {
          await createLog({
            userId: new mongoose.Types.ObjectId(userId),
            username: ExistingUser.name,
            activity: "GENERATION",
            description: `Error during AI generation: ${
              aiResponse.details || aiResponse.error
            }`,
            status: "error",
          });

          if (
            aiResponse.code === "HTTP_401" ||
            (aiResponse.details && aiResponse.details.includes("401")) ||
            aiResponse.apiErrorDetails?.error?.code === 401
          ) {
            aiResponse = await generateCodeFromGemini(prompt);
          } else {
            const funcError = new Error(aiResponse.details || aiResponse.error);
            funcError.code = aiResponse.code;
            funcError.details = aiResponse;
            throw funcError;
          }
        }
      } catch (claudeError) {
        if (
          claudeError.response?.error?.code === 401 ||
          claudeError.response?.status === 401 ||
          claudeError.message?.includes("401") ||
          claudeError.code === "HTTP_401"
        ) {
          aiResponse = await generateCodeFromGemini(prompt);
        } else {
          throw claudeError;
        }
      }

      if (!aiResponse || !aiResponse.files || !aiResponse.projectTitle) {
        aiError = new Error("Incomplete AI response");
        aiError.code = "AI_INCOMPLETE_RESPONSE";
        throw aiError;
      }
    } catch (error) {
      aiError = error;
    }

    const messages = [
      {
        role: "user",
        content: prompt,
        senderInfo: {
          userId: ExistingUser._id,
          name: ExistingUser.name,
          email: ExistingUser.email,
          avatar: ExistingUser.avatar,
        },
      },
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

    await createLog({
      userId,
      username: ExistingUser.name,
      activity: "GENERATION",
      description: aiError
        ? `Generation but failed with error: ${aiError.message}`
        : `Generation successfully (Project: ${savedProject?.projectTitle})`,
      status: aiError ? "error" : "success",
      duration: aiResponse?.duration || undefined,
    });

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
    return res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
      ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
  }
});

router.post("/generate", async (req, res) => {
  try {
    const { userId, prompt } = req.body;

    // Validate input FIRST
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

    // Find user AFTER validation
    const ExistingUser = await User.findById(userId);
    if (!ExistingUser) {
      return res.status(404).json({
        error: "User not found",
        details: "No user exists with the provided ID",
        code: "USER_NOT_FOUND",
      });
    }

    // Now you can safely access user.username
    await createLog({
      userId: new mongoose.Types.ObjectId(userId),
      username: ExistingUser.name,
      activity: "GENERATION",
      description: `User ${ExistingUser.name} with id:${userId} initiated a new generation request`,
      status: "info",
    });

    const sessionId = uuidv4();

    let aiResponse,
      aiError = null;

    try {
      try {
        aiResponse = await fullStackGeneratorAgent(prompt);

        if (aiResponse && aiResponse.error) {
          await createLog({
            userId: new mongoose.Types.ObjectId(userId),
            username: ExistingUser.name,
            activity: "GENERATION",
            description: `Error during AI generation: ${
              aiResponse.details || aiResponse.error
            }`,
            status: "error",
          });

          if (
            aiResponse.code === "HTTP_401" ||
            (aiResponse.details && aiResponse.details.includes("401")) ||
            aiResponse.apiErrorDetails?.error?.code === 401
          ) {
            aiResponse = await generateCodeFromGemini(prompt);
          } else {
            const funcError = new Error(aiResponse.details || aiResponse.error);
            funcError.code = aiResponse.code;
            funcError.details = aiResponse;
            throw funcError;
          }
        }
      } catch (claudeError) {
        if (
          claudeError.response?.error?.code === 401 ||
          claudeError.response?.status === 401 ||
          claudeError.message?.includes("401") ||
          claudeError.code === "HTTP_401"
        ) {
          aiResponse = await generateCodeFromGemini(prompt);
        } else {
          throw claudeError;
        }
      }

      if (!aiResponse || !aiResponse.files || !aiResponse.projectTitle) {
        aiError = new Error("Incomplete AI response");
        aiError.code = "AI_INCOMPLETE_RESPONSE";
        throw aiError;
      }
    } catch (error) {
      aiError = error;
    }

    const messages = [
      {
        role: "user",
        content: prompt,
        senderInfo: {
          userId: ExistingUser._id,
          name: ExistingUser.name,
          email: ExistingUser.email,
          avatar: ExistingUser.avatar,
        },
      },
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

    await createLog({
      userId,
      username: ExistingUser.name,
      activity: "GENERATION",
      description: aiError
        ? `Generation but failed with error: ${aiError.message}`
        : `Generation successfully (Project: ${savedProject?.projectTitle})`,
      status: aiError ? "error" : "success",
      duration: aiResponse?.duration || undefined,
    });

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
    return res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
      ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
  }
});

// Create session for full stack generation with streaming
router.post("/create-fullstack-session", async (req, res) => {
  try {
    const {
      userId,
      prompt,
      model = DEFAULT_MODELS.chatRoutes,
      templateType = "frontend",
      supabaseConfig = null,
    } = req.body;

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

    // Find user
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({
        error: "User not found",
        details: "No user exists with the provided ID",
        code: "USER_NOT_FOUND",
      });
    }

    // Create sessionId
    const sessionId = uuidv4();

    // Note: We do NOT create ChatSession for workspace code generation
    // Only Chat and Project models are used for workspace sessions

    // Create initial Chat record with user message
    const chatData = {
      userId: new mongoose.Types.ObjectId(userId),
      sessionId,
      messages: [
        {
          role: "user",
          content: prompt,
          senderInfo: {
            userId: existingUser._id,
            name: existingUser.name,
            email: existingUser.email,
            avatar: existingUser.avatar,
          },
        },
      ],
      metadata: {
        model,
        streaming: true,
        aiSuccess: false,
      },
    };

    const savedChat = await Chat.create(chatData);

    // Create initial empty Project record
    const projectData = {
      sessionId,
      userId: new mongoose.Types.ObjectId(userId),
      response: "",
      updates: [],
      projectTitle: "",
      explanation: "",
      files: [],
      templateType: templateType || "frontend",
      supabaseConfig: supabaseConfig
        ? {
            url: supabaseConfig.url || "",
            anonKey: supabaseConfig.anonKey || "",
            configured: supabaseConfig.configured || false,
          }
        : { url: "", anonKey: "", configured: false },
    };

    const savedProject = await Project.create(projectData);

    // Update user references
    await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          chats: savedChat._id,
          projects: savedProject._id,
        },
      },
      { new: true }
    );

    // Log activity
    await createLog({
      userId: new mongoose.Types.ObjectId(userId),
      username: existingUser.name,
      activity: "GENERATION",
      description: `User ${existingUser.name} created fullstack session for streaming generation`,
      status: "info",
    });

    return res.status(201).json({
      success: true,
      sessionId,
      model,
      chatId: savedChat._id,
      projectId: savedProject._id,
    });
  } catch (error) {
    // Error creating fullstack session
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
});

// Helper function to update project incrementally during streaming
async function updateProjectIncremental(sessionId, data) {
  try {
    // Get existing project once
    const existingProject = await Project.findOne({ sessionId });
    const updateOperation = {};
    const setOperation = {};

    if (data.projectTitle) {
      setOperation.projectTitle = data.projectTitle;
    }

    if (data.explanation) {
      setOperation.explanation = data.explanation;
    }

    if (data.setupInstructions) {
      setOperation.setupInstructions = data.setupInstructions;
    }

    if (data.response) {
      setOperation.response = data.response;
    }

    // Handle files
    if (data.files && Object.keys(data.files).length > 0) {
      // Convert files object to array format
      const filesArray = Object.entries(data.files).map(([filename, code]) => ({
        filename,
        code: typeof code === "string" ? code : code.code || "",
      }));

      if (existingProject) {
        // Merge new files or update existing ones
        const mergedFiles = [...(existingProject.files || [])];
        filesArray.forEach((newFile) => {
          const existingIndex = mergedFiles.findIndex(
            (f) => f.filename === newFile.filename
          );
          if (existingIndex >= 0) {
            mergedFiles[existingIndex] = newFile;
          } else {
            mergedFiles.push(newFile);
          }
        });
        setOperation.files = mergedFiles;
      } else {
        setOperation.files = filesArray;
      }
    }

    // Handle updates
    if (
      data.updates &&
      Array.isArray(data.updates) &&
      data.updates.length > 0
    ) {
      if (existingProject) {
        const existingUpdates = existingProject.updates || [];
        // Merge new updates, avoiding duplicates
        const newUpdates = data.updates.filter(
          (newUpdate) =>
            !existingUpdates.some(
              (existing) =>
                existing.operation === newUpdate.operation &&
                existing.file === newUpdate.file
            )
        );
        if (newUpdates.length > 0) {
          updateOperation.$push = {
            updates: { $each: newUpdates },
          };
        }
      } else {
        setOperation.updates = data.updates;
      }
    }

    // Combine set and update operations
    const finalUpdate = { ...updateOperation };
    if (Object.keys(setOperation).length > 0) {
      finalUpdate.$set = setOperation;
    }

    await Project.findOneAndUpdate({ sessionId }, finalUpdate, {
      upsert: false,
      new: true,
    });
  } catch (error) {
    // Error updating project incrementally
    throw error;
  }
}

//streaming code generator with database integration
router.post("/generate-code/stream", async (req, res) => {
  const {
    sessionId,
    prompt,
    userId,
    model = DEFAULT_MODELS.chatRoutes,
  } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  if (!sessionId) {
    return res.status(400).json({ error: "SessionId is required" });
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: "Valid userId is required" });
  }

  // Check user tokens before generation
  try {
    const tokenCheck = await checkUserTokens(userId, 0); // Check if user has any tokens
    if (!tokenCheck.success) {
      return res.status(tokenCheck.error?.status || 403).json({
        error: tokenCheck.error?.message || "Token check failed",
        data: tokenCheck.error?.data,
      });
    }

    // Set headers for SSE
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    // Function to send SSE events
    const sendEvent = (data) => {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    // Send initial connection message
    sendEvent({ type: "connected", message: "Stream started" });

    // Store subscription for token deduction later
    const userSubscription = tokenCheck.subscription;
    let finalUsageData = null;

    // Track streaming data for database updates
    let streamedData = {
      response: "",
      updates: [],
      projectTitle: "",
      explanation: "",
      files: {},
      setupInstructions: "",
    };

    try {
      // Call AI service with streaming callback and database update callback
      await FullStackGenerator(
        prompt,
        model,
        (streamData) => {
          // Send SSE event to client
          sendEvent(streamData);

          // Update local tracking
          if (streamData.type === "intro") {
            streamedData.response += streamData.content + "\n";
          } else if (streamData.type === "title") {
            streamedData.projectTitle = streamData.content;
          } else if (streamData.type === "explanation") {
            streamedData.explanation = streamData.content;
          } else if (streamData.type === "setup") {
            streamedData.setupInstructions = streamData.content;
          } else if (streamData.type === "update") {
            streamedData.updates.push({
              operation: streamData.operation || "creating",
              file: streamData.file || "",
            });
          } else if (streamData.type === "file_complete") {
            streamedData.files[streamData.file] = streamData.code;
          }

          // Update database incrementally (debounced or batched)
          if (
            streamData.type === "file_complete" ||
            streamData.type === "title" ||
            streamData.type === "explanation" ||
            streamData.type === "setup"
          ) {
            // Update database asynchronously (don't block streaming)
            updateProjectIncremental(sessionId, {
              projectTitle: streamedData.projectTitle,
              explanation: streamedData.explanation,
              setupInstructions: streamedData.setupInstructions,
              files: streamedData.files,
              updates: streamedData.updates,
              response: streamedData.response,
            }).catch((err) => {});
          }
        },
        async (finalData) => {
          // Final database update with complete data
          try {
            // Capture usage data for token deduction
            if (finalData.usage) {
              finalUsageData = finalData.usage;
            }

            await updateProjectIncremental(sessionId, finalData);

            // Build content with title if available
            const introText = finalData.response || "";
            const titleText = finalData.projectTitle || "";
            const explanationText = finalData.explanation || "";

            let fullContent = introText;
            if (titleText) {
              fullContent += fullContent
                ? `\n\n## ${titleText}`
                : `## ${titleText}`;
            }
            if (explanationText) {
              fullContent += fullContent
                ? `\n\n${explanationText}`
                : explanationText;
            }
            if (!fullContent) {
              fullContent = "Code generation completed";
            }

            // Update Chat with assistant message including model and tokens
            const chatMessage = {
              role: "assistant",
              content: fullContent,
              title: titleText || undefined,
              explanation: explanationText || undefined,
              updates: finalData.updates || [],
              model: model,
              usage: finalData.usage || null,
            };

            await Chat.findOneAndUpdate(
              { sessionId },
              {
                $push: { messages: chatMessage },
                $set: {
                  "metadata.aiSuccess": true,
                  "metadata.model": model,
                  ...(finalData.usage && {
                    "metadata.tokensUsed": finalData.usage.total_tokens || 0,
                    "metadata.promptTokens": finalData.usage.prompt_tokens || 0,
                    "metadata.completionTokens":
                      finalData.usage.completion_tokens || 0,
                  }),
                },
              },
              { new: true }
            );

            // Deduct tokens after completion
            if (
              finalData.usage &&
              finalData.usage.total_tokens &&
              userSubscription
            ) {
              await deductUserTokens(
                userId,
                userSubscription,
                finalData.usage.total_tokens,
                {
                  model: model,
                  usage: finalData.usage,
                  sessionId: sessionId,
                }
              );
            }
          } catch (error) {}
        }
      );

      // Send completion event with usage data if available
      sendEvent({
        type: "done",
        message: "Generation complete",
        usage: finalUsageData || null,
      });
      res.end();
    } catch (innerError) {
      // Error in streaming
      if (!res.writableEnded) {
        sendEvent({
          type: "error",
          message: innerError.message || "Stream error occurred",
        });
        res.end();
      }
    }
  } catch (error) {
    // Error generating code
    // Check if headers are already sent before trying to send error
    if (!res.headersSent) {
      return res.status(500).json({
        error: error.message || "Failed to generate code",
      });
    }
    sendEvent({
      type: "error",
      message: error.message || "Failed to generate code",
    });
    res.end();

    // Update database with error state
    try {
      await Chat.findOneAndUpdate(
        { sessionId },
        {
          $push: {
            messages: {
              role: "assistant",
              content: `Error: ${error.message}`,
            },
          },
          $set: {
            "metadata.aiSuccess": false,
            "metadata.error": error.message,
          },
        },
        { new: true }
      );
    } catch (dbError) {}

    res.end();
  }
});

// Unified Agent endpoint - handles generation, enhancement, iterative updates, and web cloning
router.post("/unified-agent", async (req, res) => {
  const {
    sessionId,
    prompt,
    userId,
    model = DEFAULT_MODELS.chatRoutes,
    templateType = "frontend",
    supabaseConfig = null,
  } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  if (!sessionId) {
    return res.status(400).json({ error: "SessionId is required" });
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: "Valid userId is required" });
  }

  // Check user tokens before processing
  try {
    const tokenCheck = await checkUserTokens(userId, 0);
    if (!tokenCheck.success) {
      return res.status(tokenCheck.error?.status || 403).json({
        error: tokenCheck.error?.message || "Token check failed",
        data: tokenCheck.error?.data,
      });
    }

    // Set headers for SSE
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    // Function to send SSE events
    const sendEvent = (data) => {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    // Send initial connection message
    sendEvent({ type: "connected", message: "Unified agent stream started" });

    // Store subscription for token deduction later
    const userSubscription = tokenCheck.subscription;
    let finalUsageData = null;

    // Check if prompt contains a URL (web cloning mode)
    const urlPattern = /https?:\/\/[^\s]+/i;
    let extractedUrl = null;
    let webScrapeData = null;

    if (urlPattern.test(prompt)) {
      // Extract URL from prompt
      const urlMatch = prompt.match(urlPattern);
      extractedUrl = urlMatch ? urlMatch[0] : null;

      if (extractedUrl) {
        try {
          // Stream scraping status
          sendEvent({
            type: "status",
            message: "Scraping website...",
            stage: "scraping",
          });

          // Scrape the website
          const scrapedData = await scrapeWebsite(extractedUrl);

          webScrapeData = {
            htmlContent: scrapedData.htmlContent || scrapedData.html || "",
            styles: scrapedData.styles || "",
            screenshot: scrapedData.screenshot || null,
            url: extractedUrl,
          };

          // Stream scraping success
          sendEvent({
            type: "status",
            message: "Website scraped successfully. Starting AI conversion...",
            stage: "converting",
          });
        } catch (scrapeError) {
          // Error scraping website
          sendEvent({
            type: "error",
            message: `Failed to scrape website: ${scrapeError.message}`,
          });
          res.end();
          return;
        }
      }
    }

    // Fetch project, chat history, and user details for context
    const [project, chat, userDetails] = await Promise.all([
      Project.findOne({ sessionId }).lean(),
      Chat.findOne({ sessionId }).lean(),
      User.findById(userId).select("name email avatar").lean(),
    ]);

    // Prepare conversation history
    let conversationHistory = [];
    if (chat && chat.messages && chat.messages.length > 0) {
      conversationHistory = chat.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        updates: msg.updates || [],
        timestamp: msg.timestamp || new Date(),
      }));
    }

    // Add user message to conversation history temporarily (will be saved later)
    conversationHistory.push({
      role: "user",
      content: prompt,
      timestamp: new Date(),
    });

    // Track streaming data for database updates
    let streamedData = {
      response: "",
      updates: [],
      projectTitle: "",
      explanation: "",
      files: {},
      setupInstructions: "",
      operationMode: null,
    };

    try {
      // Call LangGraph Builder Agent with streaming callback
      await runBuilderAgent({
        userPrompt: prompt,
        project: project,
        templateType: templateType,
        conversationHistory: conversationHistory.slice(0, -1), // Exclude current message
        model: model,
        webScrapeData: webScrapeData, // Pass scraped data for web cloning mode
        userId: userId,
        sessionId: sessionId,
        onStream: (streamData) => {
          // Send SSE event to client
          sendEvent(streamData);

          // Update local tracking
          if (
            streamData.type === "intro" ||
            streamData.type === "intro_chunk"
          ) {
            if (streamData.content) {
              streamedData.response = streamData.content;
            } else if (streamData.chunk) {
              streamedData.response =
                (streamedData.response || "") + streamData.chunk;
            }
          } else if (
            streamData.type === "title" ||
            streamData.type === "title_chunk"
          ) {
            if (streamData.content) {
              streamedData.projectTitle = streamData.content;
            } else if (streamData.chunk) {
              streamedData.projectTitle =
                (streamedData.projectTitle || "") + streamData.chunk;
            }
          } else if (
            streamData.type === "explanation" ||
            streamData.type === "explanation_chunk"
          ) {
            if (streamData.content) {
              streamedData.explanation = streamData.content;
            } else if (streamData.chunk) {
              streamedData.explanation =
                (streamedData.explanation || "") + streamData.chunk;
            }
          } else if (
            streamData.type === "setup" ||
            streamData.type === "setup_chunk"
          ) {
            if (streamData.content) {
              streamedData.setupInstructions = streamData.content;
            } else if (streamData.chunk) {
              streamedData.setupInstructions =
                (streamedData.setupInstructions || "") + streamData.chunk;
            }
          } else if (streamData.type === "update") {
            streamedData.updates.push({
              operation: streamData.operation || "updating",
              file: streamData.file || "",
            });
          } else if (streamData.type === "file_complete") {
            streamedData.files[streamData.file] = streamData.code;
          } else if (streamData.data && streamedData.operationMode === null) {
            streamedData.operationMode = streamData.data.operationMode;
          }

          // Update database incrementally (debounced)
          if (
            streamData.type === "file_complete" ||
            streamData.type === "title" ||
            streamData.type === "explanation" ||
            streamData.type === "setup"
          ) {
            // Update database asynchronously (don't block streaming)
            updateProjectIncremental(sessionId, {
              projectTitle: streamedData.projectTitle,
              explanation: streamedData.explanation,
              setupInstructions: streamedData.setupInstructions,
              files: streamedData.files,
              updates: streamedData.updates,
              response: streamedData.response,
            }).catch((err) => {});
          }
        },
        onFinal: async (finalData) => {
          // Final database update with complete data
          try {
            // Capture usage data for token deduction
            if (finalData.usage) {
              finalUsageData = finalData.usage;
            }

            // Update project
            await updateProjectIncremental(sessionId, {
              projectTitle: finalData.projectTitle || streamedData.projectTitle,
              explanation: finalData.explanation || streamedData.explanation,
              setupInstructions:
                finalData.setupInstructions || streamedData.setupInstructions,
              files: finalData.files || streamedData.files,
              updates: finalData.updates || streamedData.updates,
              response: finalData.response || streamedData.response,
            });

            // Build full assistant content: intro + title + explanation
            const introText = finalData.response || streamedData.response || "";
            const titleText =
              finalData.projectTitle || streamedData.projectTitle || "";
            const explanationText =
              finalData.explanation || streamedData.explanation || "";

            // Build content with title if available (title is already in content from streaming, but ensure it's there)
            let fullContent = introText;
            if (titleText) {
              fullContent += fullContent
                ? `\n\n## ${titleText}`
                : `## ${titleText}`;
            }
            if (explanationText) {
              fullContent += fullContent
                ? `\n\n${explanationText}`
                : explanationText;
            }
            if (!fullContent) {
              fullContent = "Processing completed";
            }

            // Update or create Chat with user and assistant messages
            const chatMessage = {
              role: "assistant",
              content: fullContent,
              title: titleText || undefined,
              explanation: explanationText || undefined,
              updates: finalData.updates || streamedData.updates || [],
              model: model,
              usage: finalData.usage || null,
              timestamp: new Date(),
            };

            // Check if chat exists
            const existingChat = await Chat.findOne({ sessionId });

            // Check if user message is already the last message (to avoid duplicates)
            const lastMessage =
              existingChat?.messages?.[existingChat.messages.length - 1];
            const isUserMessageAlreadyAdded =
              lastMessage?.role === "user" && lastMessage?.content === prompt;

            if (existingChat) {
              // Update existing chat - add user message only if not already added, and assistant response
              const messagesToAdd = [];
              if (!isUserMessageAlreadyAdded) {
                messagesToAdd.push({
                  role: "user",
                  content: prompt,
                  timestamp: new Date(),
                  senderInfo: userDetails
                    ? {
                        userId: userDetails._id,
                        name: userDetails.name,
                        email: userDetails.email,
                        avatar: userDetails.avatar,
                      }
                    : undefined,
                });
              }
              messagesToAdd.push(chatMessage);

              await Chat.findOneAndUpdate(
                { sessionId },
                {
                  $push: {
                    messages: {
                      $each: messagesToAdd,
                    },
                  },
                  $set: {
                    "metadata.aiSuccess": true,
                    "metadata.model": model,
                    ...(finalData.usage && {
                      "metadata.tokensUsed": finalData.usage.total_tokens || 0,
                      "metadata.promptTokens":
                        finalData.usage.prompt_tokens || 0,
                      "metadata.completionTokens":
                        finalData.usage.completion_tokens || 0,
                    }),
                  },
                },
                { new: true }
              );
            } else {
              // Create new chat
              await Chat.create({
                userId: new mongoose.Types.ObjectId(userId),
                sessionId: sessionId,
                messages: [
                  {
                    role: "user",
                    content: prompt,
                    timestamp: new Date(),
                    senderInfo: userDetails
                      ? {
                          userId: userDetails._id,
                          name: userDetails.name,
                          email: userDetails.email,
                          avatar: userDetails.avatar,
                        }
                      : undefined,
                  },
                  chatMessage,
                ],
                metadata: {
                  model: model,
                  aiSuccess: true,
                  ...(finalData.usage && {
                    tokensUsed: finalData.usage.total_tokens || 0,
                    promptTokens: finalData.usage.prompt_tokens || 0,
                    completionTokens: finalData.usage.completion_tokens || 0,
                  }),
                },
              });
            }

            // Ensure project exists
            let projectDoc = await Project.findOne({ sessionId });
            if (!projectDoc) {
              projectDoc = await Project.create({
                sessionId: sessionId,
                userId: new mongoose.Types.ObjectId(userId),
                response: finalData.response || streamedData.response || "",
                updates: finalData.updates || streamedData.updates || [],
                projectTitle:
                  finalData.projectTitle || streamedData.projectTitle || "",
                explanation:
                  finalData.explanation || streamedData.explanation || "",
                setupInstructions:
                  finalData.setupInstructions ||
                  streamedData.setupInstructions ||
                  "",
                templateType: templateType || "frontend",
                supabaseConfig: supabaseConfig
                  ? {
                      url: supabaseConfig.url || "",
                      anonKey: supabaseConfig.anonKey || "",
                      configured: supabaseConfig.configured || false,
                    }
                  : { url: "", anonKey: "", configured: false },
                files: Object.entries(
                  finalData.files || streamedData.files || {}
                ).map(([filename, code]) => ({
                  filename,
                  code: typeof code === "string" ? code : code.code || "",
                })),
              });

              // Update user with project reference
              await User.findByIdAndUpdate(
                userId,
                {
                  $push: { projects: projectDoc._id },
                  $set: { lastActivity: new Date() },
                },
                { new: true }
              );
            }

            const createdVersion = await captureSnapshotSafe(projectDoc, {
              userId,
              source: "ai_generate",
              label:
                finalData.projectTitle ||
                streamedData.projectTitle ||
                "Initial generation",
            });
            await attachVersionToLatestAssistantMsg(sessionId, createdVersion);

            // Deduct tokens after completion
            if (
              finalData.usage &&
              finalData.usage.total_tokens &&
              userSubscription
            ) {
              await deductUserTokens(
                userId,
                userSubscription,
                finalData.usage.total_tokens,
                {
                  model: model,
                  usage: finalData.usage,
                  sessionId: sessionId,
                }
              );
            }
          } catch (error) {}
        },
      });

      // Send completion event with usage data if available
      sendEvent({
        type: "done",
        message: "Unified agent processing complete",
        usage: finalUsageData || null,
      });
      res.end();
    } catch (innerError) {
      // Error in unified agent streaming
      if (!res.writableEnded) {
        sendEvent({
          type: "error",
          message: innerError.message || "Stream error occurred",
        });
        res.end();
      }
    }
  } catch (error) {
    // Error in unified agent
    // Check if headers are already sent before trying to send error
    if (!res.headersSent) {
      return res.status(500).json({
        error: error.message || "Failed to process request",
      });
    }
    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          type: "error",
          message: error.message || "Failed to process request",
        })}\n\n`
      );
    }

    // Update database with error state
    try {
      const existingChat = await Chat.findOne({ sessionId });
      if (existingChat) {
        await Chat.findOneAndUpdate(
          { sessionId },
          {
            $push: {
              messages: {
                role: "assistant",
                content: `Error: ${error.message}`,
                timestamp: new Date(),
              },
            },
            $set: {
              "metadata.aiSuccess": false,
              "metadata.error": error.message,
            },
          },
          { new: true }
        );
      }
    } catch (dbError) {
      // Error updating database with error
    }

    if (!res.writableEnded) {
      res.end();
    }
  }
});

// Enhanced Unified Agent V2 - Multi-Step Reasoning (Reasoning → Planning → Execution → Reflection)
router.post("/unified-agent-v2", async (req, res) => {
  const {
    sessionId,
    prompt,
    userId,
    model = DEFAULT_MODELS.chatRoutes,
    templateType = "frontend",
    supabaseConfig = null,
  } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  if (!sessionId) {
    return res.status(400).json({ error: "SessionId is required" });
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: "Valid userId is required" });
  }

  // Check user tokens before processing
  try {
    const tokenCheck = await checkUserTokens(userId, 0);
    if (!tokenCheck.success) {
      return res.status(tokenCheck.error?.status || 403).json({
        error: tokenCheck.error?.message || "Token check failed",
        data: tokenCheck.error?.data,
      });
    }

    // Set headers for SSE
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    // Function to send SSE events
    const sendEvent = (data) => {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    // Send initial connection message
    sendEvent({
      type: "connected",
      message: "Enhanced agent V2 stream started",
    });

    // Store subscription for token deduction later
    const userSubscription = tokenCheck.subscription;
    let finalResult = null;

    try {
      // Get existing project if any
      const project = await Project.findOne({ sessionId });

      // Get conversation history
      const chat = await Chat.findOne({ sessionId });
      const conversationHistory = chat?.messages || [];

      // Get user details for chat
      const userDetails = await User.findById(userId).select(
        "name email avatar"
      );

      // Call enhanced agent V2 with streaming
      finalResult = await UnifiedAgentV2({
        userPrompt: prompt,
        project: project,
        conversationHistory: conversationHistory,
        model: model,
        onStream: (streamData) => {
          // Forward all stream events to client
          sendEvent(streamData);
        },
        userId: userId,
        sessionId: sessionId,
        templateType: templateType,
      });

      // Save to database
      try {
        // Build assistant message content
        const introText = finalResult.response || "";
        const titleText = finalResult.projectTitle || "";
        const explanationText = finalResult.explanation || "";

        let fullContent = introText;
        if (titleText) {
          fullContent += fullContent
            ? `\n\n## ${titleText}`
            : `## ${titleText}`;
        }
        if (explanationText) {
          fullContent += fullContent
            ? `\n\n${explanationText}`
            : explanationText;
        }

        const chatMessage = {
          role: "assistant",
          content: fullContent || "Code generated successfully",
          timestamp: new Date(),
          updates: finalResult.updates || [],
        };

        // Update or create chat
        const existingChat = await Chat.findOne({ sessionId });
        if (existingChat) {
          await Chat.findOneAndUpdate(
            { sessionId },
            {
              $push: {
                messages: {
                  $each: [
                    {
                      role: "user",
                      content: prompt,
                      timestamp: new Date(),
                      senderInfo: userDetails
                        ? {
                            userId: userDetails._id,
                            name: userDetails.name,
                            email: userDetails.email,
                            avatar: userDetails.avatar,
                          }
                        : undefined,
                    },
                    chatMessage,
                  ],
                },
              },
              $set: {
                "metadata.aiSuccess": true,
                "metadata.model": model,
                "metadata.agentVersion": "v2",
                ...(finalResult.metadata && {
                  "metadata.tokensUsed": finalResult.metadata.totalTokens || 0,
                  "metadata.executionTime":
                    finalResult.metadata.executionTime || 0,
                  "metadata.qualityScore":
                    finalResult.metadata.qualityScore || 0,
                }),
              },
            },
            { new: true }
          );
        } else {
          await Chat.create({
            userId: new mongoose.Types.ObjectId(userId),
            sessionId: sessionId,
            messages: [
              {
                role: "user",
                content: prompt,
                timestamp: new Date(),
                senderInfo: userDetails
                  ? {
                      userId: userDetails._id,
                      name: userDetails.name,
                      email: userDetails.email,
                      avatar: userDetails.avatar,
                    }
                  : undefined,
              },
              chatMessage,
            ],
            metadata: {
              model: model,
              aiSuccess: true,
              agentVersion: "v2",
              ...(finalResult.metadata && {
                tokensUsed: finalResult.metadata.totalTokens || 0,
                executionTime: finalResult.metadata.executionTime || 0,
                qualityScore: finalResult.metadata.qualityScore || 0,
              }),
            },
          });
        }

        // Update or create project
        let projectDoc = await Project.findOne({ sessionId });
        const isExistingProject = Boolean(projectDoc);
        if (projectDoc) {
          projectDoc.response = finalResult.response || "";
          projectDoc.updates = finalResult.updates || [];
          projectDoc.projectTitle = finalResult.projectTitle || "";
          projectDoc.explanation = finalResult.explanation || "";
          projectDoc.setupInstructions = finalResult.setupInstructions || "";
          projectDoc.files = Object.entries(finalResult.files || {}).map(
            ([filename, code]) => ({
              filename,
              code: typeof code === "string" ? code : code.code || "",
            })
          );
          await projectDoc.save();
        } else {
          projectDoc = await Project.create({
            sessionId: sessionId,
            userId: new mongoose.Types.ObjectId(userId),
            response: finalResult.response || "",
            updates: finalResult.updates || [],
            projectTitle: finalResult.projectTitle || "",
            explanation: finalResult.explanation || "",
            setupInstructions: finalResult.setupInstructions || "",
            templateType: templateType || "frontend",
            supabaseConfig: supabaseConfig
              ? {
                  url: supabaseConfig.url || "",
                  anonKey: supabaseConfig.anonKey || "",
                  configured: supabaseConfig.configured || false,
                }
              : { url: "", anonKey: "", configured: false },
            files: Object.entries(finalResult.files || {}).map(
              ([filename, code]) => ({
                filename,
                code: typeof code === "string" ? code : code.code || "",
              })
            ),
          });

          // Update user with project reference
          await User.findByIdAndUpdate(
            userId,
            {
              $push: { projects: projectDoc._id },
              $set: { lastActivity: new Date() },
            },
            { new: true }
          );
        }

        const createdVersion = await captureSnapshotSafe(projectDoc, {
          userId,
          source: isExistingProject ? "ai_edit" : "ai_generate",
          label: isExistingProject
            ? `AI update: ${String(prompt || "").slice(0, 80)}`
            : finalResult.projectTitle || "Initial generation",
        });
        await attachVersionToLatestAssistantMsg(sessionId, createdVersion);

        // Deduct tokens after completion
        if (
          finalResult.metadata &&
          finalResult.metadata.totalTokens &&
          userSubscription
        ) {
          await deductUserTokens(
            userId,
            userSubscription,
            finalResult.metadata.totalTokens,
            {
              model: model,
              usage: { total_tokens: finalResult.metadata.totalTokens },
              sessionId: sessionId,
            }
          );
        }
      } catch (dbError) {
        console.error("❌ Database error:", dbError.message);
      }

      // Send completion event
      sendEvent({
        type: "done",
        message: "Enhanced agent V2 processing complete",
        metadata: finalResult.metadata || null,
      });
      res.end();
    } catch (innerError) {
      console.error("❌ Enhanced agent V2 error:", innerError.message);
      if (!res.writableEnded) {
        sendEvent({
          type: "error",
          message: innerError.message || "Stream error occurred",
        });
        res.end();
      }
    }
  } catch (error) {
    console.error("❌ Enhanced agent V2 error:", error.message);
    if (!res.headersSent) {
      return res.status(500).json({
        error: error.message || "Failed to process request",
      });
    }
    sendEvent({
      type: "error",
      message: error.message || "Failed to process request",
    });
    res.end();

    // Update database with error state
    try {
      const existingChat = await Chat.findOne({ sessionId });
      if (existingChat) {
        await Chat.findOneAndUpdate(
          { sessionId },
          {
            $push: {
              messages: {
                role: "assistant",
                content: `Error: ${error.message}`,
                timestamp: new Date(),
              },
            },
            $set: {
              "metadata.aiSuccess": false,
              "metadata.error": error.message,
            },
          },
          { new: true }
        );
      }
    } catch (dbError) {
      console.error("❌ Database error:", dbError.message);
    }

    res.end();
  }
});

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
      // AI Enhancement Error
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

    if (!aiError && updatedProject) {
      const createdVersion = await captureSnapshotSafe(updatedProject, {
        userId: req.user?._id || req.user?.id || updatedProject.userId,
        source: "ai_edit",
        label: `AI: ${String(prompt || "Updated project").slice(0, 90)}`,
      });
      await attachVersionToLatestAssistantMsg(sessionId, createdVersion);
    }

    const refreshedChat = await Chat.findById(chat._id).lean();
    const finalChatMessages = (refreshedChat?.messages || updatedChat.messages).map((msg) => ({
      role: msg.role,
      content: msg.content,
      ...(msg.updates && { updates: msg.updates }),
      ...(msg.versionNumber && { versionNumber: msg.versionNumber }),
      timestamp: msg.timestamp,
    }));

    return res.status(200).json({
      success: !aiError,
      status: aiError ? "partial_success" : "complete_success",
      enhancedFiles: updatedProject.files,
      chat: {
        messages: finalChatMessages,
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
    // Enhance Chat Endpoint Error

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

    const chat = await Chat.findOne({ sessionId });
    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json({ messages: chat.messages });
  } catch (error) {
    // Error fetching chat history
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/chatHistory/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const limit = parseInt(req.query.limit) || 100;

    // Optimized: Fetch chats with minimal fields, then process messages efficiently
    const chats = await Chat.find({ userId })
      .select(
        "_id sessionId createdAt updatedAt messages.role messages.content messages.timestamp"
      )
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean();

    if (!chats.length) {
      return res.status(404).json({ error: "No chats found for this user" });
    }

    // Process chats to include only first user message and last message
    const optimizedChats = chats.map((chat) => {
      if (!chat.messages || chat.messages.length === 0) {
        return {
          _id: chat._id,
          sessionId: chat.sessionId,
          createdAt: chat.createdAt,
          updatedAt: chat.updatedAt,
          messages: [],
        };
      }

      // Find first user message for title
      const firstUserMessage = chat.messages.find((msg) => msg.role === "user");

      // Get last message for timestamp
      const lastMessage = chat.messages[chat.messages.length - 1];

      // Build messages array with only what we need
      const messages = [];
      if (firstUserMessage) {
        messages.push({
          role: firstUserMessage.role,
          content: firstUserMessage.content,
          timestamp: firstUserMessage.timestamp,
        });
      }

      // Add last message if it's different from first user message
      if (
        lastMessage &&
        (!firstUserMessage ||
          lastMessage.timestamp?.toString() !==
            firstUserMessage.timestamp?.toString())
      ) {
        messages.push({
          role: lastMessage.role,
          content: lastMessage.content,
          timestamp: lastMessage.timestamp,
        });
      }

      return {
        _id: chat._id,
        sessionId: chat.sessionId,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        messages,
      };
    });

    res.json(optimizedChats);
  } catch (error) {
    // Error fetching chat history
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

    res.json({
      files: project.files,
      currentVersion: project.currentVersion || 1,
      templateType: project.templateType || "frontend",
      supabaseConfig: project.supabaseConfig || {
        url: "",
        anonKey: "",
        configured: false,
      },
    });
  } catch (error) {
    // Error fetching project files
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//update project code files
router.put("/projects/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { files, templateType, supabaseConfig } = req.body;

    // Validation - files is optional if only updating config
    if (files !== undefined && !Array.isArray(files)) {
      return res.status(400).json({
        success: false,
        message: "Files must be an array if provided",
      });
    }

    // Validate each file (only if files array is provided)
    if (files && Array.isArray(files)) {
      for (const file of files) {
        if (!file.filename || typeof file.code !== "string") {
          return res.status(400).json({
            success: false,
            message: "Each file must have filename and code",
          });
        }
      }
    }

    // Find the project
    const project = await Project.findOne({ sessionId });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Optional: Add authentication check
    // if (project.userId.toString() !== req.user.id) {
    //   return res.status(403).json({
    //     success: false,
    //     message: 'Not authorized to update this project',
    //   });
    // }

    // Track changes for updates array
    const updates = [];

    // Process each incoming file (only if files array is provided)
    if (files && Array.isArray(files) && files.length > 0) {
      for (const newFile of files) {
        const existingFileIndex = project.files.findIndex(
          (f) => f.filename === newFile.filename
        );

        if (existingFileIndex !== -1) {
          // File exists - check if code changed
          const oldCode = project.files[existingFileIndex].code;

          if (oldCode !== newFile.code) {
            // Update existing file
            project.files[existingFileIndex].code = newFile.code;

            updates.push({
              operation: "update",
              file: newFile.filename,
            });
          }
        } else {
          // New file - add it
          project.files.push({
            filename: newFile.filename,
            code: newFile.code,
          });

          updates.push({
            operation: "create",
            file: newFile.filename,
          });
        }
      }
    }

    // Update templateType and supabaseConfig if provided
    if (templateType) {
      project.templateType = templateType;
    }
    if (supabaseConfig) {
      project.supabaseConfig = {
        url: supabaseConfig.url || "",
        anonKey: supabaseConfig.anonKey || "",
        configured: supabaseConfig.configured || false,
      };
    }

    // Optional: Handle deleted files (only if files array was provided)
    if (files && Array.isArray(files) && files.length > 0) {
      const incomingFilenames = files.map((f) => f.filename);
      const deletedFiles = project.files.filter(
        (f) => !incomingFilenames.includes(f.filename)
      );

      for (const deletedFile of deletedFiles) {
        updates.push({
          operation: "delete",
          file: deletedFile.filename,
        });
      }

      // Remove deleted files from project
      project.files = project.files.filter((f) =>
        incomingFilenames.includes(f.filename)
      );

      // Add updates to project history
      if (updates.length > 0) {
        project.updates.push(...updates);
      }
    }

    // Save the project
    await project.save();

    if (updates.length > 0) {
      await captureSnapshotSafe(project, {
        userId: req.user?._id || req.user?.id || project.userId,
        source: "manual_save",
        label: `Manual edit (${updates.length} file${updates.length > 1 ? "s" : ""})`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: {
        sessionId: project.sessionId,
        filesUpdated: updates.length,
        updates: updates,
        totalFiles: project.files.length,
        templateType: project.templateType,
        supabaseConfig: project.supabaseConfig,
      },
    });
  } catch (error) {
    // Error updating project
    return res.status(500).json({
      success: false,
      message: "Server error while updating project",
      error: error.message,
    });
  }
});

// Rename project route
router.put("/projects/:sessionId/rename", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { projectTitle } = req.body;

    // Validation
    if (
      !projectTitle ||
      typeof projectTitle !== "string" ||
      projectTitle.trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Project title must be a non-empty string",
      });
    }

    // Find the project
    const project = await Project.findOne({ sessionId });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Update the project title
    project.projectTitle = projectTitle.trim();
    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project renamed successfully",
      data: {
        sessionId: project.sessionId,
        projectTitle: project.projectTitle,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while renaming project",
      error: error.message,
    });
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
    // Error fetching project files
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
    // Error deleting project
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/projectDetails/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Select only necessary fields for security
    const project = await Project.findOne({ sessionId })
      .populate("collaborators.userId", "name email avatar")
      .populate("userId", "name email avatar");

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found",
      });
    }

    // Format the response data
    const responseData = {
      success: true,
      project,
    };

    res.status(200).json(responseData);
  } catch (error) {
    // Error fetching project details
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

// without chat Database
// router.post("/chatResponse",  async (req, res) => {
//   const { prompt, model, stream = false, userId } = req.body;

//   // Validate input
//   if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
//     return res.status(400).json({ error: "Valid prompt is required" });
//   }

// const estimatedTokensRequired = Math.ceil(prompt.length / 4) + 100; // Base + buffer for response

// // Check tokens for authenticated users with estimated requirement
// const tokenCheck = await checkUserTokens(userId, estimatedTokensRequired);
// if (!tokenCheck.success) {
//   return res.status(tokenCheck.error.status).json(tokenCheck.error);
// }

//   // Non-streaming response
//   if (!stream) {
//     try {
//       const result = await ChatResponse(prompt, model, false, true);

//       if (result.error) {
//         return res
//           .status(500)
//           .json({ error: result.error, details: result.details });
//       }

//       return res.json({
//         user: { role: "user", content: prompt },
//         ai: { role: "assistant", content: result.response },
//         usage: result.usage || null,
//       });
//     } catch (error) {
//       console.error("Non-streaming chat error:", error);
//       return res.status(500).json({ error: "Failed to generate response" });
//     }
//   }

//   // Streaming response
//   let streamResponse = null;
//   let streamEnded = false;
//   let usageData = null;

//   try {
//     // Set SSE headers
//     res.setHeader("Content-Type", "text/event-stream");
//     res.setHeader("Cache-Control", "no-cache");
//     res.setHeader("Connection", "keep-alive");
//     res.setHeader("Access-Control-Allow-Origin", "*");
//     res.flushHeaders();

//     streamResponse = await ChatResponse(prompt, model, true, true);

//     streamResponse.on("data", (data) => {
//       if (streamEnded) return;

//       try {
//         const parsed = JSON.parse(data.toString());

//         if (parsed.type === "content" && parsed.content) {
//           // Send content chunk
//           res.write(
//             `data: ${JSON.stringify({
//               type: "content",
//               content: parsed.content,
//             })}\n\n`
//           );
//         } else if (parsed.type === "complete") {
//           // Store usage data for final message
//           usageData = parsed.usage;

// console.log("📊 STREAMING USAGE STATS:", {
//   model: usageData?.model || model,
//   prompt_tokens: usageData?.prompt_tokens || 0,
//   completion_tokens: usageData?.completion_tokens || 0,
//   total_tokens: usageData?.total_tokens || 0,
//   credit_cost: usageData?.credit_cost || 0,
//   timestamp: new Date().toISOString(),
//   user_prompt_length: prompt.length,
//   response_length: parsed.content?.length || 0,
// });

//   if (usageData?.total_tokens) {
//     deductUserTokens(
//       userId,
//       tokenCheck.subscription,
//       usageData.total_tokens,
//       { model, usage: usageData }
//     );
//   }

//           // Send completion signal with usage data
//           res.write(
//             `data: ${JSON.stringify({
//               type: "complete",
//               usage: usageData,
//             })}\n\n`
//           );
//         }
//       } catch (parseError) {
//         console.error("Error parsing stream data:", parseError);
//         res.write(
//           `data: ${JSON.stringify({
//             type: "error",
//             error: "Parse error",
//           })}\n\n`
//         );
//       }
//     });

//     streamResponse.on("end", () => {
//       if (streamEnded) return;
//       streamEnded = true;

//       try {
//         // Send final done message
//         res.write(
//           `data: ${JSON.stringify({
//             type: "done",
//             usage: usageData || null,
//           })}\n\n`
//         );
//         res.end();
//       } catch (error) {
//         console.error("Error ending stream:", error);
//         res.end();
//       }
//     });

//     streamResponse.on("error", (err) => {
//       if (streamEnded) return;
//       streamEnded = true;

//       console.error("Stream error:", err);
//       res.write(
//         `data: ${JSON.stringify({
//           type: "error",
//           error: "Stream error occurred",
//         })}\n\n`
//       );
//       res.end();
//     });

//     // Handle client disconnect
//     req.on("close", () => {
//       if (streamResponse && typeof streamResponse.destroy === "function") {
//         streamResponse.destroy();
//       }
//     });

//     // Handle response close
//     res.on("close", () => {
//       if (streamResponse && typeof streamResponse.destroy === "function") {
//         streamResponse.destroy();
//       }
//     });
//   } catch (error) {
//     console.error("Error setting up stream:", error);

//     if (streamResponse && typeof streamResponse.destroy === "function") {
//       streamResponse.destroy();
//     }

//     if (!res.headersSent) {
//       return res.status(500).json({
//         error: "Failed to initiate stream",
//         details: error.message,
//       });
//     } else {
//       res.write(
//         `data: ${JSON.stringify({
//           type: "error",
//           error: "Failed to initiate stream",
//         })}\n\n`
//       );
//       res.end();
//     }
//   }
// });

//with chat Database
router.post("/chatResponse", async (req, res) => {
  const { prompt, model, stream = false, userId, sessionId } = req.body;

  if (!prompt || !model || !userId) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Ensure session exists or create one
  let chatSession;
  if (sessionId) {
    chatSession = await ChatSession.findById(sessionId);
  }
  if (!chatSession) {
    chatSession = await ChatSession.create({
      userId,
      title: `${prompt.substring(0, 40)}`,
    });
  }

  const estimatedTokensRequired = Math.ceil(prompt.length / 4) + 100; // Base + buffer for response

  // Check tokens for authenticated users with estimated requirement
  const tokenCheck = await checkUserTokens(userId, estimatedTokensRequired);
  if (!tokenCheck.success) {
    return res.status(tokenCheck.error.status).json(tokenCheck.error);
  }

  //for conversation history context for ai
  let conversationHistory = [];
  if (chatSession._id) {
    conversationHistory = await ChatMessage.find({
      sessionId: chatSession._id,
    })
      .sort({ createdAt: 1 }) // Oldest first to maintain conversation order
      .select("role content -_id") // Only get role and content fields
      .limit(20); // Limit to last 20 messages to avoid context overflow
  }

  // --- Non-streaming ---
  if (!stream) {
    try {
      const result = await ChatResponse(
        prompt,
        model,
        false,
        true,
        conversationHistory,
        userId,
        chatSession._id.toString()
      );

      if (result.error) {
        return res.status(500).json({ error: result.error });
      }

      await ChatMessage.insertMany([
        {
          sessionId: chatSession._id,
          userId,
          model,
          role: "user",
          content: prompt,
        },
        {
          sessionId: chatSession._id,
          userId,
          model,
          role: "assistant",
          content: result.response,
          usage: result.usage || {},
        },
      ]);

      // Deduct tokens for non-streaming response
      if (result.usage?.total_tokens) {
        deductUserTokens(
          userId,
          tokenCheck.subscription,
          result.usage.total_tokens,
          {
            model,
            usage: result.usage,
            requestType: "chat",
            sessionId: chatSession._id,
          }
        );
      }

      chatSession.updatedAt = new Date();
      await chatSession.save();

      return res.json({
        sessionId: chatSession._id,
        user: { role: "user", content: prompt },
        ai: { role: "assistant", content: result.response },
        usage: result.usage,
      });
    } catch (error) {
      // Chat error
      return res.status(500).json({ error: "Failed to generate response" });
    }
  }

  // --- Streaming ---
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  // Send sessionId immediately if this is a new session
  if (!sessionId) {
    res.write(
      `data: ${JSON.stringify({
        type: "session",
        sessionId: chatSession._id,
      })}\n\n`
    );
  }

  let collectedResponse = "";
  let usageData = null;

  try {
    const streamResponse = await ChatResponse(
      prompt,
      model,
      true,
      true,
      conversationHistory,
      userId,
      chatSession._id.toString()
    );

    if (!streamResponse || streamResponse.error || typeof streamResponse.on !== "function") {
      res.write(
        `data: ${JSON.stringify({
          type: "error",
          error: streamResponse?.error || "Failed to start chat stream.",
        })}\n\n`
      );
      res.end();
      return;
    }

    streamResponse.on("data", async (data) => {
      const parsed = JSON.parse(data.toString());
      if (parsed.type === "content") {
        collectedResponse += parsed.content;
        res.write(
          `data: ${JSON.stringify({
            type: "content",
            content: parsed.content,
          })}\n\n`
        );
      } else if (parsed.type === "complete") {
        usageData = parsed.usage;

        if (usageData?.total_tokens) {
          deductUserTokens(
            userId,
            tokenCheck.subscription,
            usageData.total_tokens,
            {
              model,
              usage: usageData,
              requestType: "chat",
              sessionId: chatSession._id,
            }
          );
        }

        res.write(
          `data: ${JSON.stringify({ type: "complete", usage: usageData })}\n\n`
        );
      }
    });

    streamResponse.on("end", async () => {
      await ChatMessage.insertMany([
        {
          sessionId: chatSession._id,
          userId,
          model,
          role: "user",
          content: prompt,
        },
        {
          sessionId: chatSession._id,
          userId,
          model,
          role: "assistant",
          content: collectedResponse,
          usage: usageData || {},
        },
      ]);

      chatSession.updatedAt = new Date();
      await chatSession.save();

      res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
      res.end();
    });

    streamResponse.on("error", (err) => {
      // Stream error
      res.write(
        `data: ${JSON.stringify({ type: "error", error: "Stream failed" })}\n\n`
      );
      res.end();
    });
  } catch (err) {
    // Stream setup failed
    res.status(500).json({ error: "Stream initialization failed" });
  }
});

// Add route to fetch session messages
router.get("/chat-sessions/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const messages = await ChatMessage.find({ sessionId }).sort({
      createdAt: 1,
    });
    res.json({ messages });
  } catch (error) {
    // Failed to load session
    res.status(500).json({ error: "Failed to load session" });
  }
});

//fetch all chat sessions for user
router.get("/chat-sessions/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const sessions = await ChatSession.find({ userId }).sort({
      updatedAt: -1,
    });
    res.json({ sessions });
  } catch (error) {
    // Failed to load user sessions
    res.status(500).json({ error: "Failed to load user sessions" });
  }
});

router.get("/fetch-all-projects", async (req, res) => {
  try {
    const projects = await Project.find(
      {},
      {
        projectTitle: 1,
        explanation: 1,
        sessionId: 1,
        createdAt: 1,
      }
    ).populate("userId", "name email avatar");

    res.json({ projects });
  } catch (error) {
    // Error fetching all projects
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//delete projet by sessionId
router.delete("/delete-project-by-session/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Find and delete project and chat
    const [project, chat] = await Promise.all([
      Project.findOneAndDelete({ sessionId }),
      Chat.findOneAndDelete({ sessionId }),
    ]);

    if (!project && !chat) {
      return res.status(404).json({
        success: false,
        error: "Project and chat not found",
      });
    }

    // Remove references from user(s)
    const updatePromises = [];

    if (project?.userId) {
      updatePromises.push(
        User.findByIdAndUpdate(project.userId, {
          $pull: { projects: project._id },
        })
      );
    }

    if (chat?.userId) {
      updatePromises.push(
        User.findByIdAndUpdate(chat.userId, { $pull: { chats: chat._id } })
      );
    }

    if (updatePromises.length > 0) {
      await Promise.all(updatePromises);
    }

    res.json({
      success: true,
      message:
        "Project, associated chat, and user references removed successfully",
      data: {
        projectDeleted: !!project,
        chatDeleted: !!chat,
        usersUpdated: updatePromises.length,
      },
    });
  } catch (error) {
    // Error deleting project
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
    });
  }
});

//bulk delete projects by sessionIds
router.delete("/bulk-delete-projects", async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { sessionIds } = req.body;

    // Validation
    if (!sessionIds) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        error: "sessionIds field is required",
      });
    }

    if (!Array.isArray(sessionIds)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        error: "sessionIds must be an array",
      });
    }

    if (sessionIds.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        error: "sessionIds array cannot be empty",
      });
    }

    // Validate and sanitize sessionIds
    const validSessionIds = sessionIds.filter(
      (id) => id && typeof id === "string" && id.trim() !== ""
    );

    if (validSessionIds.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        error: "No valid sessionIds provided",
      });
    }

    // Find projects and chats to be deleted to get their IDs and user references
    const projectsToDelete = await Project.find({
      sessionId: { $in: validSessionIds },
    }).session(session);

    const chatsToDelete = await Chat.find({
      sessionId: { $in: validSessionIds },
    }).session(session);

    // Get all unique user IDs that need to be updated
    const userIds = [
      ...new Set([
        ...projectsToDelete.map((p) => p.userId?.toString()).filter(Boolean),
        ...chatsToDelete.map((c) => c.userId?.toString()).filter(Boolean),
      ]),
    ];

    // Get project and chat IDs for user reference removal
    const projectIdsToRemove = projectsToDelete.map((p) => p._id);
    const chatIdsToRemove = chatsToDelete.map((c) => c._id);

    // If nothing exists to delete, return early
    if (projectsToDelete.length === 0 && chatsToDelete.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        success: false,
        message: "No projects or chats found with the provided sessionIds",
        data: {
          nonExistentSessionIds: validSessionIds,
          projectsDeleted: 0,
          chatsDeleted: 0,
        },
      });
    }

    // Delete projects and chats
    const [deleteProjectsResult, deleteChatsResult] = await Promise.all([
      Project.deleteMany({ sessionId: { $in: validSessionIds } }).session(
        session
      ),
      Chat.deleteMany({ sessionId: { $in: validSessionIds } }).session(session),
    ]);

    // Remove references from users if there are any users to update
    if (userIds.length > 0) {
      await User.updateMany(
        { _id: { $in: userIds } },
        {
          $pull: {
            projects: { $in: projectIdsToRemove },
            chats: { $in: chatIdsToRemove },
          },
        }
      ).session(session);
    }

    // Get non-existent sessionIds for response
    const existingSessionIds = [
      ...new Set([
        ...projectsToDelete.map((p) => p.sessionId),
        ...chatsToDelete.map((c) => c.sessionId),
      ]),
    ];
    const nonExistentSessionIds = validSessionIds.filter(
      (id) => !existingSessionIds.includes(id)
    );

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message:
        "Projects, associated chats, and user references removed successfully",
      data: {
        projectsDeleted: deleteProjectsResult.deletedCount,
        chatsDeleted: deleteChatsResult.deletedCount,
        totalDeleted:
          deleteProjectsResult.deletedCount + deleteChatsResult.deletedCount,
        usersUpdated: userIds.length,
      },
      metadata: {
        sessionIdsRequested: sessionIds.length,
        sessionIdsProcessed: existingSessionIds.length,
        nonExistentSessionIds: nonExistentSessionIds,
        invalidSessionIds: sessionIds.length - validSessionIds.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    // Error bulk deleting projects
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      ...(process.env.NODE_ENV === "development" && { details: error.message }),
    });
  }
});

// Stop generation endpoint
router.post("/stop-generation", async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }

    const chat = await Chat.findOne({ sessionId });
    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    // Mark as stopped in metadata
    chat.metadata = chat.metadata || {};
    chat.metadata.stopped = true;
    chat.metadata.streaming = false;

    // Update the last message to indicate it was stopped
    if (chat.messages && chat.messages.length > 0) {
      const lastMessage = chat.messages[chat.messages.length - 1];
      if (lastMessage.role === "assistant") {
        // Appending to existing assistant message
        if (!lastMessage.content.includes(" Response stopped by user")) {
          lastMessage.content += "\n\n> Response stopped by user.";
        }
      } else {
        // If last message was user (e.g. stopped before any content generated), add assistant message
        chat.messages.push({
          role: "assistant",
          content: "> Response stopped by user.",
          timestamp: new Date(),
        });
      }
    }

    await chat.save();

    res.json({ success: true, message: "Generation stopped recorded" });
  } catch (error) {
    console.error("Error stopping generation:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Rename project
router.put("/chats/projects/:sessionId/rename", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { projectTitle } = req.body;

    // Validate input
    if (
      !projectTitle ||
      typeof projectTitle !== "string" ||
      projectTitle.trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Project title must be a non-empty string",
      });
    }

    // Find and update the project
    const project = await Project.findOne({ sessionId });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Update the project title
    project.projectTitle = projectTitle.trim();
    await project.save();

    // Log the activity
    await createLog({
      userId: project.userId,
      activity: "PROJECT_RENAME",
      description: `Project renamed to: ${projectTitle.trim()}`,
      status: "success",
    });

    return res.status(200).json({
      success: true,
      message: "Project renamed successfully",
      projectTitle: project.projectTitle,
    });
  } catch (error) {
    console.error("Error renaming project:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      details: error.message,
    });
  }
});

module.exports = router;
