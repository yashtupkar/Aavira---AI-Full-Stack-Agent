import { SiClaude, SiOpenai, SiPerplexity } from "react-icons/si";
import { Zap, Cpu, Sparkles } from "lucide-react";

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
    description: "Fast, low-cost reasoning & coding model ($0.036/$0.50)",
    badge: "Fast",
    logo: "/assets/AiProvidersIcons/deepseek.png",
  },
  "deepseek/deepseek-v4.1-flash-1214": {
    id: "deepseek/deepseek-v4.1-flash-1214",
    name: "DeepSeek V4.1 Flash 1214",
    provider: "DeepSeek",
    description: "Parallel tool-calling coding agent ($0.034/$0.46)",
    badge: "Fast",
    logo: "/assets/AiProvidersIcons/deepseek.png",
  },
  "deepseek/deepseek-v4-flash": {
    id: "deepseek/deepseek-v4-flash",
    name: "DeepSeek V4 Flash",
    provider: "DeepSeek",
    description: "Ultra-cheap, fast coding assistant ($0.07/$0.14)",
    badge: "Cheap",
    logo: "/assets/AiProvidersIcons/deepseek.png",
  },
  "z-ai/glm-5.3-flash": {
    id: "z-ai/glm-5.3-flash",
    name: "GLM 5.3 Flash",
    provider: "Z.ai",
    description: "Efficient coding & long-horizon agents ($0.042/$0.184)",
    icon: Zap,
    iconColor: "#10B981",
    darkIconColor: "#34D399",
    badge: "Cheap",
  },
  "z-ai/glm-5.3-flashx": {
    id: "z-ai/glm-5.3-flashx",
    name: "GLM 5.3 FlashX",
    provider: "Z.ai",
    description: "High-speed up to 200 tok/s coding ($0.37/$1.25)",
    icon: Zap,
    iconColor: "#0EA5E9",
    darkIconColor: "#38BDF8",
    badge: "200t/s",
  },
  "anthropic/claude-haiku-5.5": {
    id: "anthropic/claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    description: "Fast Claude coding at 20x lower cost ($0.10/$0.50)",
    icon: SiClaude,
    iconColor: "#FF5C00",
    badge: "Fast",
    logo: "/assets/AiProvidersIcons/claude.png",
  },
  "openai/gpt-6-luna": {
    id: "openai/gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    description: "Fast, cost-efficient GPT-6 coding ($0.10/$0.50)",
    icon: SiOpenai,
    iconColor: "#000000",
    darkIconColor: "#FFFFFF",
    badge: "Fast",
    logo: "/assets/AiProvidersIcons/openaidark.png",
  },
  "minimax/minimax-m3.1-flash": {
    id: "minimax/minimax-m3.1-flash",
    name: "MiniMax M3.1 Flash",
    provider: "MiniMax",
    description: "Bug fixes, features & frontend UI ($0.09/$0.45)",
    icon: Sparkles,
    iconColor: "#EC4899",
    darkIconColor: "#F472B6",
    badge: "Fast",
  },
  "qwen/qwen3-coder-next": {
    id: "qwen/qwen3-coder-next",
    name: "Qwen3 Coder Next",
    provider: "Qwen",
    description: "Dedicated coding-agent model ($0.12/$0.80)",
    icon: Cpu,
    iconColor: "#6366F1",
    darkIconColor: "#818CF8",
    badge: "Coder",
  },
  "qwen/qwen4-35b-a3b": {
    id: "qwen/qwen4-35b-a3b",
    name: "Qwen4 35B A3B",
    provider: "Qwen",
    description: "Ultra-cheap coding & tool-use MoE ($0.02/$0.15)",
    icon: Cpu,
    iconColor: "#8B5CF6",
    darkIconColor: "#A78BFA",
    badge: "Cheap",
  },
  "tencent/hy4-flash": {
    id: "tencent/hy4-flash",
    name: "Tencent Hy4 Flash",
    provider: "Tencent",
    description: "Low-latency code assistance ($0.035/$0.14)",
    icon: Zap,
    iconColor: "#3B82F6",
    darkIconColor: "#60A5FA",
    badge: "Cheap",
  },
  "particle-ai/particle-1": {
    id: "particle-ai/particle-1",
    name: "Particle-1",
    provider: "Particle AI",
    description: "Token-efficient agentic coding ($0.07/$0.50)",
    icon: Zap,
    iconColor: "#F59E0B",
    darkIconColor: "#FBBF24",
    badge: "Fast",
  },
  "google/gemini-3.1-flash-lite-preview": {
    id: "google/gemini-3.1-flash-lite-preview",
    name: "Gemini 3.1 Flash Lite",
    provider: "Google",
    description: "High-efficiency Google Flash model ($0.25/$1.50)",
    badge: "Fast",
    logo: "/assets/AiProvidersIcons/gemini.png",
  },
};

export const BASE_MODEL_IDS = [
  "deepseek/deepseek-v4.1-flash-1214",
  "z-ai/glm-5.3-flash",
  "anthropic/claude-haiku-5.5",
  "openai/gpt-6-luna",
  "minimax/minimax-m3.1-flash",
  "qwen/qwen3-coder-next",
  "qwen/qwen4-35b-a3b",
  "deepseek/deepseek-v4-flash",
  "tencent/hy4-flash",
  "particle-ai/particle-1",
  "z-ai/glm-5.3-flashx",
  "google/gemini-3.1-flash-lite-preview",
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
  "deepseek/deepseek-v4.1-flash-1214": 68,
  "z-ai/glm-5.3-flash": 65,
  "anthropic/claude-haiku-5.5": 66,
  "openai/gpt-6-luna": 64,
  "minimax/minimax-m3.1-flash": 62,
  "qwen/qwen3-coder-next": 60,
  "z-ai/glm-5.3-flashx": 58,
  "particle-ai/particle-1": 56,
  "deepseek/deepseek-v4-flash": 54,
  "qwen/qwen4-35b-a3b": 52,
  "tencent/hy4-flash": 50,
  "google/gemini-3.1-flash-lite-preview": 48,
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

