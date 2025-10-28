const express = require("express");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const ChatSession = require("../models/ChatSessionSchema");
const ChatMessage = require("../models/ChatMessageSchema");
const { v4: uuidv4 } = require("uuid");
const  generateCodeFromAI  = require("../services/ClaudeService");
const mongoose = require("mongoose");
const User = require("../models/User");
const enhanceGeneratedCode = require("../services/CodeEnhancer");
const ChatResponse = require("../services/ChatAssistant");
const { createLog } = require("../utils/activityLogger");
const { checkUserTokens, deductUserTokens } = require("../utils/userTokenManager");
const fullStackGeneratorAgent = require("../services/FullStackService");
const FullStackGenerator = require("../services/FullStackGeneratorWithStreaming");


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
            console.log(
              "Claude API authentication failed, falling back to Gemini:",
              aiResponse.details
            );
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
          console.log(
            "Claude API authentication failed, falling back to Gemini:",
            claudeError.response?.error?.message || claudeError.message
          );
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
            console.log(
              "Claude API authentication failed, falling back to Gemini:",
              aiResponse.details
            );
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
          console.log(
            "Claude API authentication failed, falling back to Gemini:",
            claudeError.response?.error?.message || claudeError.message
          );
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

//streaming code generator
router.post("/generate-code/stream", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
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

  try {
    // Send initial connection message
    sendEvent({ type: "connected", message: "Stream started" });

    // Call AI service with streaming callback
    await FullStackGenerator(prompt, (streamData) => {
      sendEvent(streamData);
    });

    // Send completion event
    sendEvent({ type: "done", message: "Generation complete" });
    res.end();
  } catch (error) {
    console.error("Error generating code:", error);
    sendEvent({
      type: "error",
      message: error.message || "Failed to generate code",
    });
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

//update project code files
router.put("/projects/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { files } = req.body;

    // Validation
    if (!files || !Array.isArray(files)) {
      return res.status(400).json({
        success: false,
        message: "Files array is required",
      });
    }

    // Validate each file
    for (const file of files) {
      if (!file.filename || typeof file.code !== "string") {
        return res.status(400).json({
          success: false,
          message: "Each file must have filename and code",
        });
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

    // Process each incoming file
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

    // Optional: Handle deleted files
    // Check if any files in the project are not in the incoming files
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

    // Save the project
    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: {
        sessionId: project.sessionId,
        filesUpdated: updates.length,
        updates: updates,
        totalFiles: project.files.length,
      },
    });
  } catch (error) {
    console.error("Error updating project:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating project",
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
    chatSession = await ChatSession.create({ userId ,title: `${prompt.substring(0,40)}` });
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
        conversationHistory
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

      chatSession.updatedAt = new Date();
      await chatSession.save();

      return res.json({
        sessionId: chatSession._id,
        user: { role: "user", content: prompt },
        ai: { role: "assistant", content: result.response },
        usage: result.usage,
      });
    } catch (error) {
      console.error("Chat error:", error);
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
      conversationHistory
    );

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
                      console.log("📊 STREAMING USAGE STATS:", {
                        model: usageData?.model || model,
                        prompt_tokens: usageData?.prompt_tokens || 0,
                        completion_tokens: usageData?.completion_tokens || 0,
                        total_tokens: usageData?.total_tokens || 0,
                        credit_cost: usageData?.credit_cost || 0,
                        timestamp: new Date().toISOString(),
                        user_prompt_length: prompt.length,
                        response_length: parsed.content?.length || 0,
                      });

                      if (usageData?.total_tokens) {
                        deductUserTokens(
                          userId,
                          tokenCheck.subscription,
                          usageData.total_tokens,
                          { model, usage: usageData }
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
      console.error("Stream error:", err);
      res.write(
        `data: ${JSON.stringify({ type: "error", error: "Stream failed" })}\n\n`
      );
      res.end();
    });
  } catch (err) {
    console.error("Stream setup failed:", err);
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
    console.error("Failed to load session:", error);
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
  }
  catch (error) {
    console.error("Failed to load user sessions:", error);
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
    console.error("Error fetching all projects:", error);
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
    console.error("Error deleting project:", error);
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

    console.error("Error bulk deleting projects:", error);

    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      ...(process.env.NODE_ENV === "development" && { details: error.message }),
    });
  }
});

module.exports = router;
