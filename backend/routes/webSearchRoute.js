const express = require("express");
const router = express.Router();
const webSearchService = require("../services/WebSearchService");
const {
  checkUserTokens,
  deductUserTokens,
} = require("../utils/userTokenManager");
const ChatSession = require("../models/ChatSessionSchema");
const ChatMessage = require("../models/ChatMessageSchema");

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;

// router.post("/search", async (req, res) => {
//   try {
//     const { query, model, maxResults, searchDomainFilter } = req.body;

//     if (!query) {
//       return res.status(400).json({
//         success: false,
//         error: "Query parameter is required",
//       });
//     }

//     const options = {
//       model: model || "sonar",
//       maxResults: maxResults || 5,
//       includeImages: true,
//       includeVideos: true,
//       searchDomainFilter: searchDomainFilter,
//     };

//     const result = await webSearchService.search(
//       PERPLEXITY_API_KEY,
//       query,
//       options
//     );

//     if (!result.success) {
//       return res.status(result.statusCode || 500).json(result);
//     }

//     // Return in the format frontend expects
//     res.json({
//       success: true,
//       data: {
//         answer: result.results.answer,
//         sources: result.rawResponse.citations,
//         images: result.results.images || [],
//         videos: result.results.videos || [],
//         model: result.results.model,
//         usage: result.results.usage,
//         sessionId: req.body.sessionId,
//       },
//     });
//   } catch (error) {
//     console.error("WebSearch Route Error:", error);
//     res.status(500).json({
//       success: false,
//       error: "Internal server error",
//       message: error.message,
//     });
//   }
// });

