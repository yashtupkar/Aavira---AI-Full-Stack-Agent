// const express = require("express");
// const WebCloner = require("../services/WebCloneService");
// const router = express.Router();

// router.post("/scrape", async (req, res) => {
//   const {  scrapeWebsite } = require("../webScrapper/scraper");
//     const { url } = req.body;
//     if (!url) {
//         return res.status(400).json({ error: "URL is required" });
//     }
//     try {
//         const data = await scrapeWebsite(url);

//         res.json(data);

//     }
//     catch (error) {
//         console.error("Scraping error:", error);
//         res.status(500).json({ error: "Failed to scrape the website" });
//     }
// });

// module.exports = router;

// const express = require("express");
// const mongoose = require("mongoose");
// const WebCloner = require("../services/WebCloneService");
// const { scrapeWebsite } = require("../webScrapper/scraper");
// const Chat = require("../models/ChatSchema");
// const Project = require("../models/ProjectSchema");
// const User = require("../models/User");
// const { v4: uuidv4 } = require("uuid");

// const router = express.Router();

// router.post("/scrape-and-clone", async (req, res) => {
//   const { url, userId, } = req.body;

//   // Input validation
//   if (!url) {
//     return res.status(400).json({ error: "URL is required" });
//   }

//   if (!userId) {
//     return res.status(400).json({ error: "User ID is required" });
//   }

//     const sessionId = uuidv4();

//   let aiError = null;
//   let cloneResult = null;

//   try {
//     // Step 1: Scrape the website
//     const scrapedData = await scrapeWebsite(url);
//     const { htmlContent } = scrapedData;

//     // Step 2: Send immediate response to client
//     res.json({
//       success: true,
//       htmlContent,
//       styles,
//       screenshot,
//       message: "Website scraped successfully. Processing clone...",
//     });

//     // Step 3: Process with AI (async, after response sent)
//     try {
//       cloneResult = await WebCloner(htmlContent, styles, screenshot);
//     } catch (error) {
//       console.error("AI processing error:", error);
//       aiError = error;
//     }

//     // Step 4: Save to database
//     await saveToDatabase({
//       userId,
//       sessionId,
//       prompt:  `Clone website: ${url}`,
//       cloneResult,
//       aiError,
//     });
//   } catch (error) {
//     console.error("Scraping error:", error);

//     // Only send response if headers haven't been sent
//     if (!res.headersSent) {
//       return res.status(500).json({
//         error: "Failed to scrape the website",
//         details:
//           process.env.NODE_ENV === "development" ? error.message : undefined,
//       });
//     }

//     // Log the error for monitoring
//     console.error("Post-response error:", error);
//   }
// });

// /**
//  * Save chat and project data to database
//  */
// async function saveToDatabase({
//   userId,
//   sessionId,
//   prompt,
//   cloneResult,
//   aiError,
// }) {
//   try {
//     const messages = [
//       { role: "user", content: prompt },
//       {
//         role: "assistant",
//         content: aiError
//           ? `Error: ${aiError.message}`
//           : cloneResult?.response || "Processing...",
//         updates: aiError ? "No updates generated" : cloneResult?.updates || [],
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
//               code: aiError.code || "UNKNOWN_ERROR",
//               timestamp: new Date(),
//             }
//           : null,
//         aiSuccess: !aiError,
//         timestamp: new Date(),
//       },
//     };

//     // Create chat and project in parallel
//     const [savedChat, savedProject] = await Promise.all([
//       Chat.create(chatData),
//       !aiError && cloneResult
//         ? Project.create({
//             sessionId,
//             userId: new mongoose.Types.ObjectId(userId),
//             response: cloneResult.response,
//             updates: cloneResult.updates || [],
//             projectTitle: cloneResult.projectTitle || "Untitled Project",
//             explanation: cloneResult.explanation || "No explanation provided",
//             files: Object.entries(cloneResult.files || {}).map(
//               ([filename, file]) => ({
//                 filename,
//                 code: file.code || "",
//               })
//             ),
//           })
//         : null,
//     ]);

//     // Update user document with references
//     await User.findByIdAndUpdate(
//       userId,
//       {
//         $push: {
//           chats: savedChat._id,
//           ...(savedProject && { projects: savedProject._id }),
//         },
//         $set: {
//           lastActivity: new Date(),
//         },
//       },
//       { new: true }
//     );

//     console.log(
//       `Successfully saved chat ${savedChat._id}${
//         savedProject ? ` and project ${savedProject._id}` : ""
//       }`
//     );

//     return { savedChat, savedProject };
//   } catch (dbError) {
//     console.error("Database save error:", dbError);
//     // Consider implementing a retry mechanism or dead letter queue here
//     throw dbError;
//   }
// }

