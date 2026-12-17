import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  X,
  Loader2,
  Zap,
  Clock,
  FileCode,
  ChevronsUp,
  ChevronsDown,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Terminal,
  Loader,
  Sparkles,
  Bot,
  User,
} from "lucide-react";
import { FaCircleCheck } from "react-icons/fa6";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import TokenUsageBadge from "../ChatAsistantComponent/TokenUsageBadge";
import { getModelInfo } from "../../utils/modelConfig";
import CustomAvatar from "./CustomAvatar";

const MessageArea = ({
  chatHistory,
  error,
  setError,
  streamingUpdates,
  currentGeneratingFile,
  isStreaming,
  loading,
  sandpackError,
  setSandpackError,
  setNewPrompt,
  enhanceProject,
  sessionId,
  bottomRef,
  expandedMessages,
  setExpandedMessages,
  expandedTitleExplanations,
  setExpandedTitleExplanations,
  parseContent,
  currentVersion,
  onSwitchVersion,
  switchingToVersion,
}) => {
  const [expandedFileUpdates, setExpandedFileUpdates] = React.useState(
    () => new Set()
  );

  React.useEffect(() => {
    if (!isStreaming) return;
    const streamingIndex = chatHistory.findIndex(
      (c) => c.streaming === true && c.updates && c.updates.length > 0
    );
    if (streamingIndex === -1) return;
    setExpandedFileUpdates((prev) => {
      if (prev.has(streamingIndex)) return prev;
      const next = new Set(prev);
      next.add(streamingIndex);
      return next;
    });
  }, [isStreaming, chatHistory]);

  // Auto-scroll logic with limits to prevent fighting the user
  const shouldAutoScrollRef = React.useRef(true);
  const prevScrollTopRef = React.useRef(undefined);
  const localBottomRef = React.useRef(null);
  const scrollContainerRef = React.useRef(null);

  // Combine refs to ensure we have access to the DOM node while respecting parent's ref
  const setBottomRef = React.useCallback(
    (node) => {
      localBottomRef.current = node;
      if (typeof bottomRef === "function") {
        bottomRef(node);
      } else if (bottomRef) {
        bottomRef.current = node;
      }
    },
    [bottomRef]
  );

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    if (prevScrollTopRef.current === undefined) {
      prevScrollTopRef.current = scrollTop;
    }
    prevScrollTopRef.current = scrollTop;
    shouldAutoScrollRef.current = isAtBottom;
  };

  React.useEffect(() => {
    if (!shouldAutoScrollRef.current) return;
    const behavior = isStreaming ? "auto" : "smooth";
    const bottomEl = localBottomRef.current;
    const sc = scrollContainerRef.current;
    if (bottomEl && sc) {
      if (isStreaming) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bottomEl.scrollIntoView({ behavior, block: "end" });
          });
        });
      } else {
        bottomEl.scrollIntoView({ behavior, block: "end" });
      }
    } else if (sc) {
      sc.scrollTo({
        top: sc.scrollHeight,
        behavior,
      });
    }
  }, [
    chatHistory,
    streamingUpdates,
    isStreaming,
    currentGeneratingFile,
    loading,
    expandedMessages,
    expandedFileUpdates,
    expandedTitleExplanations,
  ]);

  return (
    <motion.div
      ref={scrollContainerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onScroll={handleScroll}
      className="flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700 scrollbar-track-transparent px-3 pt-2 pb-2 md:pr-2"
    >
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 dark:from-orange-900/20 dark:to-amber-900/20 dark:border-orange-800/30 p-4 shadow-sm"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
          <div className="flex items-start gap-3 pl-2">
            <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/40">
              <AlertTriangle
                size={18}
                className="text-orange-600 dark:text-orange-400"
              />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                {error}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="p-1.5 rounded-full hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors"
              aria-label="Dismiss warning"
            >
              <X size={16} className="text-orange-600 dark:text-orange-400" />
            </button>
          </div>
        </motion.div>
      )}

      {chatHistory.map((chat, index) => {
        const isMsgStreaming = chat.streaming === true;
        const hasContent = chat.content && chat.content.trim().length > 0;
        const isFileUpdatesExpanded = expandedFileUpdates.has(index);

        return (
          <div
            key={index}
            className={`group relative ${
              chat.role === "user" ? "ml-auto max-w-[85%]" : "w-full"
            }`}
          >
            {/* User Message */}
            {chat.role === "user" && hasContent && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col items-end gap-1"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {chat.senderInfo?.name || "User"}
                  </span>
                  <CustomAvatar user={chat.senderInfo} size="xs" className="rounded-full" />
                </div>
                <div className="relative">
                  <div className="relative bg-zinc-100 dark:bg-[#2a2a29] border border-zinc-200/80 dark:border-zinc-700/50 rounded-2xl px-3.5 py-2">
                    {(() => {
                      const isLongMessage =
                        chat.content && chat.content.length > 200;
                      const isExpanded = expandedMessages.has(index);
                      const shouldShowExpandButton =
                        isLongMessage && !isMsgStreaming;

                      return (
                        <div className="w-full">
                          <p
                            className={`text-zinc-800 dark:text-zinc-100 text-[13px] leading-relaxed whitespace-pre-wrap
                              ${
                                isLongMessage && !isExpanded
                                  ? "line-clamp-5"
                                  : ""
                              }`}
                          >
                            {chat.content}
                          </p>
                          {shouldShowExpandButton && (
                            <button
                              onClick={() => {
                                setExpandedMessages((prev) => {
                                  const newSet = new Set(prev);
                                  if (isExpanded) {
                                    newSet.delete(index);
                                  } else {
                                    newSet.add(index);
                                  }
                                  return newSet;
                                });
                              }}
                              className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all duration-200"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronsUp size={14} />
                                  Show less
                                </>
                              ) : (
                                <>
                                  <ChevronsDown size={14} />
                                  Show more
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Assistant Message */}
            {chat.role === "assistant" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col gap-2"
              >
                {/* Processing loader */}
                {isMsgStreaming && !hasContent && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-zinc-900/50 dark:to-zinc-900 border border-gray-200 dark:border-zinc-800">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 animate-spin"></div>
                      <Sparkles className="absolute inset-0 m-auto w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Processing your request
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Generating response...
                      </p>
                    </div>
                  </div>
                )}

                {/* Content */}
                {(chat.content ||
                  (chat.role === "assistant" && isMsgStreaming)) &&
                  hasContent && (
                    <div className="px-0.5 py-1">
                      {chat.role === "assistant" && (
                        <div className="prose prose-sm dark:prose-invert max-w-none text-[13px] leading-relaxed text-zinc-800 dark:text-zinc-200 w-full">
                          {(() => {
                            const parsed = parseContent(chat.content);
                            const titleFromMessage = chat.title || parsed.title;
                            const explanationFromMessage =
                              chat.explanation || parsed.explanation;
                            const introText = parsed.intro;
                            const hasTitle =
                              titleFromMessage &&
                              titleFromMessage.trim().length > 0;
                            const hasExplanation =
                              explanationFromMessage &&
                              explanationFromMessage.trim().length > 0;
                            const isExpanded =
                              expandedTitleExplanations === true ||
                              (expandedTitleExplanations instanceof Set &&
                                expandedTitleExplanations.has(index));

                            return (
                              <>
                                {/* Intro Section */}
                                {introText && (
                                  <div className="mb-6">
                                    <ReactMarkdown
                                      remarkPlugins={[remarkGfm]}
                                      components={{
                                        code: ({
                                          node,
                                          inline,
                                          className,
                                          children,
                                          ...props
                                        }) => {
                                          const match = /language-(\w+)/.exec(
                                            className || ""
                                          );
                                          const language = match
                                            ? match[1]
                                            : "";
                                          const code = String(children).replace(
                                            /\n$/,
                                            ""
                                          );

                                          if (inline) {
                                            return (
                                              <code
                                                className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-zinc-800 text-sm font-mono text-gray-800 dark:text-gray-200"
                                                {...props}
                                              >
                                                {children}
                                              </code>
                                            );
                                          }

                                          return (
                                            <div className="my-4 rounded-xl overflow-hidden border border-gray-200 dark:border-zinc-800">
                                              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-zinc-900 dark:to-zinc-800 border-b border-gray-300 dark:border-zinc-700">
                                                <div className="flex items-center gap-2">
                                                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                  <span className="text-xs font-mono font-medium text-gray-700 dark:text-gray-300">
                                                    {language || "code"}
                                                  </span>
                                                </div>
                                              </div>
                                              <div className="overflow-x-auto bg-gray-950">
                                                <SyntaxHighlighter
                                                  language={language}
                                                  style={vscDarkPlus}
                                                  customStyle={{
                                                    margin: 0,
                                                    padding: "1rem",
                                                    borderRadius: 0,
                                                    background: "#0a0a0a",
                                                    fontSize: "0.85rem",
                                                    maxWidth: "100%",
                                                  }}
                                                  wrapLongLines={true}
                                                  wrapLines={true}
                                                >
                                                  {code}
                                                </SyntaxHighlighter>
                                              </div>
                                            </div>
                                          );
                                        },
                                        p: ({ node, ...props }) => (
                                          <p
                                            className="mb-3 text-gray-700 dark:text-gray-300 leading-relaxed"
                                            {...props}
                                          />
                                        ),
                                        ul: ({ node, ...props }) => (
                                          <ul
                                            className="list-disc pl-5 mb-3 space-y-1.5 text-gray-700 dark:text-gray-300"
                                            {...props}
                                          />
                                        ),
                                        ol: ({ node, ...props }) => (
                                          <ol
                                            className="list-decimal pl-5 mb-3 space-y-1.5 text-gray-700 dark:text-gray-300"
                                            {...props}
                                          />
                                        ),
                                        li: ({ node, ...props }) => (
                                          <li
                                            className="text-gray-700 dark:text-gray-300"
                                            {...props}
                                          />
                                        ),
                                        strong: ({ node, ...props }) => (
                                          <strong
                                            className="font-semibold text-gray-900 dark:text-white"
                                            {...props}
                                          />
                                        ),
                                      }}
                                    >
                                      {introText}
                                    </ReactMarkdown>
                                  </div>
                                )}

                                {/* Title Section */}
                                {hasTitle && (
                                  <div className="mb-6">
                                    <button
                                      onClick={() =>
                                        setExpandedTitleExplanations((prev) => {
                                          const newSet = new Set(
                                            prev instanceof Set ? prev : []
                                          );
                                          if (newSet.has(index)) {
                                            newSet.delete(index);
                                          } else {
                                            newSet.add(index);
                                          }
                                          return newSet;
                                        })
                                      }
                                      className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700/60 bg-zinc-50 dark:bg-[#252524] overflow-hidden text-left transition-colors cursor-pointer"
                                    >
                                      <div className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/40 transition-colors">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <FileCode
                                            size={14}
                                            className="text-emerald-500 dark:text-emerald-400 shrink-0"
                                          />
                                          <h3 className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                                            {titleFromMessage}
                                          </h3>
                                        </div>
                                        {hasExplanation &&
                                          (isExpanded ? (
                                            <ChevronUp
                                              size={14}
                                              className="text-zinc-400 shrink-0"
                                            />
                                          ) : (
                                            <ChevronDown
                                              size={14}
                                              className="text-zinc-400 shrink-0"
                                            />
                                          ))}
                                      </div>
                                    </button>

                                    {/* Explanation */}
                                    {isExpanded && hasExplanation && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        className="mt-1.5 px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#252524] border border-zinc-200 dark:border-zinc-700/60"
                                      >
                                        <div className="prose prose-sm dark:prose-invert max-w-none text-xs">
                                          <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                              p: ({ node, ...props }) => (
                                                <p
                                                  className="mb-1.5 last:mb-0 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed"
                                                  {...props}
                                                />
                                              ),
                                              ul: ({ node, ...props }) => (
                                                <ul
                                                  className="list-disc pl-4 mb-1.5 space-y-1 text-xs text-zinc-600 dark:text-zinc-300"
                                                  {...props}
                                                />
                                              ),
                                              ol: ({ node, ...props }) => (
                                                <ol
                                                  className="list-decimal pl-4 mb-1.5 space-y-1 text-xs text-zinc-600 dark:text-zinc-300"
                                                  {...props}
                                                />
                                              ),
                                              strong: ({ node, ...props }) => (
                                                <strong
                                                  className="font-semibold text-zinc-900 dark:text-zinc-100"
                                                  {...props}
                                                />
                                              ),
                                            }}
                                          >
                                            {explanationFromMessage}
                                          </ReactMarkdown>
                                        </div>
                                      </motion.div>
                                    )}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}

                      {/* File Updates */}
                      {chat.updates && chat.updates.length > 0 && (
                        <div className="mt-2 rounded-xl border border-zinc-200 dark:border-zinc-700/60 bg-zinc-50 dark:bg-[#252524] overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedFileUpdates((prev) => {
                                const next = new Set(prev);
                                if (next.has(index)) {
                                  next.delete(index);
                                } else {
                                  next.add(index);
                                }
                                return next;
                              })
                            }
                            className="w-full focus:outline-none cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/40 transition-colors">
                              <div className="flex items-center gap-2 min-w-0">
                                <Terminal className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 shrink-0" />
                                <h4 className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                                  File Updates
                                </h4>
                                {chat.versionNumber && (
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (
                                        onSwitchVersion &&
                                        chat.versionNumber !== currentVersion
                                      ) {
                                        onSwitchVersion(chat.versionNumber);
                                      }
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" || e.key === " ") {
                                        e.stopPropagation();
                                        if (
                                          onSwitchVersion &&
                                          chat.versionNumber !== currentVersion
                                        ) {
                                          onSwitchVersion(chat.versionNumber);
                                        }
                                      }
                                    }}
                                    title={
                                      chat.versionNumber === currentVersion
                                        ? `Active version v${chat.versionNumber}`
                                        : `Switch to v${chat.versionNumber}`
                                    }
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border transition-colors ${
                                      chat.versionNumber === currentVersion
                                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                                        : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:bg-zinc-900 hover:text-white dark:hover:bg-zinc-100 dark:hover:text-zinc-900 cursor-pointer"
                                    }`}
                                  >
                                    {switchingToVersion === chat.versionNumber
                                      ? "..."
                                      : `v${chat.versionNumber}${
                                          chat.versionNumber === currentVersion
                                            ? " · Active"
                                            : ""
                                        }`}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] font-medium">
                                  {isStreaming ? (
                                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                      Updating
                                    </span>
                                  ) : (
                                    <span className="text-zinc-500 dark:text-zinc-400">
                                      {chat.updates.length} file
                                      {chat.updates.length === 1 ? "" : "s"}
                                    </span>
                                  )}
                                </span>
                                {isFileUpdatesExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                                )}
                              </div>
                            </div>
                          </button>
                          {isFileUpdatesExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="space-y-1 px-2.5 py-2 max-h-[260px] overflow-y-auto border-t border-zinc-200/80 dark:border-zinc-700/50 scrollbar-thin scrollbar-thumb-zinc-400 dark:scrollbar-thumb-zinc-600"
                            >
                              {chat.updates.map((update, i) => {
                                const streamingUpdate = streamingUpdates.find(
                                  (u) => u.file === update.file
                                );
                                const status =
                                  streamingUpdate?.status ||
                                  update.status ||
                                  "pending";
                                const isInProgress = status === "in-progress";
                                const isCompleted = status === "complete";
                                const isCurrentlyGenerating =
                                  currentGeneratingFile &&
                                  (update.file === currentGeneratingFile ||
                                    update.file ===
                                      currentGeneratingFile.replace(
                                        /^\//,
                                        ""
                                      ) ||
                                    currentGeneratingFile ===
                                      `/${update.file}`);

                                const showAsCompleted =
                                  !isStreaming || isCompleted;

                                return (
                                  <div
                                    key={i}
                                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-[#1d1d1c]/80 border border-zinc-200/70 dark:border-zinc-800/80"
                                  >
                                    {isInProgress || isCurrentlyGenerating ? (
                                      <Loader2 className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 animate-spin shrink-0" />
                                    ) : showAsCompleted ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                                    ) : (
                                      <Clock className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
                                    )}
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                                      {update.operation}
                                    </span>
                                    <span className="text-zinc-700 dark:text-zinc-200 font-mono text-[11px] truncate flex-1">
                                      {update.file}
                                    </span>
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </div>
                      )}

                      {/* Standalone Version Tab when no File Updates block is present */}
                      {chat.versionNumber &&
                        (!chat.updates || chat.updates.length === 0) &&
                        !isMsgStreaming && (
                          <div className="mt-2">
                            <button
                              type="button"
                              disabled={
                                chat.versionNumber === currentVersion ||
                                switchingToVersion === chat.versionNumber
                              }
                              onClick={() =>
                                onSwitchVersion &&
                                onSwitchVersion(chat.versionNumber)
                              }
                              className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border transition-colors ${
                                chat.versionNumber === currentVersion
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-900 hover:text-white dark:hover:bg-zinc-100 dark:hover:text-zinc-900 cursor-pointer"
                              }`}
                            >
                              {switchingToVersion === chat.versionNumber
                                ? "Switching..."
                                : `v${chat.versionNumber}${
                                    chat.versionNumber === currentVersion
                                      ? " · Active"
                                      : " · Switch"
                                  }`}
                            </button>
                          </div>
                        )}

                      {/* Model Badge and Usage Info */}
                      {chat.model && !isStreaming && (
                        <div className="mt-3 pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800/80">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              {/* Model Badge */}
                              <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 font-medium">
                                {(() => {
                                  const data = getModelInfo(chat.model);

                                  return (
                                    <>
                                      {data.logo && (
                                        <img
                                          src={data.logo}
                                          alt={data.provider}
                                          className="w-4 h-4 object-contain"
                                        />
                                      )}
                                      <span className="truncate max-w-[120px]">
                                        {data.name}
                                      </span>
                                    </>
                                  );
                                })()}
                              </div>
                              <TokenUsageBadge usage={chat.usage} />
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                              <FaCircleCheck className="w-3 h-3" />
                              Completed
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
              </motion.div>
            )}
          </div>
        );
      })}

      {/* Loading indicator */}
      {loading && !isStreaming && (
        <div className="flex items-center justify-start">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-[#252524] border border-zinc-200 dark:border-zinc-700/60">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 dark:text-blue-400 shrink-0" />
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Thinking...
            </span>
          </div>
        </div>
      )}

      {/* Sandpack Error */}
      {sandpackError && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl overflow-hidden border border-amber-200 dark:border-amber-800/50 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 shadow-sm"
        >
          <div className="px-5 py-4 bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/40 border-b border-amber-300 dark:border-amber-800/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white dark:bg-amber-900/30 border border-amber-300 dark:border-amber-800/50">
                  <AlertTriangle
                    size={18}
                    className="text-amber-600 dark:text-amber-400"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                    Compilation Error
                  </h4>
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    Syntax errors need to be resolved
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSandpackError(null)}
                className="p-2 rounded-lg hover:bg-amber-200/50 dark:hover:bg-amber-900/40 transition-colors"
              >
                <X size={16} className="text-amber-600 dark:text-amber-400" />
              </button>
            </div>
          </div>
          <div className="p-5">
            <div className="mb-4 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-amber-200 dark:border-amber-800/50 max-h-32 overflow-y-auto">
              <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                {sandpackError}
              </pre>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const fixPrompt = `Fix this compilation error: ${sandpackError}`;
                  setNewPrompt(fixPrompt);
                  enhanceProject(fixPrompt, sessionId);
                  setSandpackError(null);
                }}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-medium hover:from-blue-600 hover:to-indigo-700 transition-all shadow-sm"
              >
                Fix with AI
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(sandpackError)}
                className="px-4 py-2 rounded-lg bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 text-sm font-medium border border-gray-300 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-all"
              >
                Copy Error
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <div ref={setBottomRef} className="h-0" />
    </motion.div>
  );
};

export default MessageArea;
