const {
  MODEL_PRICING,
  MODEL_ALIASES,
  DEFAULT_PRICING,
} = require("./models");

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
  return DEFAULT_PRICING;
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
  const variations = MODEL_ALIASES;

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
