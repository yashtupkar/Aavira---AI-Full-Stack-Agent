 import { SiClaude, SiOpenai, SiPerplexity } from "react-icons/si";
import { RiGeminiFill } from "react-icons/ri";

export const MODEL_CONFIG = {
  "anthropic/claude-opus-4.6": {
    id: "anthropic/claude-opus-4.6",
    name: "Claude Opus 4.6",
    provider: "Anthropic",
    description: "Smartest model. Efficient for everyday use.",
    icon: SiClaude,
    iconColor: "#FF5C00",
    badge: "New",
    logo: "/assets/AiProvidersIcons/claude.png",
  },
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
  
    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "anthropic/claude-opus-4.5": {
    id: "anthropic/claude-opus-4.5",
    name: "Claude Opus 4.5",
    provider: "Anthropic",
    description: "Smartest model. Efficient for everyday use.",
    icon: SiClaude,
    iconColor: "#FF5C00",
   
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

    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "google/gemini-3-pro-preview": {
    id: "google/gemini-3-pro-preview",
    name: "Gemini 3 Pro Preview",
    provider: "Google",
    description: "Multimodal AI with strong capabilities",
    icon: RiGeminiFill,
    iconColor: "#4285F4",

    logo: "/assets/AiProvidersIcons/gemini.png",
  },
  "anthropic/claude-3.7-sonnet": {
    id: "anthropic/claude-3.7-sonnet",
    name: "Claude Sonnet 3.7",
    provider: "Anthropic",
    description: "Powerful, large model for complex challenges",
    icon: SiClaude,
    iconColor: "#FF5C00",
    logo: "/assets/AiProvidersIcons/claude.png",
  },
  "anthropic/claude-sonnet-4.5": {
    id: "anthropic/claude-sonnet-4.5",
    name: "Claude Sonnet 4.5",
    provider: "Anthropic",
    description: "Smartest model. Efficient for everyday use.",
    icon: SiClaude,
    iconColor: "#FF5C00",
  
    logo: "/assets/AiProvidersIcons/claude.png",
  },
  "anthropic/claude-sonnet-4": {
    id: "anthropic/claude-sonnet-4",
    name: "Claude Sonnet 4",
    provider: "Anthropic",
    description: "Balanced performance and speed",
    icon: SiClaude,
    iconColor: "#FF5C00",
   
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
  "google/gemini-2.5-pro": {
    id: "google/gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    description: "Multimodal AI with strong capabilities",
    icon: RiGeminiFill,
    iconColor: "#4285F4",
    logo: "/assets/AiProvidersIcons/gemini.png",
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
  "deepseek/deepseek-r1": {
    id: "deepseek/deepseek-r1",
    name: "DeepSeek R1",
    provider: "DeepSeek",
    description: "Efficient reasoning model",
    logo: "/assets/AiProvidersIcons/deepseek.png",
  },
  "tngtech/deepseek-r1t2-chimera:free": {
    id: "tngtech/deepseek-r1t2-chimera:free",
    name: "DeepSeek R1 T2 Chimera",
    provider: "DeepSeek",
    description: "Free reasoning model",
    badge: "Free",
    logo: "/assets/AiProvidersIcons/deepseek.png",
  },
  "anthropic/claude-3-opus": {
    id: "anthropic/claude-3-opus",
    name: "Claude 3 Opus",
    provider: "Anthropic",
    logo: "/assets/AiProvidersIcons/claude.png",
  },
};

export const BASE_MODEL_IDS = [
  "anthropic/claude-opus-4.6",
  "openai/gpt-5.2-pro",
  "openai/gpt-5.2-chat",
  "anthropic/claude-opus-4.5",
  "openai/gpt-5.1-codex",
  "google/gemini-3-pro-preview",
  "anthropic/claude-3.7-sonnet",
  "anthropic/claude-sonnet-4.5",
  "anthropic/claude-sonnet-4",
  "openai/gpt-5",
  "google/gemini-2.5-pro",
  "perplexity/sonar",
  "deepseek/deepseek-r1",
];

export const DEV_ONLY_MODEL_IDS = ["tngtech/deepseek-r1t2-chimera:free"];

export const MODEL_RANK_MAP = {
  "anthropic/claude-opus-4.6":100,
  "openai/gpt-5":98,
  "openai/gpt-5.2-pro": 95,
  "anthropic/claude-opus-4.5": 90,
  "anthropic/claude-sonnet-4.5": 85,
  "google/gemini-2.5-pro": 80,
  "openai/gpt-5.1-codex": 75,
  "openai/gpt-5.2-chat": 70,
  "anthropic/claude-3.7-sonnet": 65,
  "deepseek/deepseek-r1": 60,
  "google/gemini-3-pro-preview": 55,
  "perplexity/sonar": 50,
  "tngtech/deepseek-r1t2-chimera:free": 45,
};

export const MODEL_ALIASES = {
  "gemini-3-pro-preview": "google/gemini-3-pro-preview",
  "gpt-5": "openai/gpt-5",
  "claude-3-opus": "anthropic/claude-3-opus",
  "claude-sonnet-4.5": "anthropic/claude-sonnet-4.5",
  "claude-sonnet-4": "anthropic/claude-sonnet-4",
  "gpt-5.1-codex": "openai/gpt-5.1-codex",
  "gemini-2.5-pro": "google/gemini-2.5-pro",
};

export const DEFAULT_MODEL_BY_AGENT = {
  chat: "deepseek/deepseek-r1",
  code: "anthropic/claude-opus-4.5",
  search: "perplexity/sonar",
  default: "anthropic/claude-opus-4.5",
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

