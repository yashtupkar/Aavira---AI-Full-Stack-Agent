import React, { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import Avatar from "react-avatar";
import CodeEditor from "../components/CodeEditor";
import AppSideBar from "../components/globalComponents/AppSideBar";
import {
  Bot,
  CheckCircle,
  ChevronsDown,
  ChevronsUp,
  CircleStop,
  ExternalLink,
  FolderGit2,
  FolderInput,
  Github,
  LaptopMinimalCheck,
  Link,
  Menu,
  Pen,
  Rocket,
  SendHorizontal,
  Terminal,
  FileCode,
  Loader2,
  Clock,
  Sparkles,
  Zap,
  Paperclip,
  ArrowUpFromDot,
  Loader,
} from "lucide-react";
import { Check } from "lucide-react";
import axios from "axios";
import { FaFigma } from "react-icons/fa";
import UpgradePopup from "../components/modals/UpgradePopup";
import { FaCircleCheck, FaCrown, FaGithub } from "react-icons/fa6";
import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
import ExportProjectModal from "../components/modals/ExportProjectModal";
import GitHubExportModal from "../components/modals/GitHubExportModal";
import DeployProjectModal from "../components/modals/DeployProjectModal";
import { ThemeToggle } from "../components/globalComponents/ThemeTogler";
import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
import { userData } from "../context/UserDetailContext";
import { Helmet } from "react-helmet";
import CustomAvatar from "../components/globalComponents/CustomAvatar";
import WebsitePreview from "../components/globalComponents/LiveWebsitePreview";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
import ResizableSplitPane from "../components/globalComponents/ResizableSplitPane";

// Helper function to detect language from filename
const getLanguageFromFilename = (filename) => {
  const ext = filename.split(".").pop()?.toLowerCase();
  const langMap = {
    js: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    py: "python",
    java: "java",
    cpp: "cpp",
    c: "c",
    css: "css",
    html: "html",
    json: "json",
    xml: "xml",
    md: "markdown",
    sh: "bash",
    sql: "sql",
    php: "php",
    rb: "ruby",
    go: "go",
    rs: "rust",
    vue: "vue",
    svelte: "svelte",
  };
  return langMap[ext] || "javascript";
};

// Streaming Code Viewer Component
const StreamingCodeViewer = ({ streamingFiles, currentGeneratingFile }) => {
  const codeEndRef = useRef(null);
  const containerRefs = useRef({});
  const scrollTimeoutRef = useRef(null);
  const mainContainerRef = useRef(null);
  const fileElementRefs = useRef({});
  const previousFilesCountRef = useRef(0);

  // Auto-scroll main container when new file starts generating
  useEffect(() => {
    const fileKeys = Object.keys(streamingFiles);
    const currentFilesCount = fileKeys.length;
    const previousFilesCount = previousFilesCountRef.current;

    // If a new file was added, scroll to it
    if (currentFilesCount > previousFilesCount && currentGeneratingFile) {
      // Wait a bit for DOM to update
      setTimeout(() => {
        const normalizedCurrentFile = currentGeneratingFile.startsWith("/")
          ? currentGeneratingFile
          : `/${currentGeneratingFile}`;

        // Try both normalized and original filename
        const newFileElement =
          fileElementRefs.current[normalizedCurrentFile] ||
          fileElementRefs.current[currentGeneratingFile] ||
          fileElementRefs.current[normalizedCurrentFile.slice(1)];

        if (newFileElement && mainContainerRef.current) {
          // Scroll the new file into view smoothly
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              newFileElement.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "nearest",
              });
            });
          });
        }
      }, 150);
    }

    previousFilesCountRef.current = currentFilesCount;
  }, [streamingFiles, currentGeneratingFile]);

  // Smooth auto-scroll - always scroll during streaming
  useEffect(() => {
    // Clear any pending scroll
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Debounce scroll updates to prevent excessive scrolling but ensure smooth updates
    scrollTimeoutRef.current = setTimeout(() => {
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
          // Use double requestAnimationFrame for smoother animation
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (container) {
                const { scrollHeight, clientHeight } = container;
                container.scrollTo({
                  top: scrollHeight - clientHeight,
                  behavior: "smooth",
                });
              }
            });
          });
        }
      });
    }, 150); // Slightly longer debounce for smoother experience

    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [streamingFiles, currentGeneratingFile]);

  return (
    <div className="w-full h-full bg-zinc-950 text-zinc-100 rounded-lg flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
          <h3 className="text-lg font-semibold text-white">
            Streaming Code Generation
          </h3>
        </div>
        <span className="text-xs text-blue-300 font-semibold px-3 py-1 bg-blue-700/50 rounded-full animate-pulse border border-blue-600/50">
          LIVE STREAMING
        </span>
      </div>

      {/* Streaming Files Container */}
      <div
        ref={mainContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-zinc-950"
      >
        {Object.keys(streamingFiles).length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-400">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
            <p className="text-sm">Waiting for code to stream...</p>
          </div>
        ) : (
          Object.entries(streamingFiles).map(([filename, code]) => {
            const isCurrentlyGenerating =
              currentGeneratingFile &&
              (filename === currentGeneratingFile ||
                filename === currentGeneratingFile.replace(/^\//, "") ||
                currentGeneratingFile === `/${filename}`);

            const language = getLanguageFromFilename(filename);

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
                } transition-all duration-300`}
              >
                {/* File Header */}
                <div className="bg-zinc-800 px-4 py-2.5 font-mono text-sm text-zinc-200 flex items-center gap-2 border-b border-zinc-700">
                  {isCurrentlyGenerating ? (
                    <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
                  ) : (
                    <FileCode className="w-4 h-4 text-green-400 flex-shrink-0" />
                  )}
                  <span className="truncate flex-1">{filename}</span>
                  {isCurrentlyGenerating && (
                    <span className="text-xs text-blue-300 font-semibold px-2 py-0.5 bg-blue-700/50 rounded animate-pulse border border-blue-600/50">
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
                  className="relative max-h-[500px] overflow-y-auto custom-scrollbar bg-[#1e1e1e]"
                >
                  <SyntaxHighlighter
                    language={language}
                    style={vscDarkPlus}
                    customStyle={{
                      margin: 0,
                      padding: "1rem",
                      background: "#1e1e1e",
                      fontSize: "0.875rem",
                      lineHeight: "1.5",
                    }}
                    wrapLongLines={true}
                    showLineNumbers={true}
                    lineNumberStyle={{
                      minWidth: "3em",
                      paddingRight: "1em",
                      color: "#858585",
                      userSelect: "none",
                    }}
                  >
                    {code}
                  </SyntaxHighlighter>
                  {isCurrentlyGenerating && (
                    <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-zinc-800/90 px-3 py-1.5 rounded-lg border border-zinc-700 z-10">
                      <span className="inline-block w-2 h-4 bg-blue-500 animate-pulse" />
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
                  <span>{code.split("\n").length} lines</span>
                  <span>{code.length} characters</span>
                  <span className="text-zinc-500">{language}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const WorkspacePage = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [newPrompt, setNewPrompt] = useState("");
  const [refetch, setRefetch] = useState(false);
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [userPromt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [userAvatar, setUserAvatar] = useState(user?.avatar);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [isCodeEditorOpen, setIsCodeEditorOpen] = useState("false");
  const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
  const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
  const [isGitHubExportPopupOpen, setIsGitHubExportPopupOpen] = useState(false);
  const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
  const [sandpackError, setSandpackError] = useState(null);
  const [selectedModel, setSelectedModel] = useState(
    "anthropic/claude-sonnet-4.5"
  );

  // Streaming state
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingFiles, setStreamingFiles] = useState({});
  const [streamingMetadata, setStreamingMetadata] = useState({
    intro: "",
    title: "",
    explanation: "",
    setup: "",
  });
  const [streamingUpdates, setStreamingUpdates] = useState([]);
  const [currentGeneratingFile, setCurrentGeneratingFile] = useState(null);
  const streamingRef = useRef(false);
  const refetchTimeoutRef = useRef(null);

  const handleCodeEditorError = (errorText) => {
    setSandpackError(errorText);
    console.log("Error received from CodeEditor:", errorText);
  };

  const { userDetails } = userData();

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      setProjectData(response.data.project);

      setError(null);
    } catch (err) {
      console.error("Error fetching project:", err);
      setError("Failed to load project details");
      setProjectData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPopup = () => {
    setIsUpgradePopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsUpgradePopupOpen(false);
  };
  const handleExportClosePopup = () => {
    setIsExportPopupOpen(false);
  };
  const handleDeployClosePopup = () => {
    setIsDeployPopupOpen(false);
  };

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const data = response.data; //

      if (!data || !data.messages) {
        console.error("Error fetching chat: No data or messages found");
        return null;
      }

      const firstUserMessage = data.messages.find((msg) => msg.role === "user");
      if (firstUserMessage) {
        setUserPrompt(firstUserMessage.content);
      }

      setChatHistory(data.messages);
      setIsCodeEditorOpen(true);

      // Return prompt and model for auto-generation check
      return {
        prompt: firstUserMessage?.content || null,
        model: data.metadata?.model || null,
        isStreaming: data.metadata?.streaming || false,
        aiSuccess: data.metadata?.aiSuccess || false,
      };
    } catch (error) {
      console.error(
        "Error fetching chat history:",
        error.response?.data || error
      );
      return null;
    }
  };

  // Unified streaming function for generation, enhancement, and iterative updates
  const startUnifiedStreaming = async (prompt, model) => {
    if (streamingRef.current || !prompt || !sessionId) return;

    streamingRef.current = true;
    setIsStreaming(true);
    setLoading(true);

    // Create initial streaming assistant message immediately
    setChatHistory((prev) => {
      const lastMessage = prev[prev.length - 1];
      // Only create new message if last message is not already a streaming assistant message
      if (
        !lastMessage ||
        lastMessage.role !== "assistant" ||
        !lastMessage.streaming
      ) {
        return [
          ...prev,
          {
            role: "assistant",
            content: "",
            streaming: true,
            updates: [],
          },
        ];
      }
      return prev;
    });

    // Reset streaming metadata
    setStreamingMetadata({
      intro: "",
      title: "",
      explanation: "",
      setup: "",
    });
    setStreamingUpdates([]);
    setStreamingFiles({});

    try {
      const response = await fetch(`${apiURL}/api/unified-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          sessionId,
          prompt,
          userId: user._id,
          model: model || "anthropic/claude-sonnet-4.5",
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              handleStreamEvent(data);
            } catch (e) {
              console.error("Parse error:", e, "Line:", line);
            }
          }
        }
      }
    } catch (err) {
      console.error("Streaming error:", err);
      setError(err.message || "Failed to start streaming");
    } finally {
      setIsStreaming(false);
      setLoading(false);
      streamingRef.current = false;
      // Clear any pending refetch timeout
      if (refetchTimeoutRef.current) {
        clearTimeout(refetchTimeoutRef.current);
      }
      // Refetch project data after streaming completes
      setTimeout(() => {
        fetchProject();
        fetchChatHistory();
      }, 1000);
    }
  };

  // Start streaming generation if autoGenerate flag is set (keep for backward compatibility)
  const startStreamingGeneration = async (prompt, model) => {
    return startUnifiedStreaming(prompt, model);
  };

  const handleStreamEvent = (data) => {
    switch (data.type) {
      case "connected":
        console.log("Stream connected");
        break;

      case "status":
        // Handle status updates (e.g., scraping progress for web cloning)
        if (data.message) {
          // Update streaming message to show status
          setChatHistory((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.streaming
            ) {
              return prev.map((msg, idx) =>
                idx === prev.length - 1
                  ? { ...msg, content: data.message }
                  : msg
              );
            }
            // Create new streaming message if none exists
            return [
              ...prev,
              {
                role: "assistant",
                content: data.message,
                streaming: true,
                updates: [],
              },
            ];
          });
        }
        break;

      // Metadata field start events
      case "intro_start":
      case "title_start":
      case "explanation_start":
      case "setup_start":
        // Just log, chunks will accumulate
        break;

      // Metadata chunk events - accumulate content
      case "intro_chunk":
        if (data.chunk) {
          // Update metadata streaming buffer and chat history atomically
          setStreamingMetadata((prev) => {
            const newIntro = prev.intro + data.chunk;

            // Update chat history with streaming intro - ensure single streaming message
            setChatHistory((chatPrev) => {
              // Find the last assistant message (should be streaming)
              const lastAssistantIndex = chatPrev.length - 1;
              const lastMessage = chatPrev[lastAssistantIndex];

              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                // Update existing streaming message
                return chatPrev.map((msg, idx) =>
                  idx === lastAssistantIndex
                    ? { ...msg, content: newIntro }
                    : msg
                );
              } else {
                // Create new streaming assistant message if one doesn't exist
                return [
                  ...chatPrev,
                  {
                    role: "assistant",
                    content: newIntro,
                    streaming: true,
                    updates: [],
                  },
                ];
              }
            });

            return {
              ...prev,
              intro: newIntro,
            };
          });
        }
        break;

      case "title_chunk":
        if (data.chunk) {
          setStreamingMetadata((prev) => ({
            ...prev,
            title: prev.title + (data.chunk || ""),
          }));
        }
        break;

      case "explanation_chunk":
        if (data.chunk) {
          // Update metadata and chat history atomically
          setStreamingMetadata((prev) => {
            const newExplanation = prev.explanation + data.chunk;

            // Update existing streaming message with explanation if it exists
            setChatHistory((chatPrev) => {
              const lastAssistantIndex = chatPrev.length - 1;
              const lastMessage = chatPrev[lastAssistantIndex];
              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                const introText = prev.intro || "";
                const currentContent = lastMessage.content || "";
                // Append explanation to existing content if intro already exists in content
                const fullContent =
                  introText && currentContent.includes(introText)
                    ? `${currentContent}\n\n${newExplanation}`
                    : currentContent
                    ? `${currentContent}\n\n${newExplanation}`
                    : newExplanation;
                return chatPrev.map((msg, idx) =>
                  idx === lastAssistantIndex
                    ? { ...msg, content: fullContent }
                    : msg
                );
              }
              return chatPrev;
            });

            return {
              ...prev,
              explanation: newExplanation,
            };
          });
        }
        break;

      case "setup_chunk":
        if (data.chunk) {
          setStreamingMetadata((prev) => ({
            ...prev,
            setup: prev.setup + (data.chunk || ""),
          }));
        }
        break;

      // Complete metadata fields - only update if streaming message exists
      case "intro":
        if (data.content) {
          setStreamingMetadata((prev) => ({
            ...prev,
            intro: data.content,
          }));
          // Update existing streaming message or create new one
          setChatHistory((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.streaming
            ) {
              return prev.map((msg, idx) =>
                idx === prev.length - 1
                  ? { ...msg, content: data.content }
                  : msg
              );
            }
            // Only create new if no streaming message exists
            if (
              !lastMessage ||
              lastMessage.role !== "assistant" ||
              !lastMessage.streaming
            ) {
              return [
                ...prev,
                {
                  role: "assistant",
                  content: data.content,
                  streaming: true,
                  updates: [],
                },
              ];
            }
            return prev;
          });
        }
        break;

      case "title":
        if (data.content) {
          setStreamingMetadata((prev) => ({
            ...prev,
            title: data.content,
          }));
          // Update project title immediately if available
          if (projectData) {
            setProjectData((prev) => ({
              ...prev,
              projectTitle: data.content,
            }));
          }
        }
        break;

      case "explanation":
        if (data.content) {
          // Update metadata and chat history atomically
          setStreamingMetadata((prev) => {
            const introText = prev.intro || "";
            const explanationText = data.content;
            const fullContent = introText
              ? `${introText}\n\n${explanationText}`
              : explanationText;

            // Update existing streaming message with final explanation
            setChatHistory((chatPrev) => {
              const lastMessage = chatPrev[chatPrev.length - 1];
              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                return chatPrev.map((msg, idx) =>
                  idx === chatPrev.length - 1
                    ? { ...msg, content: fullContent }
                    : msg
                );
              }
              return chatPrev;
            });

            return {
              ...prev,
              explanation: data.content,
            };
          });
        }
        break;

      case "setup":
        setStreamingMetadata((prev) => ({
          ...prev,
          setup: data.content || "",
        }));
        break;

      // File events
      case "file_start":
        // Initialize file with empty content
        if (data.file) {
          // Normalize file path to have leading slash
          const normalizedFile = data.file.startsWith("/")
            ? data.file
            : `/${data.file}`;
          setCurrentGeneratingFile(normalizedFile);
          setStreamingFiles((prev) => ({
            ...prev,
            [normalizedFile]: prev[normalizedFile] || "",
          }));
          // Update status of update to in-progress
          setStreamingUpdates((prev) =>
            prev.map((u) =>
              u.file === normalizedFile || u.file === data.file
                ? { ...u, status: "in-progress" }
                : u
            )
          );
        }
        break;

      case "code_chunk":
        // Accumulate code chunks for current file
        if (data.file && data.chunk) {
          // Normalize file path to have leading slash
          const normalizedFile = data.file.startsWith("/")
            ? data.file
            : `/${data.file}`;
          if (
            !currentGeneratingFile ||
            currentGeneratingFile !== normalizedFile
          ) {
            setCurrentGeneratingFile(normalizedFile);
            // Update status of update to in-progress
            setStreamingUpdates((prev) =>
              prev.map((u) =>
                u.file === normalizedFile || u.file === data.file
                  ? { ...u, status: "in-progress" }
                  : u
              )
            );
          }
          setStreamingFiles((prev) => ({
            ...prev,
            [normalizedFile]: (prev[normalizedFile] || "") + data.chunk,
          }));
          // Debounce refetch to prevent flickering - only refetch every 500ms
          if (refetchTimeoutRef.current) {
            clearTimeout(refetchTimeoutRef.current);
          }
          refetchTimeoutRef.current = setTimeout(() => {
            setRefetch((prev) => !prev);
          }, 500);
        }
        break;

      case "file_complete":
        if (data.file && data.code) {
          // Normalize file path to have leading slash
          const normalizedFile = data.file.startsWith("/")
            ? data.file
            : `/${data.file}`;
          setStreamingFiles((prev) => ({
            ...prev,
            [normalizedFile]: data.code,
          }));
          // Clear current generating file if this is the one being generated
          if (currentGeneratingFile === normalizedFile) {
            setCurrentGeneratingFile(null);
          }
          // Update status of update to complete
          setStreamingUpdates((prev) =>
            prev.map((u) =>
              u.file === normalizedFile || u.file === data.file
                ? { ...u, status: "complete" }
                : u
            )
          );
          // Clear any pending refetch timeout
          if (refetchTimeoutRef.current) {
            clearTimeout(refetchTimeoutRef.current);
          }
          // Trigger refetch to update CodeEditor
          setRefetch((prev) => !prev);
        }
        break;

      case "update":
        if (data.operation && data.file) {
          const cleanFile = data.file.trim();

          // Check if update already exists
          setStreamingUpdates((prev) => {
            const exists = prev.some((u) => u.file === cleanFile);
            if (!exists) {
              return [
                ...prev,
                {
                  operation: data.operation,
                  file: cleanFile,
                  status: "pending",
                  timestamp: Date.now(),
                },
              ];
            }
            return prev;
          });

          // Add update to chat history - ensure single streaming message
          setChatHistory((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.streaming
            ) {
              // Append update to existing streaming assistant message
              const existingUpdates = lastMessage.updates || [];
              const updateExists = existingUpdates.some(
                (u) => u.file === cleanFile
              );
              if (!updateExists) {
                return prev.map((msg, idx) =>
                  idx === prev.length - 1
                    ? {
                        ...msg,
                        updates: [
                          ...existingUpdates,
                          {
                            operation: data.operation,
                            file: cleanFile,
                            status: "pending",
                          },
                        ],
                      }
                    : msg
                );
              }
              return prev;
            } else {
              // Create new streaming assistant message with update
              // If there's content from streaming metadata, include it
              const content = streamingMetadata.intro
                ? streamingMetadata.intro +
                  (streamingMetadata.explanation
                    ? "\n\n" + streamingMetadata.explanation
                    : "")
                : "";
              return [
                ...prev,
                {
                  role: "assistant",
                  content: content,
                  updates: [
                    {
                      operation: data.operation,
                      file: cleanFile,
                      status: "pending",
                    },
                  ],
                  streaming: true,
                },
              ];
            }
          });
        }
        break;

      case "done":
        console.log("Streaming complete");
        setIsStreaming(false);
        setLoading(false);
        setCurrentGeneratingFile(null);

        // Clear any pending refetch timeout
        if (refetchTimeoutRef.current) {
          clearTimeout(refetchTimeoutRef.current);
        }

        // Mark all streaming updates as complete
        setStreamingUpdates((prev) =>
          prev.map((update) => ({
            ...update,
            status: "complete",
          }))
        );

        // Finalize streaming assistant message with title and explanation
        setChatHistory((prev) => {
          if (
            prev.length > 0 &&
            prev[prev.length - 1].role === "assistant" &&
            prev[prev.length - 1].streaming
          ) {
            // Build final content with title and explanation
            let finalContent = prev[prev.length - 1].content || "";

            // Add title if available and not already in content
            if (
              streamingMetadata.title &&
              !finalContent.includes(streamingMetadata.title)
            ) {
              const titleSection = `\n\n## ${streamingMetadata.title}`;
              finalContent += titleSection;
            }

            // Explanation is already in content from chunks, but ensure it's there
            if (
              streamingMetadata.explanation &&
              !finalContent.includes(streamingMetadata.explanation)
            ) {
              finalContent += `\n\n${streamingMetadata.explanation}`;
            }

            // Mark all updates as complete in the message
            const updatedUpdates = (prev[prev.length - 1].updates || []).map(
              (update) => ({
                ...update,
                status: "complete",
              })
            );

            return prev.map((msg, idx) =>
              idx === prev.length - 1
                ? {
                    ...msg,
                    streaming: false,
                    content: finalContent,
                    title: streamingMetadata.title || null,
                    explanation: streamingMetadata.explanation || null,
                    updates: updatedUpdates,
                  }
                : msg
            );
          }
          return prev;
        });

        // Update database - the backend already saves title/explanation in Project
        // But we need to update the chat message as well
        // Since the backend updates the chat message in the final callback,
        // we'll let the backend handle it when it receives the "done" event

        // Final refetch
        fetchProject();
        fetchChatHistory();
        break;

      case "error":
        console.error("Streaming error:", data.message);
        setError(data.message || "Streaming error occurred");
        setIsStreaming(false);
        setLoading(false);
        break;

      default:
        // Silently ignore unknown events instead of logging
        break;
    }
  };

  // Load initial data
  useEffect(() => {
    fetchProject();
    fetchChatHistory();
  }, [sessionId]);

  // Separate effect to handle auto-generation after data is loaded
  useEffect(() => {
    // Only run if we have project data loaded
    if (projectData === null && isLoading) {
      return; // Still loading, wait
    }

    const checkAndStartGeneration = async () => {
      // Check if we should auto-start streaming
      // Priority: location.state (new navigation) > database check
      let shouldAutoGenerate = false;
      let promptToUse = null;
      let modelToUse = null;

      // First, check location.state (for new navigations from home page)
      if (location.state?.autoGenerate && location.state?.prompt) {
        // Check if project is already complete - if yes, don't regenerate
        const hasFiles = projectData?.files && projectData.files.length > 0;
        const hasProjectTitle =
          projectData?.projectTitle &&
          projectData.projectTitle.trim().length > 0;

        if (!hasFiles || !hasProjectTitle) {
          shouldAutoGenerate = true;
          promptToUse = location.state.prompt;
          modelToUse = location.state.model;
          // Update selected model if provided
          if (location.state.model) {
            setSelectedModel(location.state.model);
          }
        }
      }
      // Otherwise, check database (for page reloads - only if project is incomplete)
      else {
        // Fetch chat data to check completion status
        try {
          const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
          const chatData = response.data;

          if (chatData?.messages && chatData.messages.length > 0) {
            const firstUserMessage = chatData.messages.find(
              (msg) => msg.role === "user"
            );
            const hasFiles = projectData?.files && projectData.files.length > 0;
            const hasProjectTitle =
              projectData?.projectTitle &&
              projectData.projectTitle.trim().length > 0;
            const isCompleted = chatData.metadata?.aiSuccess === true;
            const isStreaming = chatData.metadata?.streaming === true;

            // Only auto-generate if:
            // - Project is empty/incomplete (no files or no title)
            // - Generation hasn't completed successfully
            // - Not currently streaming
            if (
              firstUserMessage &&
              (!hasFiles || !hasProjectTitle) &&
              !isCompleted &&
              !isStreaming
            ) {
              shouldAutoGenerate = true;
              promptToUse = firstUserMessage.content;
              modelToUse =
                chatData.metadata?.model || "anthropic/claude-sonnet-4.5";
              // Update selected model from database
              if (chatData.metadata?.model) {
                setSelectedModel(chatData.metadata.model);
              }
            } else if (chatData.metadata?.model) {
              // Update selected model even if not auto-generating
              setSelectedModel(chatData.metadata.model);
            }
          }
        } catch (error) {
          console.error("Error checking chat status:", error);
        }
      }

      // Start streaming if needed
      if (
        shouldAutoGenerate &&
        promptToUse &&
        !streamingRef.current &&
        sessionId &&
        user?._id
      ) {
        // Small delay to ensure page is fully loaded
        setTimeout(() => {
          startStreamingGeneration(promptToUse, modelToUse);
        }, 500);
      }
    };

    checkAndStartGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, projectData, isLoading, location.state]);

  const enhanceProject = async (newPrompt = "", sessionId) => {
    // Prevent proceeding with empty or whitespace-only prompt
    if (!newPrompt.trim() || !sessionId) return;

    // Reset refetch if previously set to true
    if (refetch === true) {
      setRefetch(false);
    }

    // Check if user message is already the last message (avoid duplicates)
    setChatHistory((prev) => {
      const lastMessage = prev[prev.length - 1];
      if (lastMessage?.role === "user" && lastMessage?.content === newPrompt) {
        // Already added, don't duplicate
        return prev;
      }
      // Add user message for immediate UI feedback
      return [...prev, { role: "user", content: newPrompt }];
    });

    setNewPrompt("");

    // Use unified streaming for enhancement with selected model
    await startUnifiedStreaming(newPrompt, selectedModel);
  };

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  return (
    <>
      <Helmet>
        <title>Workspace - Devplex</title>
      </Helmet>
      <ExportProjectModal
        isOpen={isExportPopupOpen}
        onClose={handleExportClosePopup}
        sessionId={sessionId}
      />
      <GitHubExportModal
        isOpen={isGitHubExportPopupOpen}
        onClose={() => setIsGitHubExportPopupOpen(false)}
        sessionId={sessionId}
      />
      <DeployProjectModal
        isOpen={isDeployPopupOpen}
        onClose={handleDeployClosePopup}
        sessionId={sessionId}
      />
      <UpgradePopup isOpen={isUpgradePopupOpen} onClose={handleClosePopup} />
      <div className="w-full overflow-y-hidden bg-white dark:bg-black h-screen flex flex-col gap-2 overflow-hidden">
        {/* Workspace navigation bar */}
        <div className="w-full flex items-center justify-between pl-10 pr-4 h-14 border-b border-gray-200 dark:border-white/20">
          <div className="ml-0 md:ml-10 px-2 flex gap-4 py-2 rounded bg-gray-100 dark:bg-zinc-800">
            <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
              <FolderGit2
                size={20}
                className="text-gray-600 dark:text-gray-300"
              />
              <span className="truncate max-w-[150px] md:max-w-[200px]">
                {projectData?.projectTitle}
              </span>
            </h1>
          </div>
          <TokenCounter userDetails={userDetails} />
          <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
            <h2
              onClick={() => {
                setIsUpgradePopupOpen(true);
              }}
              className="relative text-sm flex gap-1 items-center cursor-pointer bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-white py-1.5 px-4 rounded-full"
            >
              <span className="absolute -top-2 -left-2 text-yellow-500 -rotate-20">
                <FaCrown size={16} />
              </span>
              <span className="hidden md:block">Testing</span>{" "}
              <LaptopMinimalCheck size={16} />
            </h2>
            <h2
              onClick={() => {
                setIsExportPopupOpen(true);
              }}
              className="text-sm flex gap-1 items-center text-gray-800 dark:text-white cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 py-1.5 px-4 rounded-full transition-colors"
            >
              <span className="hidden md:block">Export</span>{" "}
              <FolderInput size={18} />
            </h2>
            <h2
              onClick={() => {
                setIsGitHubExportPopupOpen(true);
              }}
              className="text-sm flex gap-1 items-center text-white dark:text-black cursor-pointer bg-black dark:bg-white hover:bg-zinc-900 dark:hover:bg-zinc-100 py-1.5 px-4 rounded-full transition-colors"
            >
              <span className="hidden md:block">GitHub</span>{" "}
              <FaGithub size={18} />
            </h2>
            <h2
              onClick={() => {
                setIsDeployPopupOpen(true);
              }}
              className="text-sm flex gap-1 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-1.5 px-4 rounded-full transition-colors"
            >
              <span className="hidden md:block">Deploy</span>{" "}
              <Rocket size={18} />
            </h2>
          </div>
        </div>

        {/* Workspace content */}
        <div className="px-0 md:px-3 overflow-visible">
          {/* Desktop Layout with Resizable Split Pane */}
          <div className="hidden md:block h-[90vh] ml-0 md:ml-16 overflow-visible">
            <ResizableSplitPane
              defaultLeftWidth={35}
              minLeftWidth={30}
              minRightWidth={25}
              storageKey="workspace-split-pane-width"
            >
              {/* Left Panel - Message Area */}
              <div className="h-full mr-2 flex flex-col justify-between overflow-visible">
                {/* Chat Section */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
                >
                  {chatHistory.map((chat, index) => {
                    const isStreaming = chat.streaming === true;
                    const hasContent =
                      chat.content && chat.content.trim().length > 0;

                    return (
                      <div
                        key={index}
                        className={` ${
                          chat.role === "user"
                            ? "bg-blue-50 dark:bg-zinc-800 border w-[80%] self-end border-blue-200 dark:border-zinc-500/40 flex items-start gap-3 shadow-sm md:py-3 p-3 md:px-4 md:rounded-t-xl md:rounded-bl-xl"
                            : "w-full" // No styling for assistant messages
                        } transition-all duration-200`}
                      >
                        <div
                          className={
                            chat.role === "user"
                              ? "flex-1 min-w-0 max-w-full"
                              : "w-full max-w-full min-w-0"
                          }
                        >
                          {/* Processing loader - show until content appears */}
                          {chat.role === "assistant" &&
                            isStreaming &&
                            !hasContent && (
                              <div className="flex items-center gap-2 py-2">
                                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                  Processing...
                                </span>
                              </div>
                            )}

                          {/* Title - Show prominently if available */}
                          {chat.title && (
                            <div className="mb-3">
                              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                                {chat.title}
                              </h3>
                            </div>
                          )}

                          {/* Content - Show even if empty during streaming */}
                          {(chat.content ||
                            (chat.role === "assistant" && isStreaming)) && (
                            <div className="mb-3 w-full overflow-hidden">
                              {chat.content &&
                              chat.content.trim().length > 0 ? (
                                <>
                                  {chat.role === "assistant" ? (
                                    <div className="prose prose-sm dark:prose-invert max-w-none text-gray-800 dark:text-gray-100 w-full max-w-full min-w-0 overflow-x-auto">
                                      <div className="w-full max-w-full min-w-0 break-words overflow-wrap-anywhere word-break-break-word">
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
                                              const match =
                                                /language-(\w+)/.exec(
                                                  className || ""
                                                );
                                              const language = match
                                                ? match[1]
                                                : "";
                                              const code = String(
                                                children
                                              ).replace(/\n$/, "");

                                              if (inline) {
                                                return (
                                                  <code
                                                    className="bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono"
                                                    {...props}
                                                  >
                                                    {children}
                                                  </code>
                                                );
                                              }

                                              return (
                                                <div className="my-4 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700 max-w-full">
                                                  <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700">
                                                    <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                                      {language || "code"}
                                                    </span>
                                                  </div>
                                                  <div className="overflow-x-auto">
                                                    <SyntaxHighlighter
                                                      language={language}
                                                      style={vscDarkPlus}
                                                      customStyle={{
                                                        margin: 0,
                                                        padding: "1rem",
                                                        borderRadius: 0,
                                                        background: "#1e1e1e",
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
                                            h1: ({ node, ...props }) => (
                                              <h1
                                                className="text-2xl font-bold mt-4 mb-2 text-gray-900 dark:text-white break-words max-w-full"
                                                {...props}
                                              />
                                            ),
                                            h2: ({ node, ...props }) => (
                                              <h2
                                                className="text-xl font-bold mt-3 mb-2 text-gray-900 dark:text-white break-words max-w-full"
                                                {...props}
                                              />
                                            ),
                                            h3: ({ node, ...props }) => (
                                              <h3
                                                className="text-lg font-semibold mt-2 mb-1 text-gray-900 dark:text-white break-words max-w-full"
                                                {...props}
                                              />
                                            ),
                                            p: ({ node, ...props }) => (
                                              <p
                                                className="mb-2 text-gray-800 dark:text-gray-200 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                                {...props}
                                              />
                                            ),
                                            ul: ({ node, ...props }) => (
                                              <ul
                                                className="list-disc pl-6 mb-2 space-y-1 text-gray-800 dark:text-gray-200"
                                                {...props}
                                              />
                                            ),
                                            ol: ({ node, ...props }) => (
                                              <ol
                                                className="list-decimal pl-6 mb-2 space-y-1 text-gray-800 dark:text-gray-200"
                                                {...props}
                                              />
                                            ),
                                            li: ({ node, ...props }) => (
                                              <li
                                                className="text-gray-800 dark:text-gray-200"
                                                {...props}
                                              />
                                            ),
                                            strong: ({ node, ...props }) => (
                                              <strong
                                                className="font-semibold text-gray-900 dark:text-white"
                                                {...props}
                                              />
                                            ),
                                            em: ({ node, ...props }) => (
                                              <em
                                                className="italic text-gray-800 dark:text-gray-200"
                                                {...props}
                                              />
                                            ),
                                            blockquote: ({
                                              node,
                                              ...props
                                            }) => (
                                              <blockquote
                                                className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic my-2 text-gray-700 dark:text-gray-300"
                                                {...props}
                                              />
                                            ),
                                            pre: ({ node, ...props }) => (
                                              <pre
                                                className="overflow-x-auto max-w-full my-4"
                                                {...props}
                                              />
                                            ),
                                            table: ({ node, ...props }) => (
                                              <div className="overflow-x-auto my-4">
                                                <table
                                                  className="min-w-full border-collapse"
                                                  {...props}
                                                />
                                              </div>
                                            ),
                                          }}
                                        >
                                          {chat.content}
                                        </ReactMarkdown>
                                      </div>
                                      {isStreaming &&
                                        chat.role === "assistant" && (
                                          <span className="inline-block w-2 h-4 ml-1 bg-blue-500 animate-pulse" />
                                        )}
                                    </div>
                                  ) : (
                                    <p className="text-gray-800 dark:text-gray-100 text-sm leading-relaxed break-words whitespace-pre-wrap">
                                      {chat.content}
                                    </p>
                                  )}
                                </>
                              ) : isStreaming ? (
                                // Show placeholder cursor during streaming when content is empty
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-400 dark:text-gray-500 text-sm">
                                    Waiting for content...
                                  </span>
                                  <span className="inline-block w-2 h-4 bg-blue-500 animate-pulse" />
                                </div>
                              ) : null}
                            </div>
                          )}

                          {/* Explanation - Show separately if available and not in content */}
                          {chat.explanation &&
                            !chat.content?.includes(chat.explanation) && (
                              <div className="mb-3 mt-3 pt-3 border-t border-gray-200 dark:border-zinc-700 w-full max-w-full min-w-0 overflow-hidden">
                                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 w-full max-w-full min-w-0 overflow-x-auto">
                                  <div className="w-full max-w-full min-w-0 break-words overflow-wrap-anywhere word-break-break-word">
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
                                                className="bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono"
                                                {...props}
                                              >
                                                {children}
                                              </code>
                                            );
                                          }

                                          return (
                                            <div className="my-4 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                                              <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700">
                                                <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                                  {language || "code"}
                                                </span>
                                              </div>
                                              <SyntaxHighlighter
                                                language={language}
                                                style={vscDarkPlus}
                                                customStyle={{
                                                  margin: 0,
                                                  padding: "1rem",
                                                  borderRadius: 0,
                                                  background: "#1e1e1e",
                                                  fontSize: "0.85rem",
                                                }}
                                                wrapLongLines={true}
                                              >
                                                {code}
                                              </SyntaxHighlighter>
                                            </div>
                                          );
                                        },
                                        h1: ({ node, ...props }) => (
                                          <h1
                                            className="text-2xl font-bold mt-4 mb-2 text-gray-900 dark:text-white"
                                            {...props}
                                          />
                                        ),
                                        h2: ({ node, ...props }) => (
                                          <h2
                                            className="text-xl font-bold mt-3 mb-2 text-gray-900 dark:text-white"
                                            {...props}
                                          />
                                        ),
                                        h3: ({ node, ...props }) => (
                                          <h3
                                            className="text-lg font-semibold mt-2 mb-1 text-gray-900 dark:text-white"
                                            {...props}
                                          />
                                        ),
                                        p: ({ node, ...props }) => (
                                          <p
                                            className="mb-2 text-gray-700 dark:text-gray-300 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                            {...props}
                                          />
                                        ),
                                        ul: ({ node, ...props }) => (
                                          <ul
                                            className="list-disc pl-6 mb-2 space-y-1 text-gray-700 dark:text-gray-300"
                                            {...props}
                                          />
                                        ),
                                        ol: ({ node, ...props }) => (
                                          <ol
                                            className="list-decimal pl-6 mb-2 space-y-1 text-gray-700 dark:text-gray-300"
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
                                      {chat.explanation}
                                    </ReactMarkdown>
                                  </div>
                                </div>
                              </div>
                            )}

                          {/* File Updates with beautiful UI */}
                          {chat.updates && chat.updates.length > 0 && (
                            <div className="mt-4 bg-white dark:bg-zinc-800/50 rounded-lg p-4 border border-gray-200 dark:border-zinc-700 shadow-sm">
                              <div className="flex items-center gap-2 mb-3">
                                <Terminal className="w-4 h-4 text-green-500 dark:text-green-400" />
                                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                  Building Project
                                </h4>
                                {isStreaming && (
                                  <Loader2 className="w-3 h-3 text-blue-500 animate-spin ml-auto" />
                                )}
                              </div>
                              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                                {chat.updates.map((update, i) => {
                                  // Get status from streamingUpdates (source of truth) or fallback to update.status
                                  const streamingUpdate = streamingUpdates.find(
                                    (u) => u.file === update.file
                                  );
                                  const status =
                                    streamingUpdate?.status ||
                                    update.status ||
                                    "pending";
                                  const isInProgress = status === "in-progress";
                                  const isCompleted = status === "complete";
                                  // Also check if this is the currently generating file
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

                                  // If streaming is complete, all files should show as completed
                                  const showAsCompleted =
                                    !isStreaming || isCompleted;
                                  const showAsPending =
                                    isStreaming &&
                                    !isInProgress &&
                                    !isCurrentlyGenerating &&
                                    !isCompleted;

                                  return (
                                    <div
                                      key={i}
                                      className={`flex items-center gap-3 p-2.5 rounded-lg transition-all ${
                                        isInProgress || isCurrentlyGenerating
                                          ? "bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700/50"
                                          : showAsCompleted
                                          ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30"
                                          : "bg-gray-100 dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-700/50"
                                      }`}
                                    >
                                      {isInProgress || isCurrentlyGenerating ? (
                                        <Loader className="w-4 h-4 text-blue-500 dark:text-blue-400 animate-spin flex-shrink-0" />
                                      ) : showAsCompleted ? (
                                        <FaCircleCheck className="w-4 h-4 text-green-500 dark:text-green-400 flex-shrink-0" />
                                      ) : (
                                        <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize">
                                            {update.operation}
                                          </span>
                                          <FileCode className="w-3 h-3 text-gray-400" />
                                          <span className="text-gray-800 dark:text-gray-200 font-mono text-xs truncate flex-1">
                                            {update.file}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Streaming indicator - only show if content exists */}
                          {/* {isStreaming &&
                        chat.role === "assistant" &&
                        hasContent && (
                          <div className="mt-2 flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
                            <Zap className="w-3 h-3 animate-pulse fill-blue-500 text-blue-500" />
                          </div>
                        )} */}

                          {/* Model Badge and Usage Info - Show below message when not streaming */}
                          {chat.role === "assistant" &&
                            chat.model &&
                            !isStreaming && (
                              <div className="flex items-center gap-2 mt-3 text-xs text-gray-500 dark:text-gray-400">
                                {/* Model Badge */}
                                <div className="flex items-center gap-1.5 text-xs appearance-none px-4 py-3 shadow-lg rounded-full text-gray-900 dark:text-zinc-300 font-medium bg-gray-50 dark:bg-zinc-800">
                                  {(() => {
                                    const modelData = {
                                      "anthropic/claude-3.7-sonnet": {
                                        name: "Claude Sonnet 3.7",
                                        logo: "/assets/AiProvidersIcons/claude.png",
                                        provider: "Anthropic",
                                      },
                                      "anthropic/claude-sonnet-4.5": {
                                        name: "Claude Sonnet 4.5",
                                        logo: "/assets/AiProvidersIcons/claude.png",
                                        provider: "Anthropic",
                                      },
                                      "anthropic/claude-sonnet-4": {
                                        name: "Claude Sonnet 4",
                                        logo: "/assets/AiProvidersIcons/claude.png",
                                        provider: "Anthropic",
                                      },
                                      "openai/gpt-5": {
                                        name: "GPT-5",
                                        logo: "/assets/AiProvidersIcons/openaidark.png",
                                        provider: "OpenAI",
                                      },
                                      "google/gemini-2.5-pro": {
                                        name: "Gemini 2.5 Pro",
                                        logo: "/assets/AiProvidersIcons/gemini.png",
                                        provider: "Google",
                                      },
                                      "perplexity/sonar": {
                                        name: "Perplexity Sonar",
                                        logo: "/assets/AiProvidersIcons/perplexity.png",
                                        provider: "Perplexity",
                                      },
                                      "deepseek/deepseek-r1": {
                                        name: "DeepSeek R1",
                                        logo: "/assets/AiProvidersIcons/deepseek.png",
                                        provider: "DeepSeek",
                                      },
                                    };

                                    const data = modelData[chat.model] || {
                                      name:
                                        chat.model.split("/").pop() ||
                                        chat.model,
                                      logo: null,
                                      provider: "Unknown",
                                    };

                                    return (
                                      <>
                                        {data.logo && (
                                          <img
                                            src={data.logo}
                                            alt={data.provider}
                                            className="w-5 h-5 object-contain"
                                          />
                                        )}
                                        <span>{data.name}</span>
                                      </>
                                    );
                                  })()}
                                </div>

                                {/* Tokens Badge */}
                                {chat.usage &&
                                  (chat.usage.total_tokens ||
                                    chat.usage.totalTokens) && (
                                    <span className="appearance-none text-xs px-4 py-3 shadow-lg rounded-full text-gray-900 dark:text-zinc-300 font-medium bg-gray-50 dark:bg-zinc-800">
                                      Tokens:{" "}
                                      {chat.usage.total_tokens ||
                                        chat.usage.totalTokens}
                                    </span>
                                  )}
                              </div>
                            )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Loading indicator with bolt */}
                  {loading && !isStreaming && (
                    <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md">
                      <Zap className="w-4 h-4 animate-pulse fill-blue-500 text-blue-500" />
                    </div>
                  )}

                  {/* Sandpack Error */}
                  {sandpackError && (
                    <div className="w-full bg-amber-50 dark:bg-yellow-900/10 border border-amber-200 dark:border-yellow-700 rounded-lg p-4 mb-2 shadow-sm">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="bg-amber-100 dark:bg-yellow-900/30 p-1.5 rounded-full flex-shrink-0 mt-0.5">
                          <svg
                            className="w-4 h-4 text-amber-600 dark:text-yellow-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base font-semibold text-amber-800 dark:text-yellow-200 mb-1">
                            Compilation Error
                          </h4>
                          <p className="text-amber-600 dark:text-yellow-400 text-xs mb-3">
                            Your code has syntax errors that need to be resolved
                          </p>
                        </div>
                        <button
                          onClick={() => setSandpackError(null)}
                          className="flex-shrink-0 text-amber-500 hover:text-amber-700 dark:text-yellow-400 dark:hover:text-yellow-200 transition-colors p-1"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>

                      <div className="bg-white max-w-sm dark:bg-gray-800 rounded-md p-3 mb-3 max-h-32 overflow-y-auto border border-amber-200 dark:border-gray-600">
                        <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                          {sandpackError}
                        </pre>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            const fixPrompt = `Fix this compilation error: ${sandpackError}`;
                            setNewPrompt(fixPrompt);
                            // Automatically send the prompt
                            enhanceProject(fixPrompt, sessionId);
                            setSandpackError(null);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                          Fix with AI
                        </button>

                        <button
                          onClick={() =>
                            navigator.clipboard.writeText(sandpackError)
                          }
                          className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-gray-300 dark:border-gray-600 flex items-center gap-1.5"
                        >
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                          Copy
                        </button>

                        <button
                          onClick={() => setSandpackError(null)}
                          className="text-amber-600 dark:text-yellow-400 hover:text-amber-800 dark:hover:text-yellow-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}

                  <div ref={bottomRef} className="h-0" />
                </motion.div>

                {/* Input Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    delay: 0.7,
                    duration: 0.6,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col mb-4 md:mb-0 items-center w-full max-w-full sm:max-w-xl md:max-w-3xl bg-white/70 dark:bg-zinc-900/80 backdrop-blur-sm border border-gray-300 dark:border-zinc-800 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-2 relative z-20 transition-all overflow-visible"
                >
                  <textarea
                    type="text"
                    placeholder="How can Devplex help you today?"
                    value={newPrompt}
                    onChange={(e) => setNewPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (!loading) {
                          enhanceProject(newPrompt, sessionId);
                        }
                      }
                    }}
                    className={`w-full h-26 text-sm md:h-22 p-3 md:px-5 md:py-4 bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white resize-none focus:border-gray-300 dark:focus:border-gray-700 transition-all scrollbar-custom`}
                    autoFocus
                  />

                  {/* Action Buttons */}
                  <div className="flex justify-between p-1.5 md:p-3 items-center w-full rounded-b-2xl">
                    <div className="flex gap-2">
                      {/* Attach File Button with Tooltip */}
                      <div className="relative group">
                        <motion.label
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          htmlFor="file-upload-workspace"
                          className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
                        >
                          <Paperclip
                            size={18}
                            className="text-gray-600 -rotate-45 dark:text-zinc-300"
                          />
                          <input
                            id="file-upload-workspace"
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              // Handle file upload if needed
                              console.log("File selected:", e.target.files);
                            }}
                          />
                        </motion.label>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                          Attach files
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                        </div>
                      </div>

                      <ModelSelectorDropdown
                        agent="code"
                        onModelSelect={(modelId, modelData) => {
                          setSelectedModel(modelId);
                          console.log("Model selected:", modelId, modelData);
                        }}
                        onUpgradeRequest={() => setIsUpgradePopupOpen(true)}
                      />
                    </div>

                    <div className="flex gap-2 items-center">
                      {/* Generate Button with Tooltip */}
                      <div className="relative group">
                        <motion.button
                          onClick={() => {
                            enhanceProject(newPrompt, sessionId);
                          }}
                          disabled={loading || !newPrompt.trim()}
                          whileHover={
                            !loading && newPrompt.trim() ? { scale: 1.03 } : {}
                          }
                          whileTap={
                            !loading && newPrompt.trim() ? { scale: 0.97 } : {}
                          }
                          className={`px-5 py-3 text-sm cursor-pointer font-medium ${
                            newPrompt.trim()
                              ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] text-white"
                              : "bg-gray-50 text-gray-600 dark:bg-zinc-700 dark:text-zinc-400"
                          } rounded-full shadow-lg hover:shadow-blue-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2`}
                        >
                          {loading ? (
                            <>
                              <Loader2 size={18} className="animate-spin" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <ArrowUpFromDot className="rotate-90" size={18} />
                          )}
                        </motion.button>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                          {loading ? "Stop generation" : "Generate code"}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Right Panel - Code Editor */}
              <motion.div
                className="w-full relative h-[89vh]"
                initial={{ x: 100, opacity: 0, scale: 0.95 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
              >
                {loading && !isStreaming && (
                  <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
                    <div className="relative flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-2 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
                      <Zap className="w-12 h-12 animate-pulse fill-blue-500 text-blue-500 mb-2" />
                      <span className="text-sm tracking-wide">
                        Working On...
                      </span>
                    </div>
                  </div>
                )}

                {/* Show streaming code viewer during streaming, CodeEditor after completion */}
                {isStreaming ? (
                  <StreamingCodeViewer
                    streamingFiles={streamingFiles}
                    currentGeneratingFile={currentGeneratingFile}
                  />
                ) : (
                  <CodeEditor
                    sessionId={sessionId}
                    refetch={refetch}
                    onError={handleCodeEditorError}
                    currentGeneratingFile={currentGeneratingFile}
                    isStreaming={isStreaming}
                  />
                )}
              </motion.div>
            </ResizableSplitPane>
          </div>

          {/* Mobile Layout - Unchanged */}
          <div className="w-full md:hidden h-[90vh] flex flex-col justify-between ml-0">
            {/* Chat Section */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent p-4 md:pr-2"
            >
              {chatHistory.map((chat, index) => {
                const isStreaming = chat.streaming === true;
                const hasContent =
                  chat.content && chat.content.trim().length > 0;

                return (
                  <div
                    key={index}
                    className={` ${
                      chat.role === "user"
                        ? "bg-blue-50 dark:bg-zinc-800 border w-[80%] self-end border-blue-200 dark:border-zinc-500/40 flex items-start gap-3 shadow-sm md:py-3 p-3 md:px-4 md:rounded-t-xl md:rounded-bl-xl"
                        : "w-full" // No styling for assistant messages
                    } transition-all duration-200`}
                  >
                    <div
                      className={
                        chat.role === "user"
                          ? "flex-1 min-w-0 max-w-full"
                          : "w-full max-w-full min-w-0"
                      }
                    >
                      {/* Processing loader - show until content appears */}
                      {chat.role === "assistant" &&
                        isStreaming &&
                        !hasContent && (
                          <div className="flex items-center gap-2 py-2">
                            <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              Processing...
                            </span>
                          </div>
                        )}

                      {/* Title - Show prominently if available */}
                      {chat.title && (
                        <div className="mb-3">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                            {chat.title}
                          </h3>
                        </div>
                      )}

                      {/* Content - Show even if empty during streaming */}
                      {(chat.content ||
                        (chat.role === "assistant" && isStreaming)) && (
                        <div className="mb-3 w-full overflow-hidden">
                          {chat.content && chat.content.trim().length > 0 ? (
                            <>
                              {chat.role === "assistant" ? (
                                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-800 dark:text-gray-100 w-full max-w-full min-w-0 overflow-x-auto">
                                  <div className="w-full max-w-full min-w-0 break-words overflow-wrap-anywhere word-break-break-word">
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
                                                className="bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono"
                                                {...props}
                                              >
                                                {children}
                                              </code>
                                            );
                                          }

                                          return (
                                            <div className="my-4 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700 max-w-full">
                                              <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700">
                                                <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                                  {language || "code"}
                                                </span>
                                              </div>
                                              <div className="overflow-x-auto">
                                                <SyntaxHighlighter
                                                  language={language}
                                                  style={vscDarkPlus}
                                                  customStyle={{
                                                    margin: 0,
                                                    padding: "1rem",
                                                    borderRadius: 0,
                                                    background: "#1e1e1e",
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
                                        h1: ({ node, ...props }) => (
                                          <h1
                                            className="text-2xl font-bold mt-4 mb-2 text-gray-900 dark:text-white break-words max-w-full"
                                            {...props}
                                          />
                                        ),
                                        h2: ({ node, ...props }) => (
                                          <h2
                                            className="text-xl font-bold mt-3 mb-2 text-gray-900 dark:text-white break-words max-w-full"
                                            {...props}
                                          />
                                        ),
                                        h3: ({ node, ...props }) => (
                                          <h3
                                            className="text-lg font-semibold mt-2 mb-1 text-gray-900 dark:text-white break-words max-w-full"
                                            {...props}
                                          />
                                        ),
                                        p: ({ node, ...props }) => (
                                          <p
                                            className="mb-2 text-gray-800 dark:text-gray-200 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                            {...props}
                                          />
                                        ),
                                        ul: ({ node, ...props }) => (
                                          <ul
                                            className="list-disc pl-6 mb-2 space-y-1 text-gray-800 dark:text-gray-200"
                                            {...props}
                                          />
                                        ),
                                        ol: ({ node, ...props }) => (
                                          <ol
                                            className="list-decimal pl-6 mb-2 space-y-1 text-gray-800 dark:text-gray-200"
                                            {...props}
                                          />
                                        ),
                                        li: ({ node, ...props }) => (
                                          <li
                                            className="text-gray-800 dark:text-gray-200"
                                            {...props}
                                          />
                                        ),
                                        strong: ({ node, ...props }) => (
                                          <strong
                                            className="font-semibold text-gray-900 dark:text-white"
                                            {...props}
                                          />
                                        ),
                                        em: ({ node, ...props }) => (
                                          <em
                                            className="italic text-gray-800 dark:text-gray-200"
                                            {...props}
                                          />
                                        ),
                                        blockquote: ({ node, ...props }) => (
                                          <blockquote
                                            className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic my-2 text-gray-700 dark:text-gray-300"
                                            {...props}
                                          />
                                        ),
                                        pre: ({ node, ...props }) => (
                                          <pre
                                            className="overflow-x-auto max-w-full my-4"
                                            {...props}
                                          />
                                        ),
                                        table: ({ node, ...props }) => (
                                          <div className="overflow-x-auto my-4">
                                            <table
                                              className="min-w-full border-collapse"
                                              {...props}
                                            />
                                          </div>
                                        ),
                                      }}
                                    >
                                      {chat.content}
                                    </ReactMarkdown>
                                  </div>
                                  {isStreaming && chat.role === "assistant" && (
                                    <span className="inline-block w-2 h-4 ml-1 bg-blue-500 animate-pulse" />
                                  )}
                                </div>
                              ) : (
                                <p className="text-gray-800 dark:text-gray-100 text-sm leading-relaxed break-words whitespace-pre-wrap">
                                  {chat.content}
                                </p>
                              )}
                            </>
                          ) : isStreaming ? (
                            // Show placeholder cursor during streaming when content is empty
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400 dark:text-gray-500 text-sm">
                                Waiting for content...
                              </span>
                              <span className="inline-block w-2 h-4 bg-blue-500 animate-pulse" />
                            </div>
                          ) : null}
                        </div>
                      )}

                      {/* Explanation - Show separately if available and not in content */}
                      {chat.explanation &&
                        !chat.content?.includes(chat.explanation) && (
                          <div className="mb-3 mt-3 pt-3 border-t border-gray-200 dark:border-zinc-700 w-full max-w-full min-w-0 overflow-hidden">
                            <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 w-full max-w-full min-w-0 overflow-x-auto">
                              <div className="w-full max-w-full min-w-0 break-words overflow-wrap-anywhere word-break-break-word">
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
                                      const language = match ? match[1] : "";
                                      const code = String(children).replace(
                                        /\n$/,
                                        ""
                                      );

                                      if (inline) {
                                        return (
                                          <code
                                            className="bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono"
                                            {...props}
                                          >
                                            {children}
                                          </code>
                                        );
                                      }

                                      return (
                                        <div className="my-4 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                                          <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700">
                                            <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                              {language || "code"}
                                            </span>
                                          </div>
                                          <SyntaxHighlighter
                                            language={language}
                                            style={vscDarkPlus}
                                            customStyle={{
                                              margin: 0,
                                              padding: "1rem",
                                              borderRadius: 0,
                                              background: "#1e1e1e",
                                              fontSize: "0.85rem",
                                            }}
                                            wrapLongLines={true}
                                          >
                                            {code}
                                          </SyntaxHighlighter>
                                        </div>
                                      );
                                    },
                                    h1: ({ node, ...props }) => (
                                      <h1
                                        className="text-2xl font-bold mt-4 mb-2 text-gray-900 dark:text-white"
                                        {...props}
                                      />
                                    ),
                                    h2: ({ node, ...props }) => (
                                      <h2
                                        className="text-xl font-bold mt-3 mb-2 text-gray-900 dark:text-white"
                                        {...props}
                                      />
                                    ),
                                    h3: ({ node, ...props }) => (
                                      <h3
                                        className="text-lg font-semibold mt-2 mb-1 text-gray-900 dark:text-white"
                                        {...props}
                                      />
                                    ),
                                    p: ({ node, ...props }) => (
                                      <p
                                        className="mb-2 text-gray-700 dark:text-gray-300 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                        {...props}
                                      />
                                    ),
                                    ul: ({ node, ...props }) => (
                                      <ul
                                        className="list-disc pl-6 mb-2 space-y-1 text-gray-700 dark:text-gray-300"
                                        {...props}
                                      />
                                    ),
                                    ol: ({ node, ...props }) => (
                                      <ol
                                        className="list-decimal pl-6 mb-2 space-y-1 text-gray-700 dark:text-gray-300"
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
                                  {chat.explanation}
                                </ReactMarkdown>
                              </div>
                            </div>
                          </div>
                        )}

                      {/* File Updates with beautiful UI */}
                      {chat.updates && chat.updates.length > 0 && (
                        <div className="mt-4 bg-white dark:bg-zinc-800/50 rounded-lg p-4 border border-gray-200 dark:border-zinc-700 shadow-sm">
                          <div className="flex items-center gap-2 mb-3">
                            <Terminal className="w-4 h-4 text-green-500 dark:text-green-400" />
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                              Building Project
                            </h4>
                            {isStreaming && (
                              <Loader2 className="w-3 h-3 text-blue-500 animate-spin ml-auto" />
                            )}
                          </div>
                          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                            {chat.updates.map((update, i) => {
                              // Get status from streamingUpdates (source of truth) or fallback to update.status
                              const streamingUpdate = streamingUpdates.find(
                                (u) => u.file === update.file
                              );
                              const status =
                                streamingUpdate?.status ||
                                update.status ||
                                "pending";
                              const isInProgress = status === "in-progress";
                              const isCompleted = status === "complete";
                              // Also check if this is the currently generating file
                              const isCurrentlyGenerating =
                                currentGeneratingFile &&
                                (update.file === currentGeneratingFile ||
                                  update.file ===
                                    currentGeneratingFile.replace(/^\//, "") ||
                                  currentGeneratingFile === `/${update.file}`);

                              // If streaming is complete, all files should show as completed
                              const showAsCompleted =
                                !isStreaming || isCompleted;
                              const showAsPending =
                                isStreaming &&
                                !isInProgress &&
                                !isCurrentlyGenerating &&
                                !isCompleted;

                              return (
                                <div
                                  key={i}
                                  className={`flex items-center gap-3 p-2.5 rounded-lg transition-all ${
                                    isInProgress || isCurrentlyGenerating
                                      ? "bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700/50"
                                      : showAsCompleted
                                      ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30"
                                      : "bg-gray-100 dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-700/50"
                                  }`}
                                >
                                  {isInProgress || isCurrentlyGenerating ? (
                                    <Loader2 className="w-4 h-4 text-blue-500 dark:text-blue-400 animate-spin flex-shrink-0" />
                                  ) : showAsCompleted ? (
                                    <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400 flex-shrink-0" />
                                  ) : (
                                    <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize">
                                        {update.operation}
                                      </span>
                                      <FileCode className="w-3 h-3 text-gray-400" />
                                      <span className="text-gray-800 dark:text-gray-200 font-mono text-xs truncate flex-1">
                                        {update.file}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Model Badge and Usage Info - Show below message when not streaming */}
                      {chat.role === "assistant" &&
                        chat.model &&
                        !isStreaming && (
                          <div className="flex items-center gap-2 mt-3 text-xs text-gray-500 dark:text-gray-400">
                            {/* Model Badge */}
                            <div className="flex items-center gap-1.5 text-xs appearance-none px-4 py-3 shadow-lg rounded-full text-gray-900 dark:text-zinc-300 font-medium bg-gray-50 dark:bg-zinc-800">
                              {(() => {
                                const modelData = {
                                  "anthropic/claude-3.7-sonnet": {
                                    name: "Claude Sonnet 3.7",
                                    logo: "/assets/AiProvidersIcons/claude.png",
                                    provider: "Anthropic",
                                  },
                                  "anthropic/claude-sonnet-4.5": {
                                    name: "Claude Sonnet 4.5",
                                    logo: "/assets/AiProvidersIcons/claude.png",
                                    provider: "Anthropic",
                                  },
                                  "anthropic/claude-sonnet-4": {
                                    name: "Claude Sonnet 4",
                                    logo: "/assets/AiProvidersIcons/claude.png",
                                    provider: "Anthropic",
                                  },
                                  "openai/gpt-5": {
                                    name: "GPT-5",
                                    logo: "/assets/AiProvidersIcons/openaidark.png",
                                    provider: "OpenAI",
                                  },
                                  "google/gemini-2.5-pro": {
                                    name: "Gemini 2.5 Pro",
                                    logo: "/assets/AiProvidersIcons/gemini.png",
                                    provider: "Google",
                                  },
                                  "perplexity/sonar": {
                                    name: "Perplexity Sonar",
                                    logo: "/assets/AiProvidersIcons/perplexity.png",
                                    provider: "Perplexity",
                                  },
                                  "deepseek/deepseek-r1": {
                                    name: "DeepSeek R1",
                                    logo: "/assets/AiProvidersIcons/deepseek.png",
                                    provider: "DeepSeek",
                                  },
                                };

                                const data = modelData[chat.model] || {
                                  name:
                                    chat.model.split("/").pop() || chat.model,
                                  logo: null,
                                  provider: "Unknown",
                                };

                                return (
                                  <>
                                    {data.logo && (
                                      <img
                                        src={data.logo}
                                        alt={data.provider}
                                        className="w-5 h-5 object-contain"
                                      />
                                    )}
                                    <span>{data.name}</span>
                                  </>
                                );
                              })()}
                            </div>

                            {/* Tokens Badge */}
                            {chat.usage &&
                              (chat.usage.total_tokens ||
                                chat.usage.totalTokens) && (
                                <span className="appearance-none text-xs px-4 py-3 shadow-lg rounded-full text-gray-900 dark:text-zinc-300 font-medium bg-gray-50 dark:bg-zinc-800">
                                  Tokens:{" "}
                                  {chat.usage.total_tokens ||
                                    chat.usage.totalTokens}
                                </span>
                              )}
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}

              {/* Loading indicator with bolt */}
              {loading && !isStreaming && (
                <div className="w-full bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white py-3 px-4 flex items-center gap-3 rounded-md">
                  <Zap className="w-4 h-4 animate-pulse fill-blue-500 text-blue-500" />
                </div>
              )}

              {/* Sandpack Error */}
              {sandpackError && (
                <div className="w-full bg-amber-50 dark:bg-yellow-900/10 border border-amber-200 dark:border-yellow-700 rounded-lg p-4 mb-2 shadow-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="bg-amber-100 dark:bg-yellow-900/30 p-1.5 rounded-full flex-shrink-0 mt-0.5">
                      <svg
                        className="w-4 h-4 text-amber-600 dark:text-yellow-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-base font-semibold text-amber-800 dark:text-yellow-200 mb-1">
                        Compilation Error
                      </h4>
                      <p className="text-amber-600 dark:text-yellow-400 text-xs mb-3">
                        Your code has syntax errors that need to be resolved
                      </p>
                    </div>
                    <button
                      onClick={() => setSandpackError(null)}
                      className="flex-shrink-0 text-amber-500 hover:text-amber-700 dark:text-yellow-400 dark:hover:text-yellow-200 transition-colors p-1"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="bg-white max-w-sm dark:bg-gray-800 rounded-md p-3 mb-3 max-h-32 overflow-y-auto border border-amber-200 dark:border-gray-600">
                    <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                      {sandpackError}
                    </pre>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        const fixPrompt = `Fix this compilation error: ${sandpackError}`;
                        setNewPrompt(fixPrompt);
                        // Automatically send the prompt
                        enhanceProject(fixPrompt, sessionId);
                        setSandpackError(null);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      Fix with AI
                    </button>

                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(sandpackError)
                      }
                      className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-gray-300 dark:border-gray-600 flex items-center gap-1.5"
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                      Copy
                    </button>

                    <button
                      onClick={() => setSandpackError(null)}
                      className="text-amber-600 dark:text-yellow-400 hover:text-amber-800 dark:hover:text-yellow-200 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              <div ref={bottomRef} className="h-0" />
            </motion.div>

            {/* Input Section */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: 0.7,
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col mb-4 md:mb-0 items-center w-full max-w-full sm:max-w-xl md:max-w-3xl bg-white/70 dark:bg-zinc-900/80 backdrop-blur-sm border border-gray-300 dark:border-zinc-800 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-2 relative z-20 transition-all overflow-visible"
            >
              <textarea
                type="text"
                placeholder="How can Devplex help you today?"
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!loading) {
                      enhanceProject(newPrompt, sessionId);
                    }
                  }
                }}
                className={`w-full h-26 text-sm md:h-22 p-3 md:px-5 md:py-4 bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white resize-none focus:border-gray-300 dark:focus:border-gray-700 transition-all scrollbar-custom`}
                autoFocus
              />

              {/* Action Buttons */}
              <div className="flex justify-between p-1.5 md:p-3 items-center w-full rounded-b-2xl">
                <div className="flex gap-2">
                  {/* Attach File Button with Tooltip */}
                  <div className="relative group">
                    <motion.label
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      htmlFor="file-upload-workspace-mobile"
                      className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
                    >
                      <Paperclip
                        size={18}
                        className="text-gray-600 -rotate-45 dark:text-zinc-300"
                      />
                      <input
                        id="file-upload-workspace-mobile"
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          // Handle file upload if needed
                          console.log("File selected:", e.target.files);
                        }}
                      />
                    </motion.label>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                      Attach files
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                    </div>
                  </div>

                  <ModelSelectorDropdown
                    agent="code"
                    onModelSelect={(modelId, modelData) => {
                      setSelectedModel(modelId);
                      console.log("Model selected:", modelId, modelData);
                    }}
                    onUpgradeRequest={() => setIsUpgradePopupOpen(true)}
                  />
                </div>

                <div className="flex gap-2 items-center">
                  {/* Generate Button with Tooltip */}
                  <div className="relative group">
                    <motion.button
                      onClick={() => {
                        enhanceProject(newPrompt, sessionId);
                      }}
                      disabled={loading || !newPrompt.trim()}
                      whileHover={
                        !loading && newPrompt.trim() ? { scale: 1.03 } : {}
                      }
                      whileTap={
                        !loading && newPrompt.trim() ? { scale: 0.97 } : {}
                      }
                      className={`px-5 py-3 text-sm cursor-pointer font-medium ${
                        newPrompt.trim()
                          ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] text-white"
                          : "bg-gray-50 text-gray-600 dark:bg-zinc-700 dark:text-zinc-400"
                      } rounded-full shadow-lg hover:shadow-blue-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2`}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <ArrowUpFromDot className="rotate-90" size={18} />
                      )}
                    </motion.button>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                      {loading ? "Stop generation" : "Generate code"}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/*For mobile screens */}
          <div
            className={`fixed w-full bottom-0 left-0 block md:hidden transform transition-transform duration-500 ease-in-out ${
              isCodeEditorOpen === "true" ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div
              onClick={() =>
                setIsCodeEditorOpen((prev) =>
                  prev === "true" ? "false" : "true"
                )
              }
              className="fixed bottom-[97vh] z-20 left-0 w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-blue-500"
            >
              <h2 className="text-sm text-white flex items-center gap-1 py-1 px-2 rounded cursor-pointer transition">
                {isCodeEditorOpen === "true" ? (
                  <>
                    Close
                    <ChevronsDown size={20} />
                  </>
                ) : (
                  <>
                    Open
                    <ChevronsUp size={20} />
                  </>
                )}
              </h2>
            </div>

            {/* Code Editor */}
            <div className="relative w-full h-[97vh] z-40">
              {loading && !isStreaming && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-300/70 dark:bg-gray-800/70 text-gray-800 dark:text-white">
                  <div className="flex flex-col items-center bg-white dark:bg-black border border-gray-200 dark:border-white/20 px-4 py-10 rounded-lg shadow-lg w-full max-w-xs text-center">
                    <Zap className="w-12 h-12 animate-pulse fill-blue-500 text-blue-500 mb-2" />
                    <span className="text-sm tracking-wide">Working On...</span>
                  </div>
                </div>
              )}
              {/* Show streaming code viewer during streaming, CodeEditor after completion */}
              {isStreaming ? (
                <StreamingCodeViewer
                  streamingFiles={streamingFiles}
                  currentGeneratingFile={currentGeneratingFile}
                />
              ) : (
                <CodeEditor
                  sessionId={sessionId}
                  refetch={refetch}
                  currentGeneratingFile={currentGeneratingFile}
                  isStreaming={isStreaming}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WorkspacePage;
