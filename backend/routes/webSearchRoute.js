const express = require("express");
const router = express.Router();
const webSearchService = require("../services/WebSearchService");
const {
  checkUserTokens,
  deductUserTokens,
} = require("../utils/userTokenManager");
const ChatSession = require("../models/ChatSessionSchema");
const ChatMessage = require("../models/ChatMessageSchema");

const PERPLEXITY_API_KEY =
  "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";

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
          sessionId: chatSession._id 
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

module.exports = router;
