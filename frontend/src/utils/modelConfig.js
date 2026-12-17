 import { SiClaude, SiOpenai, SiPerplexity } from "react-icons/si";

export const MODEL_CONFIG = {
  "openai/gpt-5.2-pro": {
    id: "openai/gpt-5.2-pro",
    name: "GPT-5.2 Pro",
    provider: "OpenAI",
    description: "Professional model optimized for complex code",
    icon: SiOpenai,
    iconColor: "#000000",
    darkIconColor: "#FFFFFF",
    badge: "Pro",
    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "openai/gpt-5.2-chat": {
    id: "openai/gpt-5.2-chat",
    name: "GPT-5.2 Chat",
    provider: "OpenAI",
    description: "Optimized for natural conversation",
    icon: SiOpenai,
    iconColor: "#000000",
    darkIconColor: "#FFFFFF",
    badge: "New",
    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "anthropic/claude-opus-4.5": {
    id: "anthropic/claude-opus-4.5",
    name: "Claude Opus 4.5",
    provider: "Anthropic",
    description: "Smartest model. Efficient for everyday use.",
    icon: SiClaude,
    iconColor: "#FF5C00",
    badge: "Beta",
    logo: "/assets/AiProvidersIcons/claude.png",
  },
  "openai/gpt-5.1-codex": {
    id: "openai/gpt-5.1-codex",
    name: "GPT-5.1 Codex",
    provider: "OpenAI",
    description: "Advanced coding and generation",
    icon: SiOpenai,
    iconColor: "#000000",
    darkIconColor: "#FFFFFF",
    badge: "New",
    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "anthropic/claude-sonnet-4.5": {
    id: "anthropic/claude-sonnet-4.5",
    name: "Claude Sonnet 4.5",
    provider: "Anthropic",
    description: "Smartest model. Efficient for everyday use.",
    icon: SiClaude,
    iconColor: "#FF5C00",
    badge: "Beta",
    logo: "/assets/AiProvidersIcons/claude.png",
  },
  "openai/gpt-5": {
    id: "openai/gpt-5",
    name: "GPT-5",
    provider: "OpenAI",
    description: "Advanced reasoning and generation",
    icon: SiOpenai,
    iconColor: "#000000",
    darkIconColor: "#FFFFFF",
    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "perplexity/sonar": {
    id: "perplexity/sonar",
    name: "Perplexity Sonar",
    provider: "Perplexity",
    description: "Real-time search and answers",
    icon: SiPerplexity,
    iconColor: "#20808D",
    darkIconColor: "#20808D",
    logo: "/assets/AiProvidersIcons/perplexity.png",
  },
  "deepseek/deepseek-v4.1-flash-1017": {
    id: "deepseek/deepseek-v4.1-flash-1017",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    description: "Fast, free reasoning & chat model",
    badge: "Free",
    logo: "/assets/AiProvidersIcons/deepseek.png",
  },
};

export const BASE_MODEL_IDS = [
  "openai/gpt-5.2-pro",
  "openai/gpt-5.2-chat",
  "anthropic/claude-opus-4.5",
  "openai/gpt-5.1-codex",
  "anthropic/claude-sonnet-4.5",
  "openai/gpt-5",
  "perplexity/sonar",
  "deepseek/deepseek-v4.1-flash-1017",
];

export const DEV_ONLY_MODEL_IDS = ["deepseek/deepseek-v4.1-flash-1017"];

export const MODEL_RANK_MAP = {
  "openai/gpt-5": 100,
  "openai/gpt-5.2-pro": 95,
  "anthropic/claude-opus-4.5": 90,
  "anthropic/claude-sonnet-4.5": 85,
  "openai/gpt-5.1-codex": 75,
  "openai/gpt-5.2-chat": 70,
  "perplexity/sonar": 50,
  "deepseek/deepseek-v4.1-flash-1017": 45,
};

export const MODEL_ALIASES = {
  "gpt-5": "openai/gpt-5",
  "claude-opus-4.5": "anthropic/claude-opus-4.5",
  "claude-sonnet-4.5": "anthropic/claude-sonnet-4.5",
  "gpt-5.1-codex": "openai/gpt-5.1-codex",
};

export const DEFAULT_MODEL_BY_AGENT = {
  chat: "deepseek/deepseek-v4.1-flash-1017",
  code: "anthropic/claude-sonnet-4.5",
  search: "perplexity/sonar",
  default: "anthropic/claude-sonnet-4.5",
};

export const BASE_MODELS = BASE_MODEL_IDS.map((id) => MODEL_CONFIG[id]).filter(
  Boolean
);

export const DEV_ONLY_MODELS = DEV_ONLY_MODEL_IDS.map(
  (id) => MODEL_CONFIG[id]
).filter(Boolean);

export const getModelInfo = (modelId) => {
  if (!modelId) {
    return {
      id: "",
      name: "",
      logo: null,
      provider: "Unknown",
    };
  }

  const canonicalId = MODEL_ALIASES[modelId] || modelId;
  const model = MODEL_CONFIG[canonicalId];

  if (model) {
    return {
      id: canonicalId,
      name: model.name,
      logo: model.logo || null,
      provider: model.provider,
    };
  }

  const parts = canonicalId.split("/");
  const shortId = parts[parts.length - 1] || canonicalId;

  return {
    id: canonicalId,
    name: shortId,
    logo: null,
    provider: "Unknown",
  };
};