// module.exports = router;

const express = require("express");
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const WebCloner = require("../services/WebCloneService");
const WebClonerWithStreaming = require("../services/WebClonerWithStreaming");
const { scrapeWebsite } = require("../webScrapper/scraper");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const User = require("../models/User");
const {
  checkUserTokens,
  deductUserTokens,
} = require("../utils/userTokenManager");
const { createLog } = require("../utils/activityLogger");
const { DEFAULT_MODELS } = require("../config/models");

const router = express.Router();

// Helper function to update project incrementally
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
    console.error("Error updating project incrementally:", error);
    throw error;
  }
}

// ✅ Route: Create session for streaming web cloning
router.post("/create-clone-session", async (req, res) => {
  try {
    const {
      url,
      userId,
      model = DEFAULT_MODELS.webCloner,
    } = req.body;

    if (!url || typeof url !== "string" || url.trim() === "") {
      return res.status(400).json({
        error: "Invalid URL",
        details: "URL must be a non-empty string",
        code: "INVALID_URL",
      });
    }

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        error: "Invalid user ID",
        details: "Must provide a valid MongoDB ObjectId",
        code: "INVALID_USER_ID",
      });
    }

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({
        error: "User not found",
        details: "No user exists with the provided ID",
        code: "USER_NOT_FOUND",
      });
    }

    const sessionId = uuidv4();
    const prompt = `Clone website: ${url}`;

    const chatData = {
      userId: new mongoose.Types.ObjectId(userId),
      sessionId,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      metadata: {
        model,
        streaming: false,
        aiSuccess: false,
        mode: "web-cloner",
        url,
      },
    };

    const projectData = {
      sessionId,
      userId: new mongoose.Types.ObjectId(userId),
      response: "",
      updates: [],
      projectTitle: "",
      explanation: "",
      files: [],
      setupInstructions: "",
    };

    const [savedChat, savedProject] = await Promise.all([
      Chat.create(chatData),
      Project.create(projectData),
    ]);

    await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          chats: savedChat._id,
          projects: savedProject._id,
        },
        $set: { lastActivity: new Date() },
      },
      { new: true }
    );

    await createLog({
      userId: new mongoose.Types.ObjectId(userId),
      username: existingUser.name,
      activity: "WEB_CLONER_SESSION",
      description: `User ${existingUser.name} initiated a web cloning session for ${url}`,
      status: "info",
    });

    return res.status(201).json({
      success: true,
      sessionId,
      prompt,
      model,
      url,
    });
  } catch (error) {
    console.error("Create clone session error:", error);
    return res.status(500).json({
      error: "Failed to create clone session",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// ✅ Route: Scrape & Clone Website (Streaming)
router.post("/scrape-and-clone/stream", async (req, res) => {
  let { sessionId, url, userId, model } = req.body;

  if (!url || typeof url !== "string" || url.trim() === "") {
    return res.status(400).json({ error: "URL is required" });
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: "Valid userId is required" });
  }

  const modelToUse = model || DEFAULT_MODELS.webCloner;
  if (!sessionId || typeof sessionId !== "string" || sessionId.trim() === "") {
    sessionId = uuidv4();
  }

  let sendEvent;

  try {
    const tokenCheck = await checkUserTokens(userId, 0);
    if (!tokenCheck.success) {
      return res.status(tokenCheck.error?.status || 403).json({
        error: tokenCheck.error?.message || "Token check failed",
        data: tokenCheck.error?.data,
      });
    }

    // Ensure chat and project exist for the session
    let chatRecord = await Chat.findOne({ sessionId });
    if (!chatRecord) {
      const prompt = `Clone website: ${url}`;
      chatRecord = await Chat.create({
        userId: new mongoose.Types.ObjectId(userId),
        sessionId,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        metadata: {
          model: modelToUse,
          streaming: false,
          aiSuccess: false,
          mode: "web-cloner",
          url,
        },
      });

      const projectRecord = await Project.create({
        sessionId,
        userId: new mongoose.Types.ObjectId(userId),
        response: "",
        updates: [],
        projectTitle: "",
        explanation: "",
        files: [],
        setupInstructions: "",
      });

      await User.findByIdAndUpdate(
        userId,
        {
          $addToSet: {
            chats: chatRecord._id,
            projects: projectRecord._id,
          },
          $set: { lastActivity: new Date() },
        },
        { new: true }
      );
    }

    await Chat.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          "metadata.streaming": true,
          "metadata.model": modelToUse,
          "metadata.mode": "web-cloner",
          "metadata.url": url,
          "metadata.aiSuccess": false,
        },
      },
      { new: true }
    );

    await Project.findOneAndUpdate(
      { sessionId },
      {
        $setOnInsert: {
          sessionId,
          userId: new mongoose.Types.ObjectId(userId),
          response: "",
          updates: [],
          projectTitle: "",
          explanation: "",
          files: [],
          setupInstructions: "",
        },
      },
      { upsert: true, new: true }
    );

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (typeof res.flushHeaders === "function") {
      res.flushHeaders();
    }

    sendEvent = (data) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
      }
    };

    sendEvent({ type: "connected", message: "Stream started", sessionId });

    const userSubscription = tokenCheck.subscription;
    let finalUsageData = null;

    const streamedData = {
      response: "",
      updates: [],
      projectTitle: "",
      explanation: "",
      files: {},
      setupInstructions: "",
    };

    try {
      sendEvent({ type: "status", message: "Scraping website..." });
      const { htmlContent, styles, screenshot } = await scrapeWebsite(url);
      console.log("✅ Website scraped successfully.");
      sendEvent({ type: "status", message: "Website scraped successfully." });

      sendEvent({ type: "status", message: "Starting AI cloning process..." });
      await WebClonerWithStreaming(
        htmlContent,
        styles,
        screenshot,
        url,
        modelToUse,
        (streamData) => {
          sendEvent({ ...streamData, sessionId });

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

          if (
            streamData.type === "file_complete" ||
            streamData.type === "title" ||
            streamData.type === "explanation" ||
            streamData.type === "setup"
          ) {
            updateProjectIncremental(sessionId, {
              projectTitle: streamedData.projectTitle,
              explanation: streamedData.explanation,
              setupInstructions: streamedData.setupInstructions,
              files: streamedData.files,
              updates: streamedData.updates,
              response: streamedData.response,
            }).catch((err) => {
              console.error("Error updating project in database:", err);
            });
          }
        },
        async (finalData) => {
          try {
            if (finalData.usage) {
              finalUsageData = finalData.usage;
            }

            await updateProjectIncremental(sessionId, finalData);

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
              fullContent = "Website cloning completed";
            }

            const chatMessage = {
              role: "assistant",
              content: fullContent,
              title: titleText || undefined,
              explanation: explanationText || undefined,
              updates: finalData.updates || [],
              model: modelToUse,
              usage: finalData.usage || null,
            };

            await Chat.findOneAndUpdate(
              { sessionId },
              {
                $push: { messages: chatMessage },
                $set: {
                  "metadata.aiSuccess": true,
                  "metadata.model": modelToUse,
                  "metadata.streaming": false,
                  ...(finalData.usage && {
                    "metadata.tokensUsed": finalData.usage.total_tokens || 0,
                    "metadata.promptTokens": finalData.usage.prompt_tokens || 0,
                    "metadata.completionTokens":
                      finalData.usage.completion_tokens || 0,
                  }),
                },
              },
              { new: true, upsert: true }
            );

            await Project.findOneAndUpdate(
              { sessionId },
              {
                $set: {
                  sessionId,
                  userId: new mongoose.Types.ObjectId(userId),
                  response: finalData.response || "",
                  updates: finalData.updates || [],
                  projectTitle: finalData.projectTitle || "Untitled Project",
                  explanation: finalData.explanation || "No explanation provided",
                  files: Object.entries(finalData.files || {}).map(
                    ([filename, code]) => ({
                      filename,
                      code: typeof code === "string" ? code : code.code || "",
                    })
                  ),
                  setupInstructions: finalData.setupInstructions || "",
                },
              },
              { upsert: true, new: true }
            );

            await User.findByIdAndUpdate(
              userId,
              {
                $set: { lastActivity: new Date() },
              },
              { new: true }
            );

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
                  model: modelToUse,
                  usage: finalData.usage,
                  sessionId,
                  requestType: "web_clone"
                }
              );
            }
          } catch (error) {
            console.error("Error in final database update:", error);
          }
        }
      );

      sendEvent({
        type: "done",
        message: "Cloning complete",
        sessionId,
        usage: finalUsageData || null,
      });
      res.end();
    } catch (innerError) {
      console.error("Error in streaming:", innerError);
      sendEvent({
        type: "error",
        message: innerError.message || "Stream error occurred",
      });
      await Chat.findOneAndUpdate(
        { sessionId },
        {
          $set: {
            "metadata.streaming": false,
            "metadata.aiSuccess": false,
            "metadata.error": innerError.message,
          },
        }
      );
      res.end();
    }
  } catch (error) {
    console.error("Error cloning website:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        error: error.message || "Failed to clone website",
      });
    }

    if (sendEvent) {
      sendEvent({
        type: "error",
        message: error.message || "Failed to clone website",
      });
    }

    await Chat.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          "metadata.streaming": false,
          "metadata.aiSuccess": false,
          "metadata.error": error.message,
        },
        $push: {
          messages: {
            role: "assistant",
            content: `Error: ${error.message}`,
          },
        },
      },
      { upsert: true }
    );

    res.end();
  }
});

