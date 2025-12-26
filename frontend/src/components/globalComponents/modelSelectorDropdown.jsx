import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Lock, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import UpgradePopup from "../modals/UpgradePopup";
import {
  BASE_MODELS,
  DEV_ONLY_MODELS,
  MODEL_RANK_MAP,
  DEFAULT_MODEL_BY_AGENT,
} from "../../utils/modelConfig";

export default function ModelSelectorDropdown({
  onModelSelect,
  agent,
  isFreeTier = false,
  onUpgradeRequest,
  theme = "dark",
  selectedModel: controlledSelectedModel = null,
}) {
  const [selectedModelInternal, setSelectedModelInternal] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [autoMode, setAutoMode] = useState(false);
  const [maxMode, setMaxMode] = useState(false);

  const { user } = useSelector((state) => state.auth);

  if (user?.subscription?.plan && user.subscription.plan == "free") {
    isFreeTier = true;
  }

  const enableFreeModel = import.meta.env?.VITE_ENABLE_FREE_MODEL === "true";

  const baseModels = BASE_MODELS;
  const devOnlyModels = DEV_ONLY_MODELS;

  const showFreeModel = enableFreeModel;
  const allModels = showFreeModel
    ? [...baseModels, ...devOnlyModels]
    : baseModels;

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

  const models =
    agent === "code"
      ? allModels.filter(
          (model) =>
            model.provider === "Anthropic" ||
            model.provider === "OpenAI" ||
            model.provider === "DeepSeek" ||
            model.provider === "Google"
        )
      : agent === "search"
      ? allModels.filter((model) => model.id === "perplexity/sonar")
      : allModels;

  const resolveIconColor = (model) => {
    if (!model) return undefined;
    if (theme === "light") return model.iconColor || undefined;
    return model.darkIconColor || model.iconColor || undefined;
  };

  const rankMap = MODEL_RANK_MAP;

  const getAutoModel = () => {
    let preferred = [];
    if (maxMode) {
      preferred = models
        .map((m) => m.id)
        .sort((a, b) => (rankMap[b] || 0) - (rankMap[a] || 0));
    } else {
      if (agent === "code") {
        preferred = [
          "openai/gpt-5.1-codex",
          "anthropic/claude-opus-4.5",
          "openai/gpt-5.2-pro",
          "deepseek/deepseek-r1",
        ];
      } else if (agent === "chat") {
        preferred = [
          "openai/gpt-5.2-chat",
          "anthropic/claude-opus-4.5",
          "deepseek/deepseek-r1",
        ];
      } else if (agent === "search") {
        preferred = ["perplexity/sonar"];
      } else {
        preferred = ["anthropic/claude-opus-4.5", "openai/gpt-5.2-pro"];
      }
    }
    const list = preferred.filter((id) => models.find((m) => m.id === id));
    const filtered = list.filter(
      (id) => !isFreeTier || !lockedModels.includes(id)
    );
    const fallback = models.find(
      (m) => !isFreeTier || !lockedModels.includes(m.id)
    )?.id;
    return filtered[0] || fallback || selectedModelInternal;
  };

  // Hydrate from controlled prop or localStorage; fallback to agent defaults
  useEffect(() => {
    const am =
      typeof window !== "undefined"
        ? window.localStorage.getItem("modelAutoMode")
        : null;
    const mm =
      typeof window !== "undefined"
        ? window.localStorage.getItem("modelMaxMode")
        : null;
    if (am !== null) setAutoMode(am === "true");
    if (mm !== null) setMaxMode(mm === "true");

    if (agent === "search") {
      const defaultModel = "perplexity/sonar";
      setSelectedModelInternal(defaultModel);
      if (onModelSelect) {
        const modelData = allModels.find((m) => m.id === defaultModel);
        onModelSelect(defaultModel, modelData);
      }
      return;
    }

    if (controlledSelectedModel) {
      setSelectedModelInternal(controlledSelectedModel);
      return;
    }

    const stored =
      typeof window !== "undefined"
        ? window.localStorage.getItem("selectedModel")
        : null;

    if (stored) {
      const exists = allModels.find((m) => m.id === stored);
      if (exists) {
        setSelectedModelInternal(stored);
        if (onModelSelect) onModelSelect(stored, exists);
        return;
      }
    }

    const defaultModel =
      DEFAULT_MODEL_BY_AGENT[agent] || DEFAULT_MODEL_BY_AGENT.default;

    setSelectedModelInternal(defaultModel);
    if (onModelSelect) {
      const modelData = allModels.find((m) => m.id === defaultModel);
      onModelSelect(defaultModel, modelData);
    }
  }, [agent, controlledSelectedModel]);

  useEffect(() => {
    if (autoMode) {
      const next = getAutoModel();
      if (next && next !== selectedModelInternal) {
        setSelectedModelInternal(next);
        const md = allModels.find((m) => m.id === next);
        if (onModelSelect) onModelSelect(next, md);
        if (
          agent !== "search" &&
          typeof window !== "undefined" &&
          window.localStorage
        ) {
          window.localStorage.setItem("selectedModel", next);
        }
      }
    }
  }, [autoMode, maxMode, agent]);

  const selectedModelData = allModels.find(
    (m) => m.id === selectedModelInternal
  );

  const handleModelSelect = (modelId) => {
    // If free tier and model is locked -> redirect to pricing
    if (isFreeTier && lockedModels.includes(modelId)) {
      if (onUpgradeRequest) onUpgradeRequest(); // ✅ trigger parent modal
      return;
    }
    if (autoMode) setAutoMode(false);
    setSelectedModelInternal(modelId);
    setIsOpen(false);

    if (onModelSelect) {
      const modelData = allModels.find((m) => m.id === modelId);
      onModelSelect(modelId, modelData);
    }
    if (
      agent !== "search" &&
      typeof window !== "undefined" &&
      window.localStorage
    ) {
      window.localStorage.setItem("selectedModel", modelId);
    }
  };

  const toggleAutoMode = () => {
    const val = !autoMode;
    setAutoMode(val);
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("modelAutoMode", String(val));
    }
  };

  const toggleMaxMode = () => {
    const val = !maxMode;
    setMaxMode(val);
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("modelMaxMode", String(val));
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
                        : "bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10 text-white"
                    }`}
        >
          {selectedModelData?.icon ? (
            (() => {
              const IconComp = selectedModelData.icon;
              return (
                <IconComp
                  className="w-4 h-4"
                  style={{ color: resolveIconColor(selectedModelData) }}
                />
              );
            })()
          ) : selectedModelData?.logo ? (
            <img
              src={selectedModelData.logo}
              alt={selectedModelData.provider}
              className="w-4 h-4 object-contain"
            />
          ) : null}
          <span className="hidden md:block text-xs">
            {selectedModelData?.name}
          </span>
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
            <div
              className={`flex items-center justify-between px-3 py-2 border-b ${
                theme === "light" ? "border-gray-200" : "border-zinc-700"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs ${
                      theme === "light" ? "text-gray-700" : "text-zinc-300"
                    }`}
                  >
                    Auto Mode
                  </span>
                  <button
                    onClick={toggleAutoMode}
                    className={`relative inline-flex items-center h-5 w-9 rounded-full transition-colors ${
                      autoMode
                        ? "bg-blue-600"
                        : theme === "light"
                        ? "bg-gray-300"
                        : "bg-zinc-700"
                    }`}
                    aria-pressed={autoMode}
                  >
                    <span
                      className={`absolute left-1 h-4 w-4 rounded-full bg-white transition-transform ${
                        autoMode ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs ${
                      theme === "light" ? "text-gray-700" : "text-zinc-300"
                    }`}
                  >
                    Max Mode
                  </span>
                  <button
                    onClick={toggleMaxMode}
                    className={`relative inline-flex items-center h-5 w-9 rounded-full transition-colors ${
                      maxMode
                        ? "bg-green-600"
                        : theme === "light"
                        ? "bg-gray-300"
                        : "bg-zinc-700"
                    }`}
                    aria-pressed={maxMode}
                  >
                    <span
                      className={`absolute left-1 h-4 w-4 rounded-full bg-white transition-transform ${
                        maxMode ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
              <button
                onClick={() => navigate("/settings")}
                className={`text-xs px-2 py-1 rounded-md ${
                  theme === "light"
                    ? "bg-gray-100 text-gray-800"
                    : "bg-zinc-800 text-zinc-200"
                }`}
              >
                Add Model
              </button>
            </div>
            {/* Models List */}
            {autoMode ? (
              <div
                className={`px-4 py-6 text-center text-sm ${
                  theme === "light" ? "text-gray-700" : "text-zinc-300"
                }`}
              >
                Devplex helps to select best and premium models
              </div>
            ) : (
              <div className="max-h-[22vh] md:max-h-[280px] overflow-y-auto scrollbar-custom">
                {models.map((model, index) => {
                  const isLocked =
                    isFreeTier && lockedModels.includes(model.id);
                  return (
                    <div key={model.id}>
                      <button
                        onClick={() => handleModelSelect(model.id)}
                        className={`w-full md:px-3 cursor-pointer px-2 py-1 md:py-2 text-left
                            transition-colors duration-150
                            flex items-start gap-3 group
                            ${
                              theme === "light"
                                ? "hover:bg-gray-50 text-gray-900"
                                : "hover:bg-zinc-800 text-white"
                            }
                            ${
                              selectedModelInternal === model.id
                                ? theme === "light"
                                  ? "bg-blue-50"
                                  : "bg-blue-900/20"
                                : ""
                            }
                           `}
                      >
                        {/* Logo and Check Icon Container */}
                        <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center relative">
                          {model.icon ? (
                            (() => {
                              const IconComp = model.icon;
                              return (
                                <IconComp
                                  className="w-5 h-5"
                                  style={{ color: resolveIconColor(model) }}
                                />
                              );
                            })()
                          ) : (
                            <img
                              src={model.logo}
                              alt={model.provider}
                              className="w-5 h-5 object-contain"
                            />
                          )}

                          {/* Check Icon Overlay */}
                          {selectedModelInternal === model.id && !isLocked && (
                            <div
                              className={`absolute -top-1 -right-1 rounded-full p-0.5 ${
                                theme === "light"
                                  ? "bg-blue-600"
                                  : "bg-blue-400"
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
                                theme === "light"
                                  ? "text-gray-900"
                                  : "text-white"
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
                        </div>
                      </button>

                      {/* Divider after Anthropic models */}
                      {index === 2 && (
                        <div
                          className={`border-t my-1 ${
                            theme === "light"
                              ? "border-gray-200"
                              : "border-zinc-700"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
