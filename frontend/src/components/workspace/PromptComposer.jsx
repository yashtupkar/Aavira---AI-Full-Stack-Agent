import React, { useEffect, useRef } from "react";
import { ArrowUp, Loader2, Paperclip, Square, X } from "lucide-react";
import AgentModeSelector from "../globalComponents/AgentModeSelector";
import ModelSelectorDropdown from "../globalComponents/modelSelectorDropdown";

const PromptComposer = ({
  newPrompt,
  setNewPrompt,
  loading,
  isStreaming,
  agentPhase,
  onSubmit,
  onStop,
  sessionId,
  agentMode,
  setAgentMode,
  selectedModel,
  onModelSelect,
  onUpgradeRequest,
  isTokensLow,
  userDetails,
  showLowCreditsBar,
  onDismissLowCredits,
  remainingTokens,
  formatTokens,
  onNavigatePricing,
}) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [newPrompt]);

  const isBusy = Boolean(loading || isStreaming);
  const canSubmit = Boolean(newPrompt.trim()) && !isBusy;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSubmit) {
        onSubmit(newPrompt, sessionId);
      }
    }
  };

  return (
    <div className="px-2 sm:px-3 pt-1 pb-2 space-y-2 shrink-0">
      {/* Low Credits Banner */}
      {isTokensLow && userDetails && showLowCreditsBar && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs">
          <span className="text-amber-900 dark:text-amber-200 font-medium">
            {formatTokens(remainingTokens)} credits remaining
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onNavigatePricing}
              className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              Add credits
            </button>
            <button
              type="button"
              onClick={onDismissLowCredits}
              aria-label="Dismiss low credits banner"
              className="p-1 rounded-md text-amber-700 dark:text-amber-300 hover:bg-amber-200/50 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Live Agent Phase Pill */}
      {isBusy && (agentPhase || isStreaming) && (
        <div className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-[#252524] border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between gap-2 text-xs text-zinc-700 dark:text-zinc-300">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shrink-0" />
            <span className="truncate">{agentPhase || "Generating code..."}</span>
          </div>
          <button
            type="button"
            onClick={() => onStop?.()}
            className="shrink-0 px-2 py-0.5 rounded-full bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Square size={9} className="fill-current" />
            <span>Stop</span>
          </button>
        </div>
      )}

      {/* Composer Card */}
      <div className="flex flex-col bg-white dark:bg-[#262625] border border-zinc-200 dark:border-zinc-700/60 rounded-2xl shadow-sm">
        <textarea
          ref={textareaRef}
          aria-label="Ask AI"
          rows={1}
          placeholder="Describe changes or ask a question..."
          value={newPrompt}
          onChange={(e) => setNewPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full min-h-[48px] max-h-[160px] text-sm px-3.5 pt-3 pb-2 bg-transparent focus:outline-none placeholder-zinc-400 dark:placeholder-zinc-500 text-zinc-900 dark:text-zinc-100 resize-none scrollbar-custom"
          autoFocus
        />

        {/* Bottom Controls */}
        <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <label
              title="Attach files"
              className="h-8 w-8 rounded-full flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <Paperclip size={14} />
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  console.log("File selected:", e.target.files);
                }}
              />
            </label>

            <AgentModeSelector
              selectedMode={agentMode}
              onModeSelect={setAgentMode}
            />

            <ModelSelectorDropdown
              agent="code"
              onModelSelect={onModelSelect}
              onUpgradeRequest={onUpgradeRequest}
              selectedModel={selectedModel}
            />
          </div>

          {isBusy ? (
            <button
              type="button"
              onClick={() => onStop?.()}
              title="Stop generation"
              aria-label="Stop generation"
              className="h-8 px-3 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400"
            >
              <Square size={10} className="fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSubmit(newPrompt, sessionId)}
              disabled={!newPrompt.trim()}
              title="Send prompt"
              aria-label="Send prompt"
              className={`h-8 w-8 rounded-full text-xs font-medium flex items-center justify-center transition-all ${
                newPrompt.trim()
                  ? "cursor-pointer bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 shadow-sm"
                  : "cursor-not-allowed opacity-40 bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <ArrowUp size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromptComposer;
