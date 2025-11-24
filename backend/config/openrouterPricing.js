/**
 * OpenRouter Model Pricing Configuration
 * Hardcoded pricing for all models (in USD per 1M tokens - OpenRouter standard)
 * Format: { model: { prompt: price_per_1M, completion: price_per_1M } }
 *
 * Example: { prompt: 3.0, completion: 15.0 } means $3 per 1M input tokens, $15 per 1M output tokens
 */

// Hardcoded pricing for all models (in USD per 1M tokens)
const MODEL_PRICING = {
  // DeepSeek Models
  "deepseek/deepseek-r1": {
    prompt: 0.3,
    completion: 1.2,
  },

  // OpenAI Models
  "openai/gpt-5": { prompt: 1.25, completion: 10.0 },

  // Google Models
  "google/gemini-2.5-pro": { prompt: 1.25, completion: 10.0 }, // Pricing not provided

  // Anthropic Claude Models
  "anthropic/claude-sonnet-4.5": { prompt: 3.0, completion: 15.0 },
  "anthropic/claude-sonnet-4": { prompt: 3.0, completion: 15.0 },
  "anthropic/claude-sonnet-3.7": { prompt: 3.0, completion: 15.0 },

  "perplexity/sonar": { prompt: 1.0, completion: 1.0 }, // Generic sonar match
};

/**
 * Get pricing for a specific model
 * @param {string} modelId - Model identifier (e.g., "anthropic/claude-sonnet-4.5")
 * @returns {Object} - { prompt: price_per_1k, completion: price_per_1k }
 */
async function getModelPricing(modelId) {
  // Normalize model ID (handle variations)
  const normalizedModelId = normalizeModelId(modelId);

  // Check hardcoded pricing first
  if (MODEL_PRICING[normalizedModelId]) {
    return MODEL_PRICING[normalizedModelId];
  }

  // Also check with exact match (case-sensitive)
  if (MODEL_PRICING[modelId]) {
    return MODEL_PRICING[modelId];
  }

  // Try partial match for model variations
  for (const [key, value] of Object.entries(MODEL_PRICING)) {
    if (
      modelId.toLowerCase().includes(key.toLowerCase()) ||
      key.toLowerCase().includes(modelId.toLowerCase())
    ) {
      return value;
    }
  }

  // Default pricing if model not found
  console.warn(`Pricing not found for model: ${modelId}, using default`);
  return {
    prompt: 0.001, // $0.001 per 1M tokens (default)
    completion: 0.003, // $0.003 per 1M tokens (default)
  };
}

/**
 * Normalize model ID to handle variations
 * @param {string} modelId - Original model ID
 * @returns {string} - Normalized model ID
 */
function normalizeModelId(modelId) {
  if (!modelId) return "";

  const trimmed = modelId.trim();

  // Return as-is if it's already in the correct format
  if (MODEL_PRICING[trimmed]) {
    return trimmed;
  }

  // Handle common variations and shortcuts
  const variations = {
    "claude-sonnet-4.5": "anthropic/claude-sonnet-4.5",
    "claude-sonnet-4": "anthropic/claude-sonnet-4",
    "claude-sonnet-3.7": "anthropic/claude-sonnet-3.7",
    "gpt-5": "openai/gpt-5",
    "gemini-2.5-pro": "google/gemini-2.5-pro",
    "deepseek-r1": "deepseek/deepseek-r1",
    sonar: "perplexity/sonar",
  };

  const normalized = trimmed.toLowerCase();

  // Check if it matches any variation
  for (const [key, value] of Object.entries(variations)) {
    if (normalized.includes(key.toLowerCase())) {
      return value;
    }
  }

  return trimmed; // Return original if no variation found
}

/**
 * Calculate cost for token usage
 * @param {string} modelId - Model identifier
 * @param {number} promptTokens - Number of prompt tokens
 * @param {number} completionTokens - Number of completion tokens
 * @returns {Promise<number>} - Cost in USD
 */
async function calculateCost(modelId, promptTokens, completionTokens) {
  const pricing = await getModelPricing(modelId);

  // Pricing values are stored per 1M tokens (OpenRouter standard)
  // Convert to per token: divide by 1,000,000
  // Then multiply by actual token counts
  const promptCost = (promptTokens / 1000000) * pricing.prompt;
  const completionCost = (completionTokens / 1000000) * pricing.completion;

  return promptCost + completionCost;
}

/**
 * Refresh pricing (no-op since we're using hardcoded pricing)
 * Kept for backward compatibility
 */
async function refreshPricing() {
  console.log("Using hardcoded pricing - refresh not needed");
  return true;
}

/**
 * Initialize pricing on startup
 */
async function initializePricing() {
  try {
    const modelCount = Object.keys(MODEL_PRICING).length;
    console.log(
      `OpenRouter pricing initialized with ${modelCount} hardcoded models`
    );
  } catch (error) {
    console.error("Failed to initialize pricing:", error.message);
  }
}

module.exports = {
  getModelPricing,
  calculateCost,
  refreshPricing,
  initializePricing,
  normalizeModelId,
};
