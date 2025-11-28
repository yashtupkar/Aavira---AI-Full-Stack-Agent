import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Lock, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import UpgradePopup from "../modals/UpgradePopup";


export default function ModelSelectorDropdown({
  onModelSelect,
  agent,
  isFreeTier = false,
  onUpgradeRequest,
  theme = "dark",
}) {
  const [selectedModel, setSelectedModel] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { user } = useSelector((state) => state.auth);

  if (user?.subscription?.plan && user.subscription.plan == "free") {
    isFreeTier = true;
  }

  const allModels = [
    {
      id: "anthropic/claude-opus-4.5",
      name: "Claude Opus 4.5",
      provider: "Anthropic",
      description: "Smartest model. Efficient for everyday use.",
      logo: "/assets/AiProvidersIcons/claude.png",
      badge: "Beta",
    },
    {
      id: "openai/gpt-5.1-codex",
      name: "GPT-5.1 Codex",
      provider: "OpenAI",
      description: "Advanced coding and generation",
      logo: "/assets/AiProvidersIcons/openaidark.png",
      badge: "New",
    },
    {
      id: "google/gemini-3-pro-preview",
      name: "Gemini 3 Pro Preview",
      provider: "Google",
      description: "Multimodal AI with strong capabilities",
      logo: "/assets/AiProvidersIcons/gemini.png",
      badge: "New",
    },
    {
      id: "anthropic/claude-3.7-sonnet",
      name: "Claude Sonnet 3.7",
      provider: "Anthropic",
      description: "Powerful, large model for complex challenges",
      logo: "/assets/AiProvidersIcons/claude.png",
    },
    {
      id: "anthropic/claude-sonnet-4.5",
      name: "Claude Sonnet 4.5",
      provider: "Anthropic",
      description: "Smartest model. Efficient for everyday use.",
      isDefault: true,
      logo: "/assets/AiProvidersIcons/claude.png",
      badge: "Beta",
    },
    {
      id: "anthropic/claude-sonnet-4",
      name: "Claude Sonnet 4",
      provider: "Anthropic",
      description: "Balanced performance and speed",
      logo: "/assets/AiProvidersIcons/claude.png",
      badge: "Beta",
    },
    {
      id: "openai/gpt-5",
      name: "GPT-5",
      provider: "OpenAI",
      description: "Advanced reasoning and generation",
      logo: "/assets/AiProvidersIcons/openaidark.png",
    },
    {
      id: "google/gemini-2.5-pro",
      name: "Gemini 2.5 Pro",
      provider: "Google",
      description: "Multimodal AI with strong capabilities",
      logo: "/assets/AiProvidersIcons/gemini.png",
    },
    {
      id: "perplexity/sonar",
      name: "Perplexity Sonar",
      provider: "Perplexity",
      description: "Real-time search and answers",
      logo: "/assets/AiProvidersIcons/perplexity.png",
    },
    {
      id: "deepseek/deepseek-r1",
      name: "DeepSeek R1",
      provider: "DeepSeek",
      description: "Efficient reasoning model",
      logo: "/assets/AiProvidersIcons/deepseek.png",
    },
  ];

  // Lock models depending on tier + agent type
  const lockedModels =
    agent === "code"
      ? [
          "google/gemini-2.5-pro",
          "anthropic/claude-sonnet-4.5",
        "anthropic/claude-sonnet-4",
        "openai/gpt-5.1-codex",
        "google/gemini-3-pro-preview",
      ] // code locked
      
      : [
          "anthropic/claude-sonnet-4.5",
          "anthropic/claude-sonnet-4",
          "anthropic/claude-3.7-sonnet",
          "openai/gpt-5",
        "google/gemini-2.5-pro",
        "openai/gpt-5.1-codex",
        "google/gemini-3-pro-preview",
        ]; // chat locked

  // Filter models based on agent type
  const models =
    agent === "code"
      ? allModels.filter(
          (model) =>
            model.provider === "Anthropic" ||
            model.provider === "OpenAI" ||
            model.provider === "Google"
        )
      : allModels;

  useEffect(() => {
    let defaultModel = "anthropic/claude-3.7-sonnet";
    if (agent === "chat") {
      defaultModel = "deepseek/deepseek-r1";
    } else if (agent === "code") {
      defaultModel = "anthropic/claude-3.7-sonnet";
    } else {
      defaultModel = "perplexity/sonar";
    }

    if (defaultModel) {
      setSelectedModel(defaultModel);

      // Call parent once default model is set
      if (onModelSelect) {
        const modelData = allModels.find((m) => m.id === defaultModel);
        onModelSelect(defaultModel, modelData);
      }
    }
  }, [agent]);

  const selectedModelData = allModels.find((m) => m.id === selectedModel);

  const handleModelSelect = (modelId) => {
    // If free tier and model is locked -> redirect to pricing
     if (isFreeTier && lockedModels.includes(modelId)) {
       if (onUpgradeRequest) onUpgradeRequest(); // ✅ trigger parent modal
       return;
     }
    setSelectedModel(modelId);
    setIsOpen(false);

    if (onModelSelect) {
      const modelData = allModels.find((m) => m.id === modelId);
      onModelSelect(modelId, modelData);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
     
      <div
        className="relative flex justify-center md:justify-start"
        ref={dropdownRef}
      >
        {/* Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`appearance-none text-sm px-4 py-3 shadow-lg rounded-full
                    font-medium
                    focus:outline-none
                    transition-all cursor-pointer
                    w-fit min-w-[60px] md:min-w-auto
                    flex items-center justify-center gap-2
                    ${
                      theme === "light"
                        ? "bg-white/70 text-gray-900 hover:bg-white"
                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                    }`}
        >
          {selectedModelData?.logo ? (
            <img
              src={selectedModelData.logo}
              alt={selectedModelData.provider}
              className="w-5 h-5 object-contain"
            />
          ) : null}
          <span className="hidden md:block">{selectedModelData?.name}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div
            className={`absolute bottom-full md:bottom-10 left-1/2  md:left-0 mt-2 w-[90vw] max-w-90
                      -translate-x-1/2 md:translate-x-0
                      ${
                        theme === "light"
                          ? "bg-white border-gray-200"
                          : "bg-zinc-900 border-zinc-700"
                      }
                      border
                      rounded-xl shadow-xl
                      overflow-hidden z-50
                      animate-in fade-in slide-in-from-top-2 duration-200`}
          >
            {/* Models List */}
            <div className="max-h-[30vh] md:max-h-[400px] overflow-y-auto scrollbar-custom">
              {models.map((model, index) => {
                const isLocked = isFreeTier && lockedModels.includes(model.id);
                return (
                  <div key={model.id}>
                    <button
                      onClick={() => handleModelSelect(model.id)}
                      className={`w-full md:px-4 cursor-pointer px-2 py-1 md:py-3 text-left
                            transition-colors duration-150
                            flex items-start gap-3 group
                            ${
                              theme === "light"
                                ? "hover:bg-gray-50 text-gray-900"
                                : "hover:bg-zinc-800 text-white"
                            }
                            ${
                              selectedModel === model.id
                                ? theme === "light"
                                  ? "bg-blue-50"
                                  : "bg-blue-900/20"
                                : ""
                            }
                           `}
                    >
                      {/* Logo and Check Icon Container */}
                      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center relative">
                        {/* Logo */}
                        <img
                          src={model.logo}
                          alt={model.provider}
                          className="w-14 h-14 object-contain"
                        />

                        {/* Check Icon Overlay */}
                        {selectedModel === model.id && !isLocked && (
                          <div
                            className={`absolute -top-1 -right-1 rounded-full p-0.5 ${
                              theme === "light" ? "bg-blue-600" : "bg-blue-400"
                            }`}
                          >
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>

                      {/* Model Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`font-semibold text-sm ${
                              theme === "light" ? "text-gray-900" : "text-white"
                            }`}
                          >
                            {model.name}
                          </span>
                          {model.badge && (
                            <span
                              className={`text-xs px-2 py-0.5 rounded ${
                                theme === "light"
                                  ? "text-orange-600 bg-orange-50"
                                  : "text-orange-400 bg-orange-900/30"
                              }`}
                            >
                              {model.badge}
                            </span>
                          )}
                          {isLocked && (
                            <span
                              className={`text-xs flex items-center gap-1 px-2 py-0.5 rounded ${
                                theme === "light"
                                  ? "text-yellow-600 bg-yellow-50"
                                  : "text-yellow-400 bg-yellow-900/30"
                              }`}
                            >
                              <Crown size={14} />
                              Premium
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            theme === "light" ? "text-gray-600" : "text-gray-400"
                          }`}
                        >
                          {model.description}
                        </p>
                      </div>
                    </button>

                    {/* Divider after Anthropic models */}
                    {index === 2 && (
                      <div
                        className={`border-t my-1 ${
                          theme === "light" ? "border-gray-200" : "border-zinc-700"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