router.post("/search", async (req, res) => {
  try {
    const { query, model, maxResults, searchDomainFilter, userId, sessionId } =
      req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: "Query parameter is required",
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "User ID is required",
      });
    }

    // Ensure session exists or create one
    let chatSession;
    if (sessionId) {
      chatSession = await ChatSession.findById(sessionId);
    }
    if (!chatSession) {
      chatSession = await ChatSession.create({
        userId,
        title: `Search: ${query.substring(0, 40)}...`,
      });
    }

    // Token check for authenticated users (if applicable)
    const estimatedTokensRequired = Math.ceil(query.length / 4) + 200;
    const tokenCheck = await checkUserTokens(userId, estimatedTokensRequired);
    if (!tokenCheck.success) {
      return res.status(tokenCheck.error.status).json(tokenCheck.error);
    }

    const options = {
      model: model || "sonar",
      maxResults: maxResults || 5,
      includeImages: true,
      includeVideos: true,
      searchDomainFilter: searchDomainFilter,
    };

    const result = await webSearchService.search(
      PERPLEXITY_API_KEY,
      query,
      options
    );

    if (!result.success) {
      return res.status(result.statusCode || 500).json(result);
    }

    // Store search query and results in database - simplified approach
    await ChatMessage.insertMany([
      {
        sessionId: chatSession._id,
        userId,
        model: options.model, // Store search model
        role: "user",
        content: query, // Store query in content
      },
      {
        sessionId: chatSession._id,
        userId,
        model: result.results.model, // Store answer model
        role: "search",
        content: result.results.answer || "Search completed", // Store answer in content
        usage: result.results.usage || {},
        searchData: {
          sources: result.rawResponse.citations || [],
          images: result.results.images || [],
          videos: result.results.videos || [],
          searchDomainFilter: searchDomainFilter,
        },
      },
    ]);

    //     // Update session timestamp
    chatSession.updatedAt = new Date();
    await chatSession.save();

    //     // Deduct tokens if usage data is available
    if (result.results.usage?.total_tokens) {
      deductUserTokens(
        userId,
        tokenCheck.subscription,
        result.results.usage.total_tokens,
        {
          model: result.results.model,
          usage: result.results.usage,
          requestType: "other",
          sessionId: chatSession._id,
        }
      );
    }

    //     // Return in the format frontend expects
    res.json({
      success: true,
      data: {
        answer: result.results.answer,
        sources: result.rawResponse.citations,
        images: result.results.images || [],
        videos: result.results.videos || [],
        model: result.results.model,
        usage: result.results.usage,
        sessionId: chatSession._id,
      },
    });
  } catch (error) {
    console.error("WebSearch Route Error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

/**
 * Perform multiple searches in batch
 */
router.post("/batch", async (req, res) => {
  try {
    const { queries } = req.body;

    if (!queries || !Array.isArray(queries) || queries.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Queries array is required and must not be empty",
      });
    }

    // Limit batch size for performance
    if (queries.length > 10) {
      return res.status(400).json({
        success: false,
        error: "Batch search is limited to 10 queries at a time",
      });
    }

    const results = await webSearchService.batchSearch(
      PERPLEXITY_API_KEY,
      queries
    );

    res.json({
      success: true,
      data: {
        total: results.length,
        results: results,
      },
    });
  } catch (error) {
    console.error("Batch Search Route Error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

/**
 * Get available models for web search
 */
router.get("/models", async (req, res) => {
  try {
    const models = webSearchService.getAvailableModels();

    res.json({
      success: true,
      data: {
        models: models,
      },
    });
  } catch (error) {
    console.error("Models Route Error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

/**
 * Check if web search service is healthy
 */
router.get("/health", async (req, res) => {
  try {
    // Test with a simple query to verify service is working
    const testResult = await webSearchService.search(
      PERPLEXITY_API_KEY,
      "test"
    );

    res.json({
      success: true,
      status: testResult.success ? "healthy" : "unhealthy",
      timestamp: new Date().toISOString(),
      service: "Perplexity Web Search",
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: "unhealthy",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

router.post("/stream", async (req, res) => {
  try {
    const { query, model, searchDomainFilter, userId, sessionId } = req.body;
    if (!query) {
      res
        .status(400)
        .json({ success: false, error: "Query parameter is required" });
      return;
    }
    let chatSession = null;
    let tokenCheck = null;
    if (userId) {
      const estimatedTokensRequired = Math.ceil(String(query).length / 4) + 200;
      tokenCheck = await checkUserTokens(userId, estimatedTokensRequired);
      if (!tokenCheck.success) {
        res.status(tokenCheck.error.status).json(tokenCheck.error);
        return;
      }
      if (sessionId) {
        chatSession = await ChatSession.findById(sessionId);
      }
      if (!chatSession) {
        chatSession = await ChatSession.create({
          userId,
          title: `Search: ${String(query).substring(0, 40)}...`,
        });
      }
      await ChatMessage.create({
        sessionId: chatSession._id,
        userId,
        model: model || "sonar",
        role: "user",
        content: String(query),
      });
    }
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
    if (chatSession) {
      res.write(
        `data: ${JSON.stringify({
          event: "session",
          sessionId: String(chatSession._id),
        })}\n\n`
      );
    }
    const stream = await webSearchService.streamSearch(
      PERPLEXITY_API_KEY,
      query,
      {
        model: model || "sonar",
        searchDomainFilter,
        includeImages: true,
        includeVideos: true,
      }
    );
    let buffer = "";
    let finalContent = "";
    let finalCitations = [];
    let finalImages = [];
    let finalVideos = [];
    let finalModel = model || "sonar";
    let finalUsage = null;
    const onData = (chunk) => {
      const text = chunk.toString();
      res.write(text);
      buffer += text;
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        if (payload === "[DONE]") continue;
        let obj;
        try {
          obj = JSON.parse(payload);
        } catch {
          continue;
        }
        const choice = Array.isArray(obj.choices) ? obj.choices[0] : null;
        const delta = choice && choice.delta ? choice.delta : null;
        const contentDelta =
          delta && typeof delta.content === "string" ? delta.content : null;
        const fullMessage = choice && choice.message ? choice.message : null;
        const contentFull =
          fullMessage && typeof fullMessage.content === "string"
            ? fullMessage.content
            : null;
        const appendText =
          contentDelta ||
          contentFull ||
          (typeof obj.content === "string" ? obj.content : "");
        if (appendText) {
          finalContent += appendText;
        }
        const citations =
          (fullMessage && fullMessage.citations) || obj.citations || [];
        if (Array.isArray(citations) && citations.length > 0) {
          finalCitations = citations;
        }
        if (Array.isArray(obj.images) && obj.images.length > 0) {
          finalImages = obj.images;
        }
        if (Array.isArray(obj.videos) && obj.videos.length > 0) {
          finalVideos = obj.videos;
        }
        if (obj.model) {
          finalModel = obj.model;
        }
        if (obj.usage) {
          finalUsage = obj.usage;
        }
      }
    };
    const onEnd = () => {
      res.write(`data: ${JSON.stringify({ event: "done" })}\n\n`);
      res.end();
      if (chatSession) {
        ChatMessage.create({
          sessionId: chatSession._id,
          userId,
          model: finalModel,
          role: "search",
          content: finalContent || "Search completed",
          usage: finalUsage || {},
          searchData: {
            sources: finalCitations || [],
            images: finalImages || [],
            videos: finalVideos || [],
            searchDomainFilter,
          },
        }).catch(() => {});
        chatSession.updatedAt = new Date();
        chatSession.save().catch(() => {});
        if (
          finalUsage &&
          typeof finalUsage.total_tokens === "number" &&
          tokenCheck &&
          tokenCheck.subscription
        ) {
          deductUserTokens(
            userId,
            tokenCheck.subscription,
            finalUsage.total_tokens,
            {
              model: finalModel,
              usage: finalUsage,
              requestType: "other",
              sessionId: chatSession._id,
            }
          );
        }
      }
    };
    const onError = (err) => {
      res.write(
        `data: ${JSON.stringify({
          event: "error",
          message: err.message || "stream error",
        })}\n\n`
      );
      res.end();
    };
    stream.on("data", onData);
    stream.on("end", onEnd);
    stream.on("error", onError);
    req.on("close", () => {
      try {
        stream.destroy?.();
      } catch {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

module.exports = router;
