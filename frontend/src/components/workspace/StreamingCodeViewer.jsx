import React, { useEffect, useRef } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { getLanguageFromFilename } from "../../utils/fileUtils";

const SEARCH_MARKER_RE = /^[<>]{5,10}\s*SEARCH\b/i;
const DIVIDER_MARKER_RE = /^={5,10}$/;
const REPLACE_MARKER_RE = /^[<>]{5,10}\s*REPLACE\b/i;

// Render live SEARCH/REPLACE patch hunks with VS Code-style diff highlighting
function PatchDiffPreview({ diffText }) {
  const lines = (diffText || "").split("\n");
  let section = "neutral"; // neutral | search | replace

  return (
    <pre className="m-0 p-3.5 font-mono text-[12.5px] leading-[1.55] overflow-x-auto bg-[#141413]">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (SEARCH_MARKER_RE.test(trimmed)) {
          section = "search";
          return (
            <div key={idx} className="text-zinc-500 text-[11px] select-none py-0.5">
              {line}
            </div>
          );
        }
        if (DIVIDER_MARKER_RE.test(trimmed)) {
          section = "replace";
          return (
            <div key={idx} className="text-zinc-500 text-[11px] select-none py-0.5">
              {line}
            </div>
          );
        }
        if (REPLACE_MARKER_RE.test(trimmed)) {
          section = "neutral";
          return (
            <div key={idx} className="text-zinc-500 text-[11px] select-none py-0.5 mb-2">
              {line}
            </div>
          );
        }

        const rowClass =
          section === "search"
            ? "bg-red-500/15 text-red-200 border-l-2 border-red-400/70 pl-2"
            : section === "replace"
            ? "bg-emerald-500/15 text-emerald-200 border-l-2 border-emerald-400/70 pl-2"
            : "text-zinc-300 pl-2";
        const prefix = section === "search" ? "- " : section === "replace" ? "+ " : "  ";

        return (
          <div key={idx} className={`${rowClass} whitespace-pre`}>
            <span className="opacity-60 select-none">{prefix}</span>
            {line}
          </div>
        );
      })}
    </pre>
  );
}

