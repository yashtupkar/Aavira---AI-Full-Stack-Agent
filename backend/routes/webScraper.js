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
const { scrapeWebsite } = require("../webScrapper/scraper");
const Chat = require("../models/ChatSchema");
const Project = require("../models/ProjectSchema");
const User = require("../models/User");

const router = express.Router();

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
