/**
 * Centralized Token Management Service
 * Wraps all OpenRouter API calls and automatically logs token usage
 */

const axios = require("axios");
const TokenUsageLog = require("../models/TokenUsageLog");
const Subscription = require("../models/Subscription");
const {
  calculateCost,
  getModelPricing,
} = require("../config/openrouterPricing");
const { DEFAULT_MODELS } = require("../config/models");
const User = require("../models/User");

// Retry configuration for failed logs
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

/**
 * Log token usage to database (async, non-blocking)
 * @param {Object} usageData - Usage data to log
 */
async function logTokenUsage(usageData, retryCount = 0) {
  try {
    const {
      userId,
      model,
      promptTokens = 0,
      completionTokens = 0,
      totalTokens = 0,
      projectId = null,
      sessionId = null,
      requestType = "other",
      endpoint = "",
      metadata = {},
    } = usageData;

    // Get user info if userId provided
    let username = "";
    let email = "";
    if (userId) {
      try {
        const user = await User.findById(userId).select("username email name");
        if (user) {
          username = user.username || user.name || "";
          email = user.email || "";
        }
      } catch (userError) {
        console.error(
          "Error fetching user info for token log:",
          userError.message
        );
      }
    }

    // Calculate cost
    let costUSD = 0;

    // Check if cost is already provided in usageData
    if (usageData.costUSD !== undefined) {
      costUSD = Number(usageData.costUSD);
    } else if (usageData.total_cost !== undefined) {
      costUSD = Number(usageData.total_cost);
    } else if (usageData.cost !== undefined) {
      costUSD = Number(usageData.cost);
    } else {
      try {
        costUSD = await calculateCost(model, promptTokens, completionTokens);
      } catch (costError) {
        console.error("Error calculating cost:", costError.message);
        // Continue with 0 cost if calculation fails
      }
    }

    // Fetch subscription plan if userId exists
    let subscriptionPlan = "free";
    if (userId) {
      try {
        const sub = await Subscription.findOne({ userId, status: "active" });
        if (sub) subscriptionPlan = sub.plan;
      } catch (err) {
        console.error("Error fetching subscription for logging:", err.message);
      }
    }

    // Create log entry
    const logEntry = new TokenUsageLog({
      userId: userId || null,
      username,
      email,
      model: model || "unknown",
      promptTokens,
      completionTokens,
      totalTokens: totalTokens || promptTokens + completionTokens,
      costUSD,
      subscriptionPlan,
      projectId,
      sessionId,
      requestType,
      endpoint,
      metadata,
    });

    await logEntry.save();
  } catch (error) {
    console.error("Error logging token usage:", error.message);

    // Retry if we haven't exceeded max retries
    if (retryCount < MAX_RETRIES) {
      setTimeout(() => {
        logTokenUsage(usageData, retryCount + 1);
      }, RETRY_DELAY * (retryCount + 1));
    } else {
      console.error("Failed to log token usage after retries:", usageData);
    }
  }
}

/**
 * Make OpenRouter API request with automatic token logging
 * @param {Object} requestConfig - Request configuration
 * @param {string} requestConfig.model - Model to use
 * @param {Array} requestConfig.messages - Messages array
 * @param {boolean} requestConfig.stream - Whether to stream response
 * @param {Object} requestConfig.options - Additional request options
 * @param {Object} context - Context for logging
 * @param {string} context.userId - User ID
 * @param {string} context.projectId - Project ID (optional)
 * @param {string} context.sessionId - Session ID (optional)
 * @param {string} context.requestType - Type of request (chat, generation, etc.)
 * @param {string} context.endpoint - Endpoint name (optional)
 * @param {Object} context.metadata - Additional metadata (optional)
 * @returns {Promise} - Axios response
 */
async function makeRequest(requestConfig, context = {}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = "https://openrouter.ai/api/v1/chat/completions";

  if (!API_KEY) {
    throw new Error("OPENROUTER_API_KEY is missing");
  }

  const {
    userId,
    projectId = null,
    sessionId = null,
    requestType = "other",
    endpoint = "",
    metadata = {},
  } = context;

  const {
    model = DEFAULT_MODELS.tokenManagement,
    messages = [],
    stream = false,
    ...otherOptions
  } = requestConfig;

  try {
    const response = await axios.post(
      API_URL,
      {
        model,
        messages,
        stream,
        ...otherOptions,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex",
          "Content-Type": "application/json",
        },
        responseType: stream ? "stream" : "json",
      }
    );

    // Extract usage data from response
    let usageData = null;

    if (stream) {
      // For streaming responses, usage is typically in the final chunk
      // We'll need to handle this in the calling code or parse the stream
      // For now, we'll log after the stream completes
      // The caller should call logUsageFromStream() after processing
    } else {
      // For non-streaming responses, usage is directly available
      if (response.data && response.data.usage) {
        usageData = response.data.usage;
      }
    }

    // Log usage asynchronously (non-blocking)
    if (usageData) {
      logTokenUsage(
        {
          userId,
          model,
          promptTokens: usageData.prompt_tokens || 0,
          completionTokens: usageData.completion_tokens || 0,
          totalTokens: usageData.total_tokens || 0,
          costUSD: usageData.cost || usageData.total_cost || usageData.costUSD,
          projectId,
          sessionId,
          requestType,
          endpoint,
          metadata,
        },
        0
      );
    }

    return response;
  } catch (error) {
    console.error("OpenRouter API error:", error.message);

    // Log error metadata (without tokens, but with context)
    if (userId) {
      logTokenUsage(
        {
          userId,
          model,
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          projectId,
          sessionId,
          requestType,
          endpoint,
          metadata: {
            ...metadata,
            error: error.message,
            errorCode: error.response?.status || error.code,
          },
        },
        0
      );
    }

    throw error;
  }
}

/**
 * Log usage from streaming response
 * Should be called after stream processing is complete
 * @param {Object} usageData - Usage data from OpenRouter (with prompt_tokens, completion_tokens, total_tokens)
 * @param {Object} context - Context for logging
 */
function logUsageFromStream(usageData, context = {}) {
  if (!usageData) return;

  const {
    userId,
    model,
    projectId = null,
    sessionId = null,
    requestType = "other",
    endpoint = "",
    metadata = {},
  } = context;

  logTokenUsage(
    {
      userId,
      model: model || "unknown",
      promptTokens: usageData.prompt_tokens || 0,
      completionTokens: usageData.completion_tokens || 0,
      totalTokens: usageData.total_tokens || 0,
      costUSD: usageData.cost || usageData.costUSD || usageData.total_cost,
      projectId,
      sessionId,
      requestType,
      endpoint,
      metadata,
    },
    0
  );
}

/**
 * Manually log token usage (for cases where service isn't used)
 * @param {Object} usageData - Usage data
 */
function manualLogUsage(usageData) {
  logTokenUsage(usageData, 0);
}

module.exports = {
  makeRequest,
  logUsageFromStream,
  manualLogUsage,
  logTokenUsage,
};
