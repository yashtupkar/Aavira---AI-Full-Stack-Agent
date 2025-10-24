const express = require("express");
const router = express.Router();
const webSearchService = require("../services/WebSearchService");

const PERPLEXITY_API_KEY ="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";

/**
 * Perform a web search
 */
router.post("/search", async (req, res) => {
  try {
    const {
      query,
      model,
      maxResults,
      includeImages,
      includeVideos,
      searchDomainFilter,
    } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: "Query parameter is required",
      });
    }

    const options = {
      model: model || "sonar",
      maxResults: maxResults || 5,
      includeImages: includeImages || false,
      includeVideos: includeVideos || false,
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

    res.json({
      success: true,
      data: result,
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
