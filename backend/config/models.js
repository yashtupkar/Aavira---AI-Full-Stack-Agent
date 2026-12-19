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
  "anthropic/claude-haiku-5.5": {
    id: "anthropic/claude-haiku-5.5",
    provider: "anthropic",
    pricing: { prompt: 0.1, completion: 0.5 },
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
  "openai/gpt-6-luna": {
    id: "openai/gpt-6-luna",
    provider: "openai",
    pricing: { prompt: 0.1, completion: 0.5 },
  },

  // Google
  "gemini-1.5-pro": {
    id: "gemini-1.5-pro",
    provider: "google-direct",
    pricing: null,
  },
  "google/gemini-3.1-flash-lite-preview": {
    id: "google/gemini-3.1-flash-lite-preview",
    provider: "google",
    pricing: { prompt: 0.25, completion: 1.5 },
  },

  // DeepSeek
  "deepseek/deepseek-v4.1-flash-1214": {
    id: "deepseek/deepseek-v4.1-flash-1214",
    provider: "deepseek",
    pricing: { prompt: 0.034, completion: 0.46 },
  },
  "deepseek/deepseek-v4.1-flash-1017": {
    id: "deepseek/deepseek-v4.1-flash-1017",
    provider: "deepseek",
    isFree: true,
    pricing: { prompt: 0.036, completion: 0.5 },
  },
  "deepseek/deepseek-v4-flash": {
    id: "deepseek/deepseek-v4-flash",
    provider: "deepseek",
    pricing: { prompt: 0.07, completion: 0.14 },
  },

  // Z.ai (GLM)
  "z-ai/glm-5.3-flash": {
    id: "z-ai/glm-5.3-flash",
    provider: "z-ai",
    pricing: { prompt: 0.042, completion: 0.184 },
  },
  "z-ai/glm-5.3-flashx": {
    id: "z-ai/glm-5.3-flashx",
    provider: "z-ai",
    pricing: { prompt: 0.37, completion: 1.25 },
  },

  // MiniMax
  "minimax/minimax-m3.1-flash": {
    id: "minimax/minimax-m3.1-flash",
    provider: "minimax",
    pricing: { prompt: 0.09, completion: 0.45 },
  },

  // Qwen
  "qwen/qwen3-coder-next": {
    id: "qwen/qwen3-coder-next",
    provider: "qwen",
    pricing: { prompt: 0.12, completion: 0.8 },
  },
  "qwen/qwen4-35b-a3b": {
    id: "qwen/qwen4-35b-a3b",
    provider: "qwen",
    pricing: { prompt: 0.02, completion: 0.15 },
  },

  // Tencent & Particle AI
  "tencent/hy4-flash": {
    id: "tencent/hy4-flash",
    provider: "tencent",
    pricing: { prompt: 0.035, completion: 0.1405 },
  },
  "particle-ai/particle-1": {
    id: "particle-ai/particle-1",
    provider: "particle-ai",
    pricing: { prompt: 0.07, completion: 0.5 },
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
  "claude-haiku-5.5": "anthropic/claude-haiku-5.5",
  "gpt-5.2-pro": "openai/gpt-5.2-pro",
  "gpt-5.2-chat": "openai/gpt-5.2-chat",
  "gpt-5.1-codex": "openai/gpt-5.1-codex",
  "gpt-5": "openai/gpt-5",
  "gpt-6-luna": "openai/gpt-6-luna",
  "deepseek-r1": "deepseek/deepseek-v4.1-flash-1017",
  "deepseek/deepseek-r1": "deepseek/deepseek-v4.1-flash-1017",
  "deepseek-v4.1-flash": "deepseek/deepseek-v4.1-flash-1017",
  "deepseek-v4.1-flash-1214": "deepseek/deepseek-v4.1-flash-1214",
  "deepseek-v4-flash": "deepseek/deepseek-v4-flash",
  "glm-5.3-flash": "z-ai/glm-5.3-flash",
  "glm-5.3-flashx": "z-ai/glm-5.3-flashx",
  "minimax-m3.1-flash": "minimax/minimax-m3.1-flash",
  "qwen3-coder-next": "qwen/qwen3-coder-next",
  "qwen4-35b-a3b": "qwen/qwen4-35b-a3b",
  "hy4-flash": "tencent/hy4-flash",
  "particle-1": "particle-ai/particle-1",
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
