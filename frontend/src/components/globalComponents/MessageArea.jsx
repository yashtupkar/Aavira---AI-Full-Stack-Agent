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
      className="flex flex-col gap-6 h-[80vh] md:h-[75vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-800 scrollbar-track-transparent px-4 pt-4 pb-2 md:pr-2"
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
                className="flex flex-col items-end gap-2"
              >
                <div className="flex items-center gap-2 mb-1">
                <span className="text-zinc-600">----------------------</span>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    {chat.senderInfo?.name || "User"}
                  </span>
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600">
                    <CustomAvatar user={chat.senderInfo?.name || "User" } size="xxs" />
                  </div>
                </div>
                <div className="relative">
                  <div className="relative bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-800 rounded-2xl px-4 py-3 shadow-sm">
                    {(() => {
                      const isLongMessage =
                        chat.content && chat.content.length > 200;
                      const isExpanded = expandedMessages.has(index);
                      const shouldShowExpandButton =
                        isLongMessage && !isMsgStreaming;

                      return (
                        <div className="w-full">
                          <p
                            className={`text-gray-800 dark:text-gray-100 text-sm leading-relaxed whitespace-pre-wrap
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
                    <div className="bg-gradient-to-br from-gray-50 to-white dark:from-zinc-900 dark:to-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
                      {chat.role === "assistant" && (
                        <div className="prose prose-sm dark:prose-invert max-w-none text-gray-800 dark:text-gray-100 w-full">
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
                                      className="w-full group/title"
                                    >
                                      <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 dark:from-zinc-900 dark:to-zinc-800 border border-gray-300 dark:border-zinc-700 transition-all duration-200 group-hover/title:border-emerald-400/30">
                                        <div className="flex items-center gap-3">
                                          <div className="p-2 rounded-lg bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700">
                                            <FileCode
                                              size={16}
                                              className="text-emerald-600 dark:text-emerald-400"
                                            />
                                          </div>
                                          <div className="text-left">
                                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                              {titleFromMessage}
                                            </h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                              Click to{" "}
                                              {isExpanded
                                                ? "collapse"
                                                : "expand"}{" "}
                                              details
                                            </p>
                                          </div>
                                        </div>
                                        <div className="p-2 rounded-lg bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 transition-transform group-hover/title:scale-110">
                                          {isExpanded ? (
                                            <ChevronsUp
                                              size={16}
                                              className="text-gray-500 dark:text-gray-400"
                                            />
                                          ) : (
                                            <ChevronsDown
                                              size={16}
                                              className="text-gray-500 dark:text-gray-400"
                                            />
                                          )}
                                        </div>
                                      </div>
                                    </button>

                                    {/* Explanation */}
                                    {isExpanded && hasExplanation && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        className="mt-3 p-4 rounded-xl bg-gray-50/50 dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800"
                                      >
                                        <div className="prose prose-sm dark:prose-invert max-w-none">
                                          <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                              p: ({ node, ...props }) => (
                                                <p
                                                  className="mb-2 text-gray-700 dark:text-gray-300 leading-relaxed"
                                                  {...props}
                                                />
                                              ),
                                              ul: ({ node, ...props }) => (
                                                <ul
                                                  className="list-disc pl-5 mb-2 space-y-1 text-gray-700 dark:text-gray-300"
                                                  {...props}
                                                />
                                              ),
                                              ol: ({ node, ...props }) => (
                                                <ol
                                                  className="list-decimal pl-5 mb-2 space-y-1 text-gray-700 dark:text-gray-300"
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
                        <div className="group/file-updates rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950 shadow-sm dark:shadow-none backdrop-blur-sm transition-all duration-200 group-hover/file-updates:border-emerald-400/30">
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
                            className="w-full group/title focus:outline-none"
                          >
                            <div className="flex items-center justify-between p-4  rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 dark:from-zinc-900 dark:to-zinc-800 border border-gray-100 dark:border-zinc-800 hover:border-emerald-400/30 transition-all duration-200">
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700">
                                  <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div className="text-left">
                                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    File Updates
                                  </h4>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Live progress from the current build
                                    session.
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-xs font-medium">
                                  {isStreaming ? (
                                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                      <div
                                        className="w-3 h-3 relative"
                                        style={{ willChange: "transform" }}
                                      >
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      </div>
                                      Updating...
                                    </span>
                                  ) : (
                                    <span className="text-zinc-500 dark:text-zinc-400">
                                      {chat.updates.length} update
                                      {chat.updates.length === 1 ? "" : "s"}
                                    </span>
                                  )}
                                </div>
                                <div className="p-2 rounded-lg bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 transition-transform group-hover/title:scale-110">
                                  {isFileUpdatesExpanded ? (
                                    <ChevronsUp className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                  ) : (
                                    <ChevronsDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                  )}
                                </div>
                              </div>
                            </div>
                          </button>
                          {isFileUpdatesExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="space-y-2 px-4 py-4 max-h-[320px] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-400 dark:scrollbar-thumb-zinc-600 pr-2"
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
                                const showAsPending =
                                  isStreaming &&
                                  !isInProgress &&
                                  !isCurrentlyGenerating &&
                                  !isCompleted;

                                const statusLabel =
                                  isInProgress || isCurrentlyGenerating
                                    ? "In progress"
                                    : showAsCompleted
                                    ? "Completed"
                                    : "Pending";

                                const statusBadgeClasses =
                                  isInProgress || isCurrentlyGenerating
                                    ? "text-blue-600 dark:text-blue-300 bg-blue-100/70 dark:bg-blue-900/40 border-blue-200/60 dark:border-blue-700/40"
                                    : showAsCompleted
                                    ? "text-emerald-600 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-900/35 border-emerald-200/60 dark:border-emerald-700/40"
                                    : "text-zinc-600 dark:text-zinc-300 bg-zinc-200/60 dark:bg-zinc-800/50 border-zinc-300/60 dark:border-zinc-700/40";

                                return (
                                  <div
                                    key={i}
                                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all duration-200 ${
                                      isInProgress || isCurrentlyGenerating
                                        ? "bg-zinc-100/80 dark:bg-zinc-900/40 border-zinc-200/70 dark:border-zinc-800 shadow-sm"
                                        : showAsCompleted
                                        ? "bg-zinc-50/80 dark:bg-zinc-900/30 border-zinc-200/70 dark:border-zinc-800 shadow-sm"
                                        : "bg-zinc-100/70 dark:bg-zinc-900/50 border-zinc-200/70 dark:border-zinc-800/60"
                                    }`}
                                  >
                                    {isInProgress || isCurrentlyGenerating ? (
                                      <div
                                        className="w-4 h-4 relative shrink-0"
                                        style={{ willChange: "transform" }}
                                      >
                                        <Loader className="w-4 h-4 text-zinc-500 dark:text-zinc-400 animate-spin" />
                                      </div>
                                    ) : showAsCompleted ? (
                                      <FaCircleCheck className="w-4 h-4 text-green-500 dark:text-emerald-300 shrink-0" />
                                    ) : (
                                      <Clock className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-zinc-200/60 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-300">
                                          {update.operation}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300 font-mono text-xs truncate max-w-full">
                                          <FileCode className="w-3 h-3" />
                                          <span className="truncate">
                                            {update.file}
                                          </span>
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </div>
                      )}

                      {/* Model Badge and Usage Info */}
                      {chat.model && !isStreaming && (
                        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-zinc-800">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {/* Model Badge */}
                              <div className="flex items-center gap-1.5 text-xs appearance-none shadow-lg rounded-full text-gray-900 dark:text-zinc-300 font-medium">
                                {(() => {
                                  const data = getModelInfo(chat.model);

                                  return (
                                    <>
                                      {data.logo && (
                                        <img
                                          src={data.logo}
                                          alt={data.provider}
                                          className="w-5 h-5 object-contain"
                                        />
                                      )}
                                      <span className="text-gray-500 truncate max-w-[100px] dark:text-gray-400">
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
        <div className="flex items-center justify-center">
          <div className="px-4 py-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-zinc-900 dark:to-zinc-950 border border-gray-200 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 animate-spin"></div>
                <Zap className="absolute inset-0 m-auto w-3 h-3 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Processing request
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  This may take a moment...
                </p>
              </div>
            </div>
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