// Optimized Streaming Code Viewer Component with React.memo
const StreamingCodeViewer = React.memo(
  ({
    streamingFiles,
    currentGeneratingFile,
    streamingPatches = {},
    onRetryPatch,
  }) => {
    const codeEndRef = useRef(null);
    const containerRefs = useRef({});
    const scrollTimeoutRef = useRef(null);
    const scrollAnimationFrameRef = useRef(null);
    const mainContainerRef = useRef(null);
    const fileElementRefs = useRef({});
    const previousFilesCountRef = useRef(0);
    const lastScrollTopRef = useRef({});

    // Auto-scroll main container when new file starts generating
    useEffect(() => {
      const fileKeys = Object.keys(streamingFiles);
      const currentFilesCount = fileKeys.length;
      const previousFilesCount = previousFilesCountRef.current;

      // If a new file was added, scroll to it
      if (currentFilesCount > previousFilesCount && currentGeneratingFile) {
        // Use requestIdleCallback for non-critical scroll operations
        const scrollToNewFile = () => {
          const normalizedCurrentFile = currentGeneratingFile.startsWith("/")
            ? currentGeneratingFile
            : `/${currentGeneratingFile}`;

          // Try both normalized and original filename
          const newFileElement =
            fileElementRefs.current[normalizedCurrentFile] ||
            fileElementRefs.current[currentGeneratingFile] ||
            fileElementRefs.current[normalizedCurrentFile.slice(1)];

          if (newFileElement && mainContainerRef.current) {
            // Use single requestAnimationFrame for better performance
            requestAnimationFrame(() => {
              newFileElement.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "nearest",
              });
            });
          }
        };

        // Use shorter timeout for more responsive UI
        const timeoutId = setTimeout(scrollToNewFile, 50);
        return () => clearTimeout(timeoutId);
      }

      previousFilesCountRef.current = currentFilesCount;
    }, [streamingFiles, currentGeneratingFile]);

    // Optimized smooth auto-scroll with throttling
    useEffect(() => {
      // Cancel any pending scroll operations
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (scrollAnimationFrameRef.current) {
        cancelAnimationFrame(scrollAnimationFrameRef.current);
      }

      // Throttle scroll updates for better performance (50ms instead of 150ms)
      scrollTimeoutRef.current = setTimeout(() => {
        scrollAnimationFrameRef.current = requestAnimationFrame(() => {
          Object.entries(streamingFiles).forEach(([filename, code]) => {
            const container = containerRefs.current[filename];
            if (!container) return;

            // Check if this is the currently generating file
            const isCurrentlyGenerating =
              currentGeneratingFile &&
              (filename === currentGeneratingFile ||
                filename === currentGeneratingFile.replace(/^\//, "") ||
                currentGeneratingFile === `/${filename}`);

            // Always auto-scroll for currently generating file during streaming
            if (isCurrentlyGenerating) {
              const { scrollHeight, clientHeight, scrollTop } = container;
              const newScrollTop = scrollHeight - clientHeight;

              // Only scroll if position changed significantly (avoid micro-scrolls)
              if (
                Math.abs(
                  newScrollTop - (lastScrollTopRef.current[filename] || 0)
                ) > 5
              ) {
                container.scrollTo({
                  top: newScrollTop,
                  behavior: "smooth",
                });
                lastScrollTopRef.current[filename] = newScrollTop;
              }
            }
          });
        });
      }, 50); // Reduced debounce for more responsive scrolling

      return () => {
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        if (scrollAnimationFrameRef.current) {
          cancelAnimationFrame(scrollAnimationFrameRef.current);
        }
      };
    }, [streamingFiles, currentGeneratingFile]);

    // Memoize file entries to prevent unnecessary re-renders
    const fileEntries = React.useMemo(() => {
      return Object.entries(streamingFiles);
    }, [streamingFiles]);

    // Memoized code file component to prevent re-renders
    const CodeFile = React.useMemo(() => {
      return fileEntries.map(([filename, code]) => {
        const isCurrentlyGenerating =
          currentGeneratingFile &&
          (filename === currentGeneratingFile ||
            filename === currentGeneratingFile.replace(/^\//, "") ||
            currentGeneratingFile === `/${filename}`);

        const language = getLanguageFromFilename(filename);
        const normalizedKey = filename.startsWith("/") ? filename : `/${filename}`;
        const patchInfo =
          streamingPatches[filename] ||
          streamingPatches[normalizedKey] ||
          streamingPatches[filename.replace(/^\//, "")];
        const isPatchStreaming = Boolean(
          patchInfo?.isPatch &&
            !patchInfo?.applied &&
            !patchInfo?.failed &&
            isCurrentlyGenerating
        );
        const isPatchFailed = Boolean(
          patchInfo?.isPatch && patchInfo?.failed && !isCurrentlyGenerating
        );
        const isPatchedDone = Boolean(
          patchInfo?.applied && !patchInfo?.failed && !isCurrentlyGenerating
        );
        const lineCount = code.split("\n").length;

        return (
          <div
            key={filename}
            ref={(el) => {
              if (el) fileElementRefs.current[filename] = el;
            }}
            className={`bg-[#1d1d1c] rounded-2xl overflow-hidden border ${
              isCurrentlyGenerating
                ? "border-blue-500/40"
                : "border-white/10"
            } transition-colors duration-200 will-change-transform`}
            style={{
              willChange: isCurrentlyGenerating ? "transform, opacity" : "auto",
            }}
          >
            {/* File Header */}
            <div className="bg-[#272726]/80 px-3.5 py-2 font-mono text-xs text-zinc-200 flex items-center gap-2 border-b border-white/10">
              {isCurrentlyGenerating ? (
                <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
              <span className="truncate flex-1">{filename}</span>
              {isCurrentlyGenerating ? (
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                    isPatchStreaming
                      ? "text-amber-300 bg-amber-500/15 border-amber-500/25"
                      : "text-blue-300 bg-blue-500/15 border-blue-500/25"
                  }`}
                >
                  {isPatchStreaming ? "Patching" : "Streaming"}
                </span>
              ) : isPatchFailed ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-amber-300 font-medium px-2 py-0.5 bg-amber-500/15 rounded-full border border-amber-500/25">
                    Patch Failed
                  </span>
                  {onRetryPatch && (
                    <button
                      type="button"
                      onClick={() => onRetryPatch(filename)}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-emerald-300 font-medium px-2 py-0.5 bg-emerald-500/15 rounded-full border border-emerald-500/25">
                  {isPatchedDone ? "Patched" : "Done"}
                </span>
              )}
            </div>

            {/* Code Content with Syntax Highlighting */}
            <div
              ref={(el) => {
                if (el) containerRefs.current[filename] = el;
              }}
              className="relative max-h-[420px] overflow-y-auto scrollbar-custom bg-[#141413]"
              style={{
                willChange: isCurrentlyGenerating ? "scroll-position" : "auto",
              }}
            >
              {isPatchStreaming || (isPatchFailed && patchInfo?.diffText) ? (
                <PatchDiffPreview diffText={patchInfo?.diffText || ""} />
              ) : (
                <SyntaxHighlighter
                  language={language}
                  style={{
                    ...vscDarkPlus,
                    'code[class*="language-"]': {
                      ...vscDarkPlus['code[class*="language-"]'],
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "12.5px",
                      lineHeight: "1.55",
                      direction: "ltr",
                      textAlign: "left",
                      whiteSpace: "pre",
                      wordSpacing: "normal",
                      wordBreak: "normal",
                      tabSize: 2,
                      hyphens: "none",
                    },
                    'pre[class*="language-"]': {
                      ...vscDarkPlus['pre[class*="language-"]'],
                      margin: 0,
                      padding: "0.875rem 1rem",
                      overflow: "visible", // Let parent handle overflow
                      background: "transparent",
                    },
                  }}
                  showLineNumbers={true}
                  wrapLines={true}
                  lineNumberStyle={{
                    minWidth: "2.5em",
                    paddingRight: "1em",
                    color: "#52525b",
                    textAlign: "right",
                  }}
                >
                  {code}
                </SyntaxHighlighter>
              )}
              {isCurrentlyGenerating && (
                <div
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-[#1d1d1c]/90 px-2.5 py-1 rounded-full border border-white/10 z-10 backdrop-blur-md"
                  style={{
                    willChange: "opacity, transform",
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  <span className="text-[11px] text-zinc-300 font-medium">
                    Writing...
                  </span>
                </div>
              )}
              {/* Invisible div at the end for scroll reference */}
              <div
                ref={(el) => {
                  if (isCurrentlyGenerating && el) {
                    codeEndRef.current = el;
                  }
                }}
                className="h-1"
              />
            </div>

            {/* File Stats */}
            <div className="px-3.5 py-1.5 bg-[#1d1d1c] border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-zinc-500">
              <span>{lineCount} lines</span>
              <span>{code.length} chars</span>
              <span>{language}</span>
            </div>
          </div>
        );
      });
    }, [fileEntries, currentGeneratingFile, streamingPatches]);

    return (
      <div className="w-full h-full bg-[#141413] text-zinc-100 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-10 shrink-0 bg-[#1d1d1c] px-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin" />
            <h3 className="text-xs font-medium text-zinc-200">
              Generating Workspace
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-blue-300 font-mono px-2.5 py-0.5 bg-blue-500/10 rounded-full border border-blue-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            {fileEntries.length} {fileEntries.length === 1 ? "file" : "files"}
          </span>
        </div>

        {/* Streaming Files Container */}
        <div
          ref={mainContainerRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 scrollbar-custom bg-[#141413]"
          style={{ willChange: "scroll-position" }}
        >
          {fileEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-400">
              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#1d1d1c] border border-white/10">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                <p className="text-xs text-zinc-300">
                  Waiting for files to stream...
                </p>
              </div>
            </div>
          ) : (
            CodeFile
          )}
        </div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function for React.memo
    // Returns true if props are equal (skip re-render), false if different (re-render)
    const prevFiles = Object.keys(prevProps.streamingFiles);
    const nextFiles = Object.keys(nextProps.streamingFiles);

    // Check if files changed
    if (prevFiles.length !== nextFiles.length) return false;
    if (prevFiles.some((f) => !nextFiles.includes(f))) return false;

    // Check if current generating file changed
    if (prevProps.currentGeneratingFile !== nextProps.currentGeneratingFile)
      return false;

    // Check if patch diff text changed
    if (prevProps.streamingPatches !== nextProps.streamingPatches) {
      const prevPatchKeys = Object.keys(prevProps.streamingPatches || {});
      const nextPatchKeys = Object.keys(nextProps.streamingPatches || {});
      if (prevPatchKeys.length !== nextPatchKeys.length) return false;
      for (const k of nextPatchKeys) {
        const p = prevProps.streamingPatches?.[k];
        const n = nextProps.streamingPatches?.[k];
        if (p?.applied !== n?.applied || p?.diffText !== n?.diffText) {
          return false;
        }
      }
    }

    // Check if any file content changed significantly (only check currently generating file)
    if (prevProps.currentGeneratingFile) {
      const currentFile = prevProps.currentGeneratingFile;
      const prevCode = prevProps.streamingFiles[currentFile] || "";
      const nextCode = nextProps.streamingFiles[currentFile] || "";
      // Only re-render if content changed significantly (more than 10 chars difference)
      if (Math.abs(prevCode.length - nextCode.length) > 10) return false;
    }

    // Check all files for significant changes
    for (const filename of prevFiles) {
      const prevCode = prevProps.streamingFiles[filename] || "";
      const nextCode = nextProps.streamingFiles[filename] || "";
      // Re-render if content changed significantly
      if (Math.abs(prevCode.length - nextCode.length) > 10) return false;
    }

    return true; // Props are equal, skip re-render
  }
);

export default StreamingCodeViewer;