// ✅ Route: Scrape & Clone Website
// router.post("/scrape-and-clone", async (req, res) => {
//   const { url, userId, model } = req.body;

//   if (!url) return res.status(400).json({ error: "URL is required" });
//   if (!userId) return res.status(400).json({ error: "User ID is required" });

//   const sessionId = uuidv4();
//   let aiError = null;
//   let cloneResult = null;

//   try {
//     // Step 1: Scrape website
//     const { htmlContent, styles, screenshot } = await scrapeWebsite(url);

//     // Step 2: Send immediate success response
//     res.json({
//       success: true,
//       htmlContent,
//       styles,
//       screenshot,
//       message: "Website scraped successfully. Processing clone...",
//     });

//     // Step 3: Process clone via AI (async after response)
//     try {
//       cloneResult = await WebCloner(htmlContent, styles,screenshot, url, model);
//     } catch (error) {
//       console.error("AI processing error:", error);
//       aiError = error;
//     }

//     // Step 4: Save data to DB
//     await saveToDatabase({
//       userId,
//       sessionId,
//       prompt: `Clone website: ${url}`,
//       cloneResult,
//       aiError,
//     });
//   } catch (error) {
//     console.error("Scraping error:", error);

//     if (!res.headersSent) {
//       return res.status(500).json({
//         error: "Failed to scrape the website",
//         details:
//           process.env.NODE_ENV === "development" ? error.message : undefined,
//       });
//     }

