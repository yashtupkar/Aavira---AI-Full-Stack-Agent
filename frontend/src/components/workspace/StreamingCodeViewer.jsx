import React, { useEffect, useRef } from "react";
import { Loader2, FileCode } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { getLanguageFromFilename } from "../../utils/fileUtils";

// Optimized Streaming Code Viewer Component with React.memo
const StreamingCodeViewer = React.memo(
  ({ streamingFiles, currentGeneratingFile }) => {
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
        const lineCount = code.split("\n").length;

        return (
          <div
            key={filename}
            ref={(el) => {
              if (el) fileElementRefs.current[filename] = el;
            }}
            className={`bg-zinc-900 rounded-lg overflow-hidden border-2 ${
              isCurrentlyGenerating
                ? "border-blue-500/70 shadow-lg shadow-blue-500/20"
                : "border-zinc-800"
            } transition-all duration-200 will-change-transform`}
            style={{
              willChange: isCurrentlyGenerating ? "transform, opacity" : "auto",
            }}
          >
            {/* File Header */}
            <div className="bg-zinc-800 px-4 py-2.5 font-mono text-sm text-zinc-200 flex items-center gap-2 border-b border-zinc-700">
              {isCurrentlyGenerating ? (
                <div
                  className="w-4 h-4 flex-shrink-0 relative"
                  style={{ willChange: "transform" }}
                >
                  <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                </div>
              ) : (
                <FileCode className="w-4 h-4 text-green-400 flex-shrink-0" />
              )}
              <span className="truncate flex-1">{filename}</span>
              {isCurrentlyGenerating && (
                <span
                  className="text-xs text-blue-300 font-semibold px-2 py-0.5 bg-blue-700/50 rounded border border-blue-600/50"
                  style={{
                    animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                    willChange: "opacity",
                  }}
                >
                  STREAMING
                </span>
              )}
              {!isCurrentlyGenerating && (
                <span className="text-xs text-green-300 font-semibold px-2 py-0.5 bg-green-700/50 rounded border border-green-600/50">
                  COMPLETE
                </span>
              )}
            </div>

            {/* Code Content with Syntax Highlighting */}
            <div
              ref={(el) => {
                if (el) containerRefs.current[filename] = el;
              }}
              className="relative max-h-[500px] overflow-y-auto scrollbar-custom bg-[#1e1e1e]"
              style={{
                willChange: isCurrentlyGenerating ? "scroll-position" : "auto",
              }}
            >
              <SyntaxHighlighter
                language={language}
                style={{
                  ...vscDarkPlus,
                  'code[class*="language-"]': {
                    ...vscDarkPlus['code[class*="language-"]'],
                    fontFamily: "monospace",
                    fontSize: "13px",
                    lineHeight: "1.5",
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
                    padding: "1rem",
                    overflow: "visible", // Let parent handle overflow
                    background: "transparent",
                  },
                }}
                showLineNumbers={true}
                wrapLines={true}
                lineNumberStyle={{
                  minWidth: "2.5em",
                  paddingRight: "1em",
                  color: "#6e7681",
                  textAlign: "right",
                }}
              >
                {code}
              </SyntaxHighlighter>
              {isCurrentlyGenerating && (
                <div
                  className="absolute bottom-4 right-4 flex items-center gap-2 bg-zinc-800/90 px-3 py-1.5 rounded-lg border border-zinc-700 z-10 backdrop-blur-sm"
                  style={{
                    willChange: "opacity, transform",
                  }}
                >
                  <span
                    className="inline-block w-2 h-4 bg-blue-500"
                    style={{
                      animation:
                        "pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                      willChange: "opacity",
                    }}
                  />
                  <span className="text-xs text-blue-400 font-medium">
                    Typing...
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
            <div className="px-4 py-2 bg-zinc-800 border-t border-zinc-700 flex items-center justify-between text-xs text-zinc-400">
              <span>{lineCount} lines</span>
              <span>{code.length} characters</span>
              <span className="text-zinc-500">{language}</span>
            </div>
          </div>
        );
      });
    }, [fileEntries, currentGeneratingFile]);

    return (
      <div className="w-full h-full bg-zinc-950 text-zinc-100 rounded-lg flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 relative"
              style={{ willChange: "transform" }}
            >
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Streaming Code Generation
            </h3>
          </div>
          <span
            className="text-xs text-blue-300 font-semibold px-3 py-1 bg-blue-700/50 rounded-full border border-blue-600/50"
            style={{
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
              willChange: "opacity",
            }}
          >
            LIVE STREAMING
          </span>
        </div>

        {/* Streaming Files Container */}
        <div
          ref={mainContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-custom bg-zinc-950"
          style={{ willChange: "scroll-position" }}
        >
          {fileEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-400">
              <div
                className="w-12 h-12 relative"
                style={{ willChange: "transform" }}
              >
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
              </div>
              <p className="text-sm">Waiting for code to stream...</p>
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
