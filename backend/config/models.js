/**
 * Centralized AI Models Configuration
 *
 * Single source of truth for all AI model IDs, aliases, default models per
 * backend feature/service, and token pricing (USD per 1M tokens).
 *
 * To update or replace a model that is no longer available on OpenRouter,
 * update it here and all backend routes/services will pick it up automatically.
 */

const MODELS = {
  // Anthropic
  "anthropic/claude-opus-4.5": {
    id: "anthropic/claude-opus-4.5",
    provider: "anthropic",
    pricing: { prompt: 5.0, completion: 25.0 },
  },
  "anthropic/claude-sonnet-4.5": {
    id: "anthropic/claude-sonnet-4.5",
    provider: "anthropic",
    pricing: { prompt: 3.0, completion: 15.0 },
  },

  // OpenAI
  "openai/gpt-5.2-pro": {
    id: "openai/gpt-5.2-pro",
    provider: "openai",
    pricing: null,
  },
  "openai/gpt-5.2-chat": {
    id: "openai/gpt-5.2-chat",
    provider: "openai",
    pricing: null,
  },
  "openai/gpt-5.1-codex": {
    id: "openai/gpt-5.1-codex",
    provider: "openai",
    pricing: null,
  },
  "openai/gpt-5": {
    id: "openai/gpt-5",
    provider: "openai",
    pricing: { prompt: 1.25, completion: 10.0 },
  },

  // Direct Google Generative Language API (used in CodeEnhancer)
  "gemini-1.5-pro": {
    id: "gemini-1.5-pro",
    provider: "google-direct",
    pricing: null,
  },

  // DeepSeek
  "deepseek/deepseek-v4.1-flash-1017": {
    id: "deepseek/deepseek-v4.1-flash-1017",
    provider: "deepseek",
    isFree: true,
    pricing: { prompt: 0, completion: 0 },
  },

  // Perplexity
  "perplexity/sonar": {
    id: "perplexity/sonar",
    provider: "perplexity",
    pricing: { prompt: 1.0, completion: 1.0 },
  },
  sonar: {
    id: "sonar",
    provider: "perplexity-direct",
    pricing: { prompt: 1.0, completion: 1.0 },
  },
};

// Default models used by each backend service / route
const DEFAULT_MODELS = {
  // Chat & code generation routes (Chat.js, FullStackGeneratorWithStreaming.js)
  codeGeneration: "anthropic/claude-sonnet-4.5",
  chatRoutes: "anthropic/claude-sonnet-4.5",
  unifiedAgent: "anthropic/claude-sonnet-4.5",
  tokenManagement: "anthropic/claude-sonnet-4.5",

  // Multi-step Agent V2 (services/agent/*)
  agentV2: "deepseek/deepseek-v4.1-flash-1017",

  // Web scraping & cloning (webScraper.js, WebClonerWithStreaming.js, WebCloneService.js)
  webCloner: "anthropic/claude-sonnet-4.5",

  // Chat Assistant (services/ChatAssistant.js)
  chatAssistant: "deepseek/deepseek-v4.1-flash-1017",

  // Prompt Enhancer (services/promptEnhancer.js)
  promptEnhancer: "deepseek/deepseek-v4.1-flash-1017",

  // Web Search via Perplexity API (services/WebSearchService.js)
  webSearch: "sonar",

  // Direct Google Gemini API (services/CodeEnhancer.js)
  codeEnhancerGemini: "gemini-1.5-pro",
};

// Common short-name / variation aliases -> canonical OpenRouter ID
const MODEL_ALIASES = {
  "claude-opus-4.5": "anthropic/claude-opus-4.5",
  "claude-sonnet-4.5": "anthropic/claude-sonnet-4.5",
  "gpt-5.2-pro": "openai/gpt-5.2-pro",
  "gpt-5.2-chat": "openai/gpt-5.2-chat",
  "gpt-5.1-codex": "openai/gpt-5.1-codex",
  "gpt-5": "openai/gpt-5",
  "deepseek-v4.1-flash": "deepseek/deepseek-v4.1-flash-1017",
  sonar: "perplexity/sonar",
};

// Fallback pricing (USD per 1M tokens) when a model has no entry in MODELS
const DEFAULT_PRICING = {
  prompt: 0.001,
  completion: 0.003,
};

// Derived pricing map (USD per 1M tokens) for backward compatibility
const MODEL_PRICING = Object.fromEntries(
  Object.entries(MODELS)
    .filter(([, cfg]) => cfg.pricing !== null && cfg.pricing !== undefined)
    .map(([id, cfg]) => [id, cfg.pricing])
);

/**
 * Resolve an alias or model ID to its canonical ID if known.
 * @param {string} modelId
 * @returns {string}
 */
function resolveModelId(modelId) {
  if (!modelId || typeof modelId !== "string") return "";
  const trimmed = modelId.trim();
  if (MODELS[trimmed]) return trimmed;

  const lower = trimmed.toLowerCase();
  for (const [alias, canonical] of Object.entries(MODEL_ALIASES)) {
    if (lower === alias.toLowerCase() || lower.includes(alias.toLowerCase())) {
      return canonical;
    }
  }
  return trimmed;
}

module.exports = {
  MODELS,
  DEFAULT_MODELS,
  MODEL_ALIASES,
  MODEL_PRICING,
  DEFAULT_PRICING,
  resolveModelId,
};