//     console.error("Post-response error:", error);
//   }
// });

router.post("/scrape-and-clone", async (req, res) => {
  const { url, userId, model } = req.body;

  if (!url) return res.status(400).json({ error: "URL is required" });
  if (!userId) return res.status(400).json({ error: "User ID is required" });

  const sessionId = uuidv4();

  try {
    // Step 1: Scrape website
    const { htmlContent, styles, screenshot } = await scrapeWebsite(url);
    console.log("✅ Website scraped successfully.");

    // Step 2: AI cloning
    console.log("⚙️ Starting AI cloning process...");
    const cloneResult = await WebCloner(
      htmlContent,
      styles,
      screenshot,
      url,
      model
    );
    console.log("✅ AI cloning completed.");

    // Step 3: Save to database
    await saveToDatabase({
      userId,
      sessionId,
      prompt: `Clone website: ${url}`,
      cloneResult,
      aiError: cloneResult.error || null,
    });
    console.log("💾 Cloning result saved to database.");

    // Step 4: Send success response AFTER full process
    res.json({
      success: true,
      message: "Website cloned successfully.",
      url,
      sessionId,
      htmlContent,
      styles,
      screenshot,
      cloneResult,
    });
  } catch (error) {
    console.error("❌ Error during scrape or clone:", error);
    res.status(500).json({
      error: "Failed to scrape or clone the website",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// ✅ Helper: Save chat & project to database
async function saveToDatabase({
  userId,
  sessionId,
  prompt,
  cloneResult,
  aiError,
}) {
  try {
    const messages = [
      { role: "user", content: prompt },
      {
        role: "assistant",
        content: aiError
          ? `Error: ${aiError.message}`
          : cloneResult?.response || "Processing...",
        updates: aiError ? "No updates generated" : cloneResult?.updates || [],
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
              code: aiError.code || "UNKNOWN_ERROR",
              timestamp: new Date(),
            }
          : null,
        aiSuccess: !aiError,
        timestamp: new Date(),
      },
    };

    // Parallel DB write (Chat + Project)
    const [savedChat, savedProject] = await Promise.all([
      Chat.create(chatData),
      !aiError && cloneResult
        ? Project.create({
            sessionId,
            userId: new mongoose.Types.ObjectId(userId),
            response: cloneResult.response,
            updates: cloneResult.updates || [],
            projectTitle: cloneResult.projectTitle || "Untitled Project",
            explanation: cloneResult.explanation || "No explanation provided",
            files: Object.entries(cloneResult.files || {}).map(
              ([filename, file]) => ({
                filename,
                code: file.code || "",
              })
            ),
          })
        : null,
    ]);

    // Update user references
    await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          chats: savedChat._id,
          ...(savedProject && { projects: savedProject._id }),
        },
        $set: { lastActivity: new Date() },
      },
      { new: true }
    );

    console.log(
      `✅ Saved chat ${savedChat._id}${
        savedProject ? ` and project ${savedProject._id}` : ""
      }`
    );

    return { savedChat, savedProject };
  } catch (dbError) {
    console.error("Database save error:", dbError);
    throw dbError;
  }
}

module.exports = router;
