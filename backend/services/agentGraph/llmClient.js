const { ChatOpenAI } = require("@langchain/openai");
const brand = require("../../config/brand");
const { DEFAULT_MODELS } = require("../../config/models");

const FAST_TIER_MODEL =
  process.env.AGENT_FAST_MODEL ||
  DEFAULT_MODELS.promptEnhancer ||
  "deepseek/deepseek-v4.1-flash-1017";
const DEFAULT_CODE_MODEL =
  process.env.AGENT_CODE_MODEL ||
  DEFAULT_MODELS.unifiedAgent ||
  "anthropic/claude-sonnet-4.5";

function createOpenRouterLLM({
  model = DEFAULT_CODE_MODEL,
  temperature = 0.2,
  streaming = false,
} = {}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing in environment variables.");
  }

  return new ChatOpenAI({
    modelName: model || DEFAULT_CODE_MODEL,
    apiKey,
    temperature,
    streaming,
    configuration: {
      baseURL: "https://openrouter.ai/api/v1",
      defaultHeaders: {
        "HTTP-Referer": brand.url,
        "X-Title": brand.name,
      },
    },
    modelKwargs: streaming ? { stream_options: { include_usage: true } } : {},
  });
}

function extractUsage(aiMessage) {
  const meta =
    aiMessage?.response_metadata?.tokenUsage ||
    aiMessage?.usage_metadata ||
    aiMessage?.response_metadata?.usage ||
    {};

  const prompt_tokens = meta.promptTokens || meta.input_tokens || meta.prompt_tokens || 0;
  const completion_tokens =
    meta.completionTokens || meta.output_tokens || meta.completion_tokens || 0;
  const total_tokens =
    meta.totalTokens || meta.total_tokens || prompt_tokens + completion_tokens;

  return {
    prompt_tokens,
    completion_tokens,
    total_tokens,
    costUSD: meta.cost || meta.total_cost || 0,
  };
}

module.exports = {
  FAST_TIER_MODEL,
  DEFAULT_CODE_MODEL,
  createOpenRouterLLM,
  extractUsage,
};
