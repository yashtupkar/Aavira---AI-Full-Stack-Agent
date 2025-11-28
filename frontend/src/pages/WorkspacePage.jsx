import React, { useEffect, useRef, useState, useMemo } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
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
  FolderIcon,
  FileCheckIcon,
  AlertTriangle,
  X,
  Database,
  MessageSquare,
  Code,
  GalleryThumbnails,
  RefreshCw,
  Share2,
  ChevronDown,
} from "lucide-react";
import { Check } from "lucide-react";
import { Users } from "lucide-react";
import axios from "axios";
import UpgradePopup from "../components/modals/UpgradePopup";
import { FaCircleCheck, FaCrown, FaFileLines, FaGithub } from "react-icons/fa6";
import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
import ExportProjectModal from "../components/modals/ExportProjectModal";
import GitHubExportModal from "../components/modals/GitHubExportModal";
import DeployProjectModal from "../components/modals/DeployProjectModal";
import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
import { userData } from "../context/UserDetailContext";
import { Helmet } from "react-helmet";
import CustomAvatar from "../components/globalComponents/CustomAvatar";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
import ResizableSplitPane from "../components/globalComponents/ResizableSplitPane";
import SupabaseCredentialsModal from "../components/modals/SupabaseCredentialsModal";
import Logo from "../components/globalComponents/Logo";
import SupabasePanel from "../components/panels/SupabasePanel";
import GitHubPanel from "../components/panels/GitHubPanel";
import CollaboratorsPanel from "../components/panels/CollaboratorsPanel";
import {
  WorkspaceNavProvider,
  useWorkspaceNav,
} from "../context/WorkspaceNavContext";
import { RiSupabaseLine } from "react-icons/ri";
import { BsLayoutSidebar } from "react-icons/bs";
import { BsLayoutSidebarInset } from "react-icons/bs";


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
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: "1rem",
                  background: "#1e1e1e",
                  fontSize: "0.875rem",
                  lineHeight: "1.5",
                  willChange: isCurrentlyGenerating ? "contents" : "auto",
                }}
                wrapLongLines={true}
                showLineNumbers={true}
                lineNumberStyle={{
                  minWidth: "3em",
                  paddingRight: "1em",
                  color: "#858585",
                  userSelect: "none",
                }}
                PreTag="div"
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

const WorkspacePageContent = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const { user, token } = useSelector((state) => state.auth);
  const workspaceNav = useWorkspaceNav();
  const [newPrompt, setNewPrompt] = useState("");
  const [refetch, setRefetch] = useState(false);
  const [projectData, setProjectData] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const [inviteStatus, setInviteStatus] = useState(null);
  const [inviteShareUrl, setInviteShareUrl] = useState(null);
  const [isChatSectionHide, setIsChatSectionHide] = useState(false);
  const [projectAccess, setProjectAccess] = useState("Public");
  const [updatingVisibility, setUpdatingVisibility] = useState(false);
  const shareMenuRef = useRef(null);
  const inviteLink = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/workspace/${sessionId}?invite=1`;
  }, [sessionId]);
  const [isGithubConnectPromptOpen, setIsGithubConnectPromptOpen] = useState(false);
  const [isGithubConnected, setIsGithubConnected] = useState(null);
  const githubPromptRef = useRef(null);

  // Set up refresh handler in context
  useEffect(() => {
    if (workspaceNav) {
      workspaceNav.setOnRefresh(() => {
        setRefetch((prev) => !prev);
      });
    }
  }, [workspaceNav]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [userPromt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [userAvatar, setUserAvatar] = useState(user?.avatar);
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Sync project access from loaded project visibility
  useEffect(() => {
    if (projectData?.visibility) {
      setProjectAccess(projectData.visibility === "public" ? "Public" : "Private");
    }
  }, [projectData?.visibility]);

  const handleInviteCollaborator = async () => {
    if (!inviteEmail) return;
    setInviteStatus({ type: "loading", message: "Sending invite..." });
    try {
      const res = await axios.post(
        `${apiURL}/api/projects/${sessionId}/collaborators/invite`,
        { email: inviteEmail, role: inviteRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const shareUrl = res.data?.shareUrl;
      setInviteShareUrl(shareUrl || null);
      setInviteStatus({ type: "success", message: "Invitation sent" });
      setInviteEmail("");
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to send invite";
      setInviteStatus({ type: "error", message: msg });
    }
  };

  const updateProjectVisibility = async (nextAccess) => {
    const visibility = nextAccess === "Public" ? "public" : "private";
    setUpdatingVisibility(true);
    try {
      await axios.patch(
        `${apiURL}/api/projects/${sessionId}/visibility`,
        { visibility },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProjectAccess(nextAccess);
      setUpdatingVisibility(false);
    } catch (error) {
      console.error("Failed to update visibility", error);
      setUpdatingVisibility(false);
    }
  };
  const [isCodeEditorOpen, setIsCodeEditorOpen] = useState("false");
  const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
  const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
  const [isGitHubExportPopupOpen, setIsGitHubExportPopupOpen] = useState(false);
  const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
  const [sandpackError, setSandpackError] = useState(null);
  const [selectedModel, setSelectedModel] = useState(
    "anthropic/claude-sonnet-4.5"
  );

  const handleChatSectionToogle = () => {
    setIsChatSectionHide(!isChatSectionHide);
  }

  // Close Share popup on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(e.target)) {
        setIsShareOpen(false);
      }
      if (githubPromptRef.current && !githubPromptRef.current.contains(e.target)) {
        setIsGithubConnectPromptOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Check GitHub connection once when token is available
  useEffect(() => {
    const checkGithubStatus = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${apiURL}/auth/github/status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsGithubConnected(Boolean(res.data?.isConnected));
      } catch (err) {
        setIsGithubConnected(false);
      }
    };
    checkGithubStatus();
  }, [token]);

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
  const autoGenerationAttemptedRef = useRef(false);
  const [expandedMessages, setExpandedMessages] = useState(new Set());
  const [expandedTitleExplanations, setExpandedTitleExplanations] =
    useState(true);
  const [templateType, setTemplateType] = useState("frontend");
  const [supabaseConfig, setSupabaseConfig] = useState({
    url: "",
    anonKey: "",
    configured: false,
  });
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);
  const [showLowCreditsBar, setShowLowCreditsBar] = useState(true);

  // Helper function to parse content into intro, title, and explanation
  const parseContent = (content) => {
    if (!content) return { intro: "", title: "", explanation: "" };

    // Check if content has title section (## Title)
    const titleRegex = /##\s+(.+?)(?=\n\n|$)/;
    const titleMatch = content.match(titleRegex);

    if (titleMatch) {
      const titleIndex = titleMatch.index;
      const titleText = titleMatch[1].trim();

      // Extract intro (everything before title)
      const introText = content.substring(0, titleIndex).trim();

      // Extract explanation (everything after title section)
      const afterTitle = content
        .substring(titleIndex + titleMatch[0].length)
        .trim();
      const explanationText = afterTitle;

      return {
        intro: introText,
        title: titleText,
        explanation: explanationText,
      };
    }

    // If no title found, check if we have title from message object
    // Otherwise, treat all content as intro
    return {
      intro: content.trim(),
      title: "",
      explanation: "",
    };
  };

  const handleCodeEditorError = (errorText) => {
    setSandpackError(errorText);
    console.log("Error received from CodeEditor:", errorText);
  };

  const { userDetails } = userData();
  const navigate = useNavigate();

  // Calculate if tokens are low (less than 10% or less than 50,000 tokens)
  // Use the same logic as Dropdown.jsx - check both userDetails and user
  const subscriptionDetails = useMemo(() => {
    return userDetails?.subscription || user?.subscription || null;
  }, [userDetails?.subscription, user?.subscription]);

  // Calculate token usage - use the same logic as Dropdown.jsx
  const tokensUsed = subscriptionDetails?.tokensUsed || 0;
  const tokensAllocated = subscriptionDetails?.tokensAllocated || 500000;
  // Prefer remainingTokens field if available, otherwise calculate
  const remainingTokens =
    subscriptionDetails?.remainingTokens ?? tokensAllocated - tokensUsed;
  const usagePercentage =
    tokensAllocated > 0 ? (tokensUsed / tokensAllocated) * 100 : 0;
  const isTokensLow = remainingTokens < 50000 || usagePercentage > 90;

  // Format tokens for display - use the same logic as Dropdown.jsx
  const formatTokens = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num?.toString() || "0";
  };

  // Reset status bar visibility when tokens are no longer low
  useEffect(() => {
    if (!isTokensLow) {
      setShowLowCreditsBar(true);
    }
  }, [isTokensLow]);

  // Projects dropdown state and helpers for navbar title
  const [isProjectsDropdownOpen, setIsProjectsDropdownOpen] = useState(false);
  const projectsMenuRef = useRef(null);
  const projects = useMemo(() => {
    if (!userDetails?.projects) return [];
    return [...userDetails.projects].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [userDetails?.projects]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (projectsMenuRef.current && !projectsMenuRef.current.contains(e.target)) {
        setIsProjectsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      setProjectData(response.data.project);

      // Also fetch project config (templateType and supabaseConfig)
      try {
        const projectResponse = await axios.get(
          `${apiURL}/api/projects/${sessionId}`
        );
        if (projectResponse.data) {
          const fetchedTemplateType =
            projectResponse.data.templateType || "frontend";
          const fetchedSupabaseConfig = projectResponse.data.supabaseConfig || {
            url: "",
            anonKey: "",
            configured: false,
          };
          setTemplateType(fetchedTemplateType);
          setSupabaseConfig(fetchedSupabaseConfig);
        }
      } catch (projectErr) {
        console.error("Error fetching project config:", projectErr);
      }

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
      console.log("chathistory:", data.messages);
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

    // Additional guard: Check if generation has already completed to prevent duplicate calls
    // This is especially important after refetch operations
    try {
      const chatResponse = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const chatMetadata = chatResponse.data?.metadata;
      const isCompleted = chatMetadata?.aiSuccess === true;
      const isCurrentlyStreaming = chatMetadata?.streaming === true;

      // If generation is already completed and we're not in enhance mode (same prompt check),
      // prevent duplicate generation
      // Only check this if we're not actively enhancing (different prompt would be enhancement)
      if (isCompleted && !isCurrentlyStreaming) {
        // Check if this is the same prompt as the first user message (auto-generation scenario)
        const firstUserMessage = chatResponse.data?.messages?.find(
          (msg) => msg.role === "user"
        );
        if (firstUserMessage && firstUserMessage.content === prompt) {
          console.log(
            "Generation already completed for this prompt, skipping duplicate request"
          );
          return;
        }
      }
    } catch (error) {
      // If we can't check, continue anyway (don't block on error)
      console.warn("Could not verify completion status:", error);
    }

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
          templateType: templateType || "frontend",
          supabaseConfig: templateType === "fullstack" ? supabaseConfig : null,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          let limitMessage =
            "Too many requests. Please wait before trying again.";

          try {
            const data = await response.json();
            if (data?.message) {
              limitMessage = data.message;
            }
          } catch (parseError) {
            console.warn("Failed to parse 429 response:", parseError);
          }

          setError(limitMessage);
          setChatHistory((prev) => {
            if (!prev.length) {
              return [
                {
                  role: "assistant",
                  content: limitMessage,
                  streaming: false,
                  updates: [],
                  isError: true,
                },
              ];
            }

            const lastIndex = prev.length - 1;
            const lastMessage = prev[lastIndex];

            if (lastMessage?.role === "assistant" && lastMessage?.streaming) {
              const updated = [...prev];
              updated[lastIndex] = {
                ...lastMessage,
                content: limitMessage,
                streaming: false,
                isError: true,
              };
              return updated;
            }

            return [
              ...prev,
              {
                role: "assistant",
                content: limitMessage,
                streaming: false,
                updates: [],
                isError: true,
              },
            ];
          });

          return;
        }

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

  const startClonerStreaming = async (url, model) => {
    if (streamingRef.current || !url || !sessionId) return;

    try {
      const chatResponse = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const chatMetadata = chatResponse.data?.metadata;
      const isCompleted = chatMetadata?.aiSuccess === true;
      const isCurrentlyStreaming = chatMetadata?.streaming === true;

      if (isCompleted && !isCurrentlyStreaming) {
        console.log(
          "Cloning already completed for this session, skipping duplicate request"
        );
        return;
      }
    } catch (error) {
      console.warn("Could not verify cloner completion status:", error);
    }

    streamingRef.current = true;
    setIsStreaming(true);
    setLoading(true);

    setChatHistory((prev) => {
      const lastMessage = prev[prev.length - 1];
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

    setStreamingMetadata({
      intro: "",
      title: "",
      explanation: "",
      setup: "",
    });
    setStreamingUpdates([]);
    setStreamingFiles({});

    try {
      const response = await fetch(
        `${apiURL}/api/web/scrape-and-clone/stream`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            sessionId,
            url,
            userId: user._id,
            model: model || selectedModel || "anthropic/claude-3.7-sonnet",
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          let limitMessage =
            "Too many requests. Please wait before trying again.";

          try {
            const data = await response.json();
            if (data?.message) {
              limitMessage = data.message;
            }
          } catch (parseError) {
            console.warn("Failed to parse 429 response:", parseError);
          }

          setError(limitMessage);
          setChatHistory((prev) => {
            if (!prev.length) {
              return [
                {
                  role: "assistant",
                  content: limitMessage,
                  streaming: false,
                  updates: [],
                  isError: true,
                },
              ];
            }

            const lastIndex = prev.length - 1;
            const lastMessage = prev[lastIndex];

            if (lastMessage?.role === "assistant" && lastMessage?.streaming) {
              const updated = [...prev];
              updated[lastIndex] = {
                ...lastMessage,
                content: limitMessage,
                streaming: false,
                isError: true,
              };
              return updated;
            }

            return [
              ...prev,
              {
                role: "assistant",
                content: limitMessage,
                streaming: false,
                updates: [],
                isError: true,
              },
            ];
          });

          return;
        }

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
      console.error("Cloner streaming error:", err);
      setError(err.message || "Failed to start web cloning");
    } finally {
      setIsStreaming(false);
      setLoading(false);
      streamingRef.current = false;
      if (refetchTimeoutRef.current) {
        clearTimeout(refetchTimeoutRef.current);
      }
      setTimeout(() => {
        fetchProject();
        fetchChatHistory();
      }, 1000);
    }
  };

  // Start streaming generation if autoGenerate flag is set (keep for backward compatibility)
  const startStreamingGeneration = async ({
    prompt,
    model,
    mode = "builder",
    url,
  }) => {
    if (mode === "web-cloner") {
      return startClonerStreaming(url || prompt, model);
    }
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
          // Update metadata streaming buffer and chat history atomically
          setStreamingMetadata((prev) => {
            const newTitle = prev.title + data.chunk;

            // Update chat history with streaming title - ensure single streaming message
            setChatHistory((chatPrev) => {
              // Find the last assistant message (should be streaming)
              const lastAssistantIndex = chatPrev.length - 1;
              const lastMessage = chatPrev[lastAssistantIndex];

              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                // Build content with intro (if exists) + title
                const introText = prev.intro || "";
                const titleSection = newTitle ? `\n\n## ${newTitle}` : "";
                const fullContent = introText
                  ? introText + titleSection
                  : titleSection.trim();

                // Update existing streaming message
                return chatPrev.map((msg, idx) =>
                  idx === lastAssistantIndex
                    ? { ...msg, content: fullContent }
                    : msg
                );
              } else {
                // Create new streaming assistant message if one doesn't exist
                const introText = prev.intro || "";
                const titleSection = newTitle ? `\n\n## ${newTitle}` : "";
                const fullContent = introText
                  ? introText + titleSection
                  : titleSection.trim();
                return [
                  ...chatPrev,
                  {
                    role: "assistant",
                    content: fullContent,
                    streaming: true,
                    updates: [],
                  },
                ];
              }
            });

            // Update projectData.projectTitle in real-time so UI header updates
            if (projectData) {
              setProjectData((projPrev) => ({
                ...projPrev,
                projectTitle: newTitle,
              }));
            }

            return {
              ...prev,
              title: newTitle,
            };
          });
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
                // Get current content and preserve existing title section if it exists
                const currentContent = lastMessage.content || "";

                // Check if content already has a formatted title section (## Title)
                // Match: ## Title (followed by newline or end of string)
                const titleSectionRegex = /##\s+([^\n]+)(?=\n|$)/;
                const existingTitleMatch =
                  currentContent.match(titleSectionRegex);

                // Use existing title from content if available, otherwise use metadata
                const titleText = existingTitleMatch
                  ? existingTitleMatch[1].trim()
                  : prev.title || "";

                // Extract intro from current content (everything before title section)
                let introText = "";
                if (existingTitleMatch && existingTitleMatch.index > 0) {
                  // Extract intro from before the title section
                  introText = currentContent
                    .substring(0, existingTitleMatch.index)
                    .trim();
                } else if (!existingTitleMatch) {
                  // No title section found, check if content is just intro
                  const titlePos = currentContent.indexOf("## ");
                  if (titlePos === -1) {
                    introText = currentContent.trim();
                  } else {
                    introText = currentContent.substring(0, titlePos).trim();
                  }
                }

                // Fallback to metadata if we couldn't extract from content
                if (!introText && prev.intro) {
                  introText = prev.intro;
                }

                // Clean explanation text - remove title if it appears at the start
                let cleanExplanation = newExplanation || "";
                if (titleText && cleanExplanation) {
                  // Remove title if it appears at the start of explanation (case-insensitive)
                  const escapedTitle = titleText.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                  );
                  const titleAtStart = new RegExp(
                    `^\\s*${escapedTitle}\\s*[\\n\\r]*`,
                    "i"
                  );
                  cleanExplanation = cleanExplanation
                    .replace(titleAtStart, "")
                    .trim();
                }

                // Build full content: intro + title + explanation
                let fullContent = "";
                if (introText) {
                  fullContent = introText;
                }
                if (titleText) {
                  fullContent += fullContent
                    ? `\n\n## ${titleText}`
                    : `## ${titleText}`;
                }
                if (cleanExplanation) {
                  fullContent += fullContent
                    ? `\n\n${cleanExplanation}`
                    : cleanExplanation;
                }

                return chatPrev.map((msg, idx) =>
                  idx === lastAssistantIndex
                    ? { ...msg, content: fullContent }
                    : msg
                );
              } else {
                // Create new streaming assistant message if one doesn't exist
                const introText = prev.intro || "";
                const titleText = prev.title || "";
                const explanationText = newExplanation || "";

                let fullContent = "";
                if (introText) {
                  fullContent = introText;
                }
                if (titleText) {
                  fullContent += fullContent
                    ? `\n\n## ${titleText}`
                    : `## ${titleText}`;
                }
                if (explanationText) {
                  fullContent += fullContent
                    ? `\n\n${explanationText}`
                    : explanationText;
                }

                return [
                  ...chatPrev,
                  {
                    role: "assistant",
                    content: fullContent,
                    streaming: true,
                    updates: [],
                  },
                ];
              }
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
          setStreamingMetadata((prev) => {
            const introText = data.content;
            const titleText = prev.title || "";
            const explanationText = prev.explanation || "";

            // Build full content: intro + title + explanation
            let fullContent = introText;
            if (titleText) {
              fullContent += `\n\n## ${titleText}`;
            }
            if (explanationText) {
              fullContent += `\n\n${explanationText}`;
            }

            // Update existing streaming message or create new one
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
              // Only create new if no streaming message exists
              if (
                !lastMessage ||
                lastMessage.role !== "assistant" ||
                !lastMessage.streaming
              ) {
                return [
                  ...chatPrev,
                  {
                    role: "assistant",
                    content: fullContent,
                    streaming: true,
                    updates: [],
                  },
                ];
              }
              return chatPrev;
            });

            return {
              ...prev,
              intro: data.content,
            };
          });
        }
        break;

      case "title":
        if (data.content) {
          setStreamingMetadata((prev) => {
            const introText = prev.intro || "";
            const titleText = data.content;
            const explanationText = prev.explanation || "";

            // Build full content: intro + title + explanation
            let fullContent = "";
            if (introText) {
              fullContent = introText;
            }
            if (titleText) {
              fullContent += fullContent
                ? `\n\n## ${titleText}`
                : `## ${titleText}`;
            }
            if (explanationText) {
              fullContent += fullContent
                ? `\n\n${explanationText}`
                : explanationText;
            }

            // Update existing streaming message with title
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

            // Update project title immediately if available
            if (projectData) {
              setProjectData((projPrev) => ({
                ...projPrev,
                projectTitle: data.content,
              }));
            }

            return {
              ...prev,
              title: data.content,
            };
          });
        }
        break;

      case "explanation":
        if (data.content) {
          // Update metadata and chat history atomically
          setStreamingMetadata((prev) => {
            const introText = prev.intro || "";
            const titleText = prev.title || "";
            const explanationText = data.content;

            // Build full content: intro + title + explanation
            let fullContent = "";
            if (introText) {
              fullContent = introText;
            }
            if (titleText) {
              fullContent += fullContent
                ? `\n\n## ${titleText}`
                : `## ${titleText}`;
            }
            if (explanationText) {
              fullContent += fullContent
                ? `\n\n${explanationText}`
                : explanationText;
            }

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

  // Reset auto-generation attempt tracking when sessionId changes
  useEffect(() => {
    autoGenerationAttemptedRef.current = false;
  }, [sessionId]);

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

    // Prevent re-triggering if we've already attempted auto-generation for this session
    if (autoGenerationAttemptedRef.current) {
      return;
    }

    // Prevent re-triggering if currently streaming
    if (streamingRef.current || isStreaming) {
      return;
    }

    const checkAndStartGeneration = async () => {
      let shouldAutoGenerate = false;
      let promptToUse = null;
      let modelToUse = null;
      let chatMetadata = null;
      let generationMode = location.state?.generationMode || "builder";
      let urlToUse = null;

      if (location.state?.autoGenerate) {
        if (location.state.model) {
          setSelectedModel(location.state.model);
        }

        modelToUse =
          location.state.model ||
          selectedModel ||
          "anthropic/claude-3.7-sonnet";
        promptToUse = location.state.prompt || null;
        if (generationMode === "web-cloner") {
          urlToUse = location.state.url || null;
        }

        try {
          const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
          chatMetadata = response.data?.metadata;
        } catch (error) {
          console.error("Error checking chat status:", error);
        }

        const hasFiles = projectData?.files && projectData.files.length > 0;
        const hasProjectTitle =
          projectData?.projectTitle &&
          projectData.projectTitle.trim().length > 0;
        const isCompleted = chatMetadata?.aiSuccess === true;
        const isCurrentlyStreaming = chatMetadata?.streaming === true;

        if (
          (!hasFiles || !hasProjectTitle) &&
          !isCompleted &&
          !isCurrentlyStreaming
        ) {
          shouldAutoGenerate = true;
        }

        window.history.replaceState(null, "", window.location.pathname);
      } else {
        try {
          const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
          const chatData = response.data;
          chatMetadata = chatData?.metadata;

          if (chatMetadata?.mode === "web-cloner") {
            generationMode = "web-cloner";
            urlToUse = chatMetadata?.url || null;
          } else {
            generationMode = "builder";
          }

          if (chatData?.messages && chatData.messages.length > 0) {
            const firstUserMessage = chatData.messages.find(
              (msg) => msg.role === "user"
            );
            const hasFiles = projectData?.files && projectData.files.length > 0;
            const hasProjectTitle =
              projectData?.projectTitle &&
              projectData.projectTitle.trim().length > 0;
            const isCompleted = chatMetadata?.aiSuccess === true;
            const isCurrentlyStreaming = chatMetadata?.streaming === true;

            if (
              firstUserMessage &&
              (!hasFiles || !hasProjectTitle) &&
              !isCompleted &&
              !isCurrentlyStreaming
            ) {
              shouldAutoGenerate = true;
              promptToUse = firstUserMessage.content;
              if (generationMode === "web-cloner" && !urlToUse) {
                urlToUse = chatMetadata?.url || firstUserMessage.content;
              }
              modelToUse =
                chatMetadata?.model ||
                selectedModel ||
                "anthropic/claude-3.7-sonnet";
            } else if (chatMetadata?.model) {
              setSelectedModel(chatMetadata.model);
              modelToUse = chatMetadata.model;
            }
          } else if (chatMetadata?.model) {
            setSelectedModel(chatMetadata.model);
            modelToUse = chatMetadata.model;
          }
        } catch (error) {
          console.error("Error checking chat status:", error);
        }
      }

      if (!modelToUse) {
        modelToUse = selectedModel || "anthropic/claude-3.7-sonnet";
      }

      const hasRequiredInput =
        (generationMode === "web-cloner" && urlToUse) ||
        (generationMode !== "web-cloner" && promptToUse);

      if (
        shouldAutoGenerate &&
        hasRequiredInput &&
        !streamingRef.current &&
        !autoGenerationAttemptedRef.current &&
        sessionId &&
        user?._id
      ) {
        autoGenerationAttemptedRef.current = true;
        setTimeout(() => {
          startStreamingGeneration({
            prompt: promptToUse,
            model: modelToUse,
            mode: generationMode,
            url: urlToUse,
          });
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
      {showSupabaseModal && (
        <SupabaseCredentialsModal
          isOpen={showSupabaseModal}
          onClose={() => setShowSupabaseModal(false)}
          onSave={async (config) => {
            const updatedConfig = {
              url: config.url || "",
              anonKey: config.anonKey || "",
              configured: config.configured || false,
            };
            setSupabaseConfig(updatedConfig);
            // Update project with Supabase config
            try {
              await axios.put(`${apiURL}/api/projects/${sessionId}`, {
                files: [], // Empty array to not update files
                supabaseConfig: updatedConfig,
              });
              setShowSupabaseModal(false);
              // Refresh CodeEditor to pick up new environment variables
              setRefetch(true);
            } catch (error) {
              console.error("Error saving Supabase config:", error);
            }
          }}
          initialUrl={supabaseConfig.url}
          initialKey={supabaseConfig.anonKey}
        />
      )}
      <div className="w-full overflow-y-hidden bg-white dark:bg-black h-screen flex flex-col gap-2 overflow-hidden">
        {/* Workspace navigation bar */}

        {/* Workspace content */}
        <div className=" overflow-visible">
          {/* Desktop Layout with Resizable Split Pane */}
          <div className="hidden md:block h-[92vh]  overflow-visible">
            <ResizableSplitPane
              defaultLeftWidth={35}
              minLeftWidth={isChatSectionHide ? 0 : 30}
              minRightWidth={isChatSectionHide ? 100 : 25}
              storageKey="workspace-split-pane-width"
            >
              {/* Left Panel - Message Area */}

              {isChatSectionHide ? null : (
                <div className="h-full  flex flex-col  overflow-visible mr-2">
                  <div className="w-full flex items-center justify-between p-1  h-fit ">
                    <div className="px-2 flex items-center gap-2 py-2 rounded">
                      <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
                        <Logo width={8} height={8} className="rounded-sm" />
                        <span className="truncate max-w-[150px] md:max-w-[200px]">
                          {projectData?.projectTitle}
                        </span>
                      </h1>
                      <div className="relative" ref={projectsMenuRef}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsProjectsDropdownOpen((v) => !v);
                          }}
                          className="p-1.5 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-800"
                          aria-label="Open projects"
                        >
                          <ChevronDown size={16} />
                        </button>
                        {isProjectsDropdownOpen && (
                          <div className="absolute left-0 mt-2 w-72 max-h-64 scrollbar-custom overflow-y-auto z-30 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg">
                            <div className="p-2">
                              <h4 className="px-2 py-1 text-xs text-zinc-500 dark:text-zinc-400">
                                All Projects
                              </h4>
                              <div className="space-y-1">
                                {projects.length ? (
                                  projects.map((project) => (
                                    <button
                                      key={project._id}
                                      onClick={() => {
                                        navigate(
                                          `/workspace/${project.sessionId}`
                                        );
                                        setIsProjectsDropdownOpen(false);
                                      }}
                                      className="w-full flex items-center gap-2 text-left px-2 py-2 rounded-md text-sm text-gray-800 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                                    >
                                      <FileCode size={16} />
                                      <span className="truncate max-w-[220px]">
                                        {project.projectTitle ||
                                          "Untitled Project"}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-2 py-2 text-xs text-zinc-500 dark:text-zinc-400">
                                    No projects found
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <button
                        onClick={handleChatSectionToogle}
                        className="p-2 rounded-sm cursor-pointer bg-zinc-800"
                      >
                        {isChatSectionHide ? (
                          <BsLayoutSidebarInset size={14} />
                        ) : (
                          <BsLayoutSidebar size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                  {/* Chat Section */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="flex flex-col gap-2 md:gap-4 h-[80vh] md:h-[75vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-400 dark:scrollbar-thumb-zinc-600 scrollbar-track-transparent p-4 md:pr-2"
                  >
                    {error && (
                      <div className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm dark:border-orange-900/40 dark:bg-orange-900/30 dark:text-orange-200">
                        <div className="flex items-start gap-3">
                          <AlertTriangle
                            size={18}
                            className="mt-0.5 shrink-0"
                          />
                          <p className="flex-1 leading-relaxed">{error}</p>
                          <button
                            type="button"
                            onClick={() => setError(null)}
                            className="rounded-full p-1 text-orange-700/80 transition-colors hover:text-orange-900 dark:text-orange-300 dark:hover:text-orange-100"
                            aria-label="Dismiss warning"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    )}

                    {chatHistory.map((chat, index) => {
                      const isStreaming = chat.streaming === true;
                      const hasContent =
                        chat.content && chat.content.trim().length > 0;

                      return (
                        <div
                          key={index}
                          className={` ${
                            chat.role === "user"
                              ? "bg-zinc-50 dark:bg-zinc-900 w-fit max-w-[80%] self-end flex items-start gap-3 border border-zinc-200 dark:border-zinc-800 rounded-2xl py-2.5 px-4 shadow-sm"
                              : "w-full"
                          } transition-all duration-200`}
                        >
                          <div
                            className={
                              chat.role === "user"
                                ? "flex-1 min-w-0 max-w-full min-h-6 max-h-fit"
                                : "w-full max-w-full min-w-0"
                            }
                          >
                            {/* Processing loader - show until content appears */}
                            {chat.role === "assistant" &&
                              isStreaming &&
                              !hasContent && (
                                <div className="flex items-center gap-2 py-2">
                                  <div
                                    className="w-4 h-4 relative"
                                    style={{ willChange: "transform" }}
                                  >
                                    <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                  </div>
                                  <span className="text-sm text-gray-500 dark:text-gray-400">
                                    Processing...
                                  </span>
                                </div>
                              )}

                            {/* Content - Show even if empty during streaming */}
                            {(chat.content ||
                              (chat.role === "assistant" && isStreaming)) && (
                              <div className="mb-3 w-full overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/30 p-4">
                                {
                                  chat.content &&
                                  chat.content.trim().length > 0 ? (
                                    <>
                                      {chat.role === "assistant" ? (
                                        <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-100 w-full max-w-full min-w-0 overflow-x-auto">
                                          <div className="w-full max-w-full min-w-0 break-words overflow-wrap-anywhere word-break-break-word">
                                            {(() => {
                                              // Parse content to extract intro, title, and explanation
                                              const parsed = parseContent(
                                                chat.content
                                              );
                                              const titleFromMessage =
                                                chat.title || parsed.title;
                                              const explanationFromMessage =
                                                chat.explanation ||
                                                parsed.explanation;
                                              const introText = parsed.intro;
                                              const hasTitle =
                                                titleFromMessage &&
                                                titleFromMessage.trim().length >
                                                  0;
                                              const hasExplanation =
                                                explanationFromMessage &&
                                                explanationFromMessage.trim()
                                                  .length > 0;
                                              const isExpanded =
                                                expandedTitleExplanations ===
                                                  true ||
                                                (expandedTitleExplanations instanceof
                                                  Set &&
                                                  expandedTitleExplanations.has(
                                                    index
                                                  ));

                                              return (
                                                <>
                                                  {/* Intro Section - Always show */}
                                                  {introText && (
                                                    <div className="mb-4">
                                                      <ReactMarkdown
                                                        remarkPlugins={[
                                                          remarkGfm,
                                                        ]}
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
                                                            const language =
                                                              match
                                                                ? match[1]
                                                                : "";
                                                            const code = String(
                                                              children
                                                            ).replace(
                                                              /\n$/,
                                                              ""
                                                            );

                                                            if (inline) {
                                                              return (
                                                                <code
                                                                  className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-sm font-mono"
                                                                  {...props}
                                                                >
                                                                  {children}
                                                                </code>
                                                              );
                                                            }

                                                            return (
                                                              <div className="my-4 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 max-w-full">
                                                                <div className="flex items-center justify-between px-4 py-2 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                                                                  <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                                                                    {language ||
                                                                      "code"}
                                                                  </span>
                                                                </div>
                                                                <div className="overflow-x-auto">
                                                                  <SyntaxHighlighter
                                                                    language={
                                                                      language
                                                                    }
                                                                    style={
                                                                      vscDarkPlus
                                                                    }
                                                                    customStyle={{
                                                                      margin: 0,
                                                                      padding:
                                                                        "1rem",
                                                                      borderRadius: 0,
                                                                      background:
                                                                        "#1e1e1e",
                                                                      fontSize:
                                                                        "0.85rem",
                                                                      maxWidth:
                                                                        "100%",
                                                                    }}
                                                                    wrapLongLines={
                                                                      true
                                                                    }
                                                                    wrapLines={
                                                                      true
                                                                    }
                                                                  >
                                                                    {code}
                                                                  </SyntaxHighlighter>
                                                                </div>
                                                              </div>
                                                            );
                                                          },
                                                          h1: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <h1
                                                              className="text-2xl font-bold mt-4 mb-2 text-gray-900 dark:text-white break-words max-w-full"
                                                              {...props}
                                                            />
                                                          ),
                                                          h2: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <h2
                                                              className="text-xl font-bold mt-3 mb-2 text-gray-900 dark:text-white break-words max-w-full"
                                                              {...props}
                                                            />
                                                          ),
                                                          h3: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <h3
                                                              className="text-lg font-semibold mt-2 mb-1 text-gray-900 dark:text-white break-words max-w-full"
                                                              {...props}
                                                            />
                                                          ),
                                                          p: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <p
                                                              className="mb-2 text-gray-800 dark:text-gray-200 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                                              {...props}
                                                            />
                                                          ),
                                                          ul: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <ul
                                                              className="list-disc pl-6 mb-2 space-y-1 text-gray-800 dark:text-gray-200"
                                                              {...props}
                                                            />
                                                          ),
                                                          ol: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <ol
                                                              className="list-decimal pl-6 mb-2 space-y-1 text-gray-800 dark:text-gray-200"
                                                              {...props}
                                                            />
                                                          ),
                                                          li: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <li
                                                              className="text-gray-800 dark:text-gray-200"
                                                              {...props}
                                                            />
                                                          ),
                                                          strong: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <strong
                                                              className="font-semibold text-gray-900 dark:text-white"
                                                              {...props}
                                                            />
                                                          ),
                                                          em: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <em
                                                              className="italic text-zinc-800 dark:text-zinc-200"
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
                                                          pre: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <pre
                                                              className="overflow-x-auto max-w-full my-4"
                                                              {...props}
                                                            />
                                                          ),
                                                          table: ({
                                                            node,
                                                            ...props
                                                          }) => (
                                                            <div className="overflow-x-auto my-4">
                                                              <table
                                                                className="min-w-full border-collapse"
                                                                {...props}
                                                              />
                                                            </div>
                                                          ),
                                                        }}
                                                      >
                                                        {introText}
                                                      </ReactMarkdown>
                                                    </div>
                                                  )}

                                                  {/* Collapsible Title & Explanation Box */}
                                                  {(hasTitle ||
                                                    hasExplanation) && (
                                                    <div className="mt-4 mb-4 border border-zinc-200/70 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-950/30 shadow-sm overflow-hidden transition-all duration-200">
                                                      <button
                                                        onClick={() => {
                                                          setExpandedTitleExplanations(
                                                            (prev) => {
                                                              // If prev is true, convert to Set for individual tracking
                                                              const newSet =
                                                                prev === true
                                                                  ? new Set()
                                                                  : new Set(
                                                                      prev
                                                                    );
                                                              if (isExpanded) {
                                                                newSet.delete(
                                                                  index
                                                                );
                                                              } else {
                                                                newSet.add(
                                                                  index
                                                                );
                                                              }
                                                              return newSet;
                                                            }
                                                          );
                                                        }}
                                                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/40 cursor-pointer bg-transparent dark:bg-transparent transition-colors duration-200"
                                                      >
                                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                                          <div className="flex-1 min-w-0">
                                                            {hasTitle ? (
                                                              <div className="flex items-center gap-2">
                                                                <FaFileLines className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                                                                <h3 className="text-base w-fit font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                                                  {
                                                                    titleFromMessage
                                                                  }
                                                                </h3>
                                                              </div>
                                                            ) : (
                                                              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                                                                View Details
                                                              </span>
                                                            )}
                                                          </div>
                                                          <div className="shrink-0">
                                                            {isExpanded ? (
                                                              <ChevronsUp className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                                                            ) : (
                                                              <ChevronsDown className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                                                            )}
                                                          </div>
                                                        </div>
                                                      </button>

                                                      {isExpanded && (
                                                        <div className="px-4 pb-4 pt-2 border-t border-zinc-200/70 dark:border-zinc-800">
                                                          {hasExplanation && (
                                                            <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300">
                                                              <ReactMarkdown
                                                                remarkPlugins={[
                                                                  remarkGfm,
                                                                ]}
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
                                                                        className ||
                                                                          ""
                                                                      );
                                                                    const language =
                                                                      match
                                                                        ? match[1]
                                                                        : "";
                                                                    const code =
                                                                      String(
                                                                        children
                                                                      ).replace(
                                                                        /\n$/,
                                                                        ""
                                                                      );

                                                                    if (
                                                                      inline
                                                                    ) {
                                                                      return (
                                                                        <code
                                                                          className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-sm font-mono"
                                                                          {...props}
                                                                        >
                                                                          {
                                                                            children
                                                                          }
                                                                        </code>
                                                                      );
                                                                    }

                                                                    return (
                                                                      <div className="my-4 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 max-w-full">
                                                                        <div className="flex items-center justify-between px-4 py-2 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                                                                          <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                                                                            {language ||
                                                                              "code"}
                                                                          </span>
                                                                        </div>
                                                                        <div className="overflow-x-auto">
                                                                          <SyntaxHighlighter
                                                                            language={
                                                                              language
                                                                            }
                                                                            style={
                                                                              vscDarkPlus
                                                                            }
                                                                            customStyle={{
                                                                              margin: 0,
                                                                              padding:
                                                                                "1rem",
                                                                              borderRadius: 0,
                                                                              background:
                                                                                "#1e1e1e",
                                                                              fontSize:
                                                                                "0.85rem",
                                                                              maxWidth:
                                                                                "100%",
                                                                            }}
                                                                            wrapLongLines={
                                                                              true
                                                                            }
                                                                            wrapLines={
                                                                              true
                                                                            }
                                                                          >
                                                                            {
                                                                              code
                                                                            }
                                                                          </SyntaxHighlighter>
                                                                        </div>
                                                                      </div>
                                                                    );
                                                                  },
                                                                  p: ({
                                                                    node,
                                                                    ...props
                                                                  }) => (
                                                                    <p
                                                                      className="mb-2 text-zinc-700 dark:text-zinc-300 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                                                      {...props}
                                                                    />
                                                                  ),
                                                                  ul: ({
                                                                    node,
                                                                    ...props
                                                                  }) => (
                                                                    <ul
                                                                      className="list-disc pl-6 mb-2 space-y-1 text-zinc-700 dark:text-zinc-300"
                                                                      {...props}
                                                                    />
                                                                  ),
                                                                  ol: ({
                                                                    node,
                                                                    ...props
                                                                  }) => (
                                                                    <ol
                                                                      className="list-decimal pl-6 mb-2 space-y-1 text-zinc-700 dark:text-zinc-300"
                                                                      {...props}
                                                                    />
                                                                  ),
                                                                  strong: ({
                                                                    node,
                                                                    ...props
                                                                  }) => (
                                                                    <strong
                                                                      className="font-semibold text-zinc-900 dark:text-zinc-100"
                                                                      {...props}
                                                                    />
                                                                  ),
                                                                }}
                                                              >
                                                                {
                                                                  explanationFromMessage
                                                                }
                                                              </ReactMarkdown>
                                                            </div>
                                                          )}
                                                        </div>
                                                      )}
                                                    </div>
                                                  )}
                                                </>
                                              );
                                            })()}
                                          </div>
                                        </div>
                                      ) : (
                                        <>
                                          {(() => {
                                            const isLongMessage =
                                              chat.content &&
                                              chat.content.length > 200;
                                            const isExpanded =
                                              expandedMessages.has(index);
                                            const shouldShowExpandButton =
                                              isLongMessage && !isStreaming;

                                            return (
                                              <div className="w-full">
                                                <p
                                                  className={`text-gray-800 dark:text-gray-100 text-sm leading-relaxed  whitespace-pre-wrap
                                                   ${
                                                     isLongMessage &&
                                                     !isExpanded
                                                       ? "line-clamp-5"
                                                       : ""
                                                   }`}
                                                >
                                                  {chat.content}
                                                </p>
                                                {shouldShowExpandButton && (
                                                  <button
                                                    onClick={() => {
                                                      setExpandedMessages(
                                                        (prev) => {
                                                          const newSet =
                                                            new Set(prev);
                                                          if (isExpanded) {
                                                            newSet.delete(
                                                              index
                                                            );
                                                          } else {
                                                            newSet.add(index);
                                                          }
                                                          return newSet;
                                                        }
                                                      );
                                                    }}
                                                    className=" flex ml-auto items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/50 hover:bg-zinc-200 dark:hover:bg-zinc-700/70 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 transition-all duration-200 shadow-sm hover:shadow"
                                                  >
                                                    {isExpanded ? (
                                                      <>
                                                        <ChevronsUp
                                                          size={14}
                                                          className="text-zinc-500 dark:text-zinc-400"
                                                        />
                                                        <span>Show less</span>
                                                      </>
                                                    ) : (
                                                      <>
                                                        <ChevronsDown
                                                          size={14}
                                                          className="text-zinc-500 dark:text-zinc-400"
                                                        />
                                                        <span>Show more</span>
                                                      </>
                                                    )}
                                                  </button>
                                                )}
                                              </div>
                                            );
                                          })()}
                                        </>
                                      )}
                                    </>
                                  ) : isStreaming ? null : null // Show placeholder cursor during streaming when content is empty
                                }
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
                                              className="mb-2 text-zinc-700 dark:text-zinc-300 leading-relaxed break-words overflow-wrap-anywhere max-w-full"
                                              {...props}
                                            />
                                          ),
                                          ul: ({ node, ...props }) => (
                                            <ul
                                              className="list-disc pl-6 mb-2 space-y-1 text-zinc-700 dark:text-zinc-300"
                                              {...props}
                                            />
                                          ),
                                          ol: ({ node, ...props }) => (
                                            <ol
                                              className="list-decimal pl-6 mb-2 space-y-1 text-zinc-700 dark:text-zinc-300"
                                              {...props}
                                            />
                                          ),
                                          li: ({ node, ...props }) => (
                                            <li
                                              className="text-zinc-700 dark:text-zinc-300"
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
                                        {chat.explanation}
                                      </ReactMarkdown>
                                    </div>
                                  </div>
                                </div>
                              )}
                            {chat.updates && chat.updates.length > 0 && (
                              <div className=" rounded-xl border border-zinc-200/70  dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-950 shadow-lg dark:shadow-none backdrop-blur-sm">
                                <div className="flex items-center gap-3 px-4 py-3 bg-zinc-100/80  dark:bg-zinc-800 border-b border-zinc-200/70 rounded-t-lg dark:border-zinc-800/60">
                                  <span className="inline-flex items-center justify-center p-1.5 rounded-md bg-zinc-200/80 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300">
                                    <Terminal className="w-4 h-4" />
                                  </span>
                                  <div className="flex flex-col">
                                    <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                                      File Updates
                                    </h4>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                      Live progress from the current build
                                      session.
                                    </p>
                                  </div>
                                  <div className="ml-auto flex items-center gap-2 text-xs font-medium">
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
                                </div>
                                <div className="space-y-2 px-4 py-4 max-h-[320px] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-400 dark:scrollbar-thumb-zinc-600 pr-2">
                                  {chat.updates.map((update, i) => {
                                    // Get status from streamingUpdates (source of truth) or fallback to update.status
                                    const streamingUpdate =
                                      streamingUpdates.find(
                                        (u) => u.file === update.file
                                      );
                                    const status =
                                      streamingUpdate?.status ||
                                      update.status ||
                                      "pending";
                                    const isInProgress =
                                      status === "in-progress";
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
                                        {isInProgress ||
                                        isCurrentlyGenerating ? (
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
                                            {/* <span
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium ${statusBadgeClasses}`}
                                          >
                                            {statusLabel}
                                          </span> */}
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
                              Your code has syntax errors that need to be
                              resolved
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
                  {/* Low Credits Status Bar */}
                  {isTokensLow && userDetails && showLowCreditsBar && (
                    <motion.div
                      initial={{ opacity: 0, y: 20, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: 0.7,
                        duration: 0.6,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="w-[90%] mx-auto flex items-center justify-between px-4 py-2 bg-gray-900 dark:bg-zinc-900  rounded-t-2xl md:rounded-t-3xl"
                    >
                      <span className="text-white text-xs font-medium">
                        {formatTokens(remainingTokens)} credits remaining
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate("/pricing")}
                          className="bg-blue-600 text-xs hover:bg-blue-700 cursor-pointer text-white px-4 py-1 rounded-md  font-medium transition-colors flex items-center gap-1.5"
                        >
                          Add credits
                        </button>
                        <button
                          onClick={() => setShowLowCreditsBar(false)}
                          className="text-gray-400 hover:text-white cursor-pointer hover:bg-gray-700/50 rounded-md p-1 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                  {/* Input Section */}

                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      delay: 0.7,
                      duration: 0.6,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex flex-col mb-4 md:mb-0 items-center w-full max-w-full sm:max-w-xl md:max-w-3xl bg-white/70 dark:bg-zinc-800/80 backdrop-blur-sm border border-gray-300 dark:border-zinc-700 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-2 relative z-20 transition-all overflow-visible"
                  >
                    <textarea
                      type="text"
                      placeholder="Ask Devplex..."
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
                      className={`w-full h-26 text-md md:h-16 p-3 md:px-5 md:py-4 bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white resize-none focus:border-gray-300 dark:focus:border-gray-700 transition-all scrollbar-custom`}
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
                              !loading && newPrompt.trim()
                                ? { scale: 1.03 }
                                : {}
                            }
                            whileTap={
                              !loading && newPrompt.trim()
                                ? { scale: 0.97 }
                                : {}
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
              )}

              {/* Right Panel - Code Editor */}
              <motion.div
                className="w-full relative h-[89vh]"
                initial={{ x: 100, opacity: 0, scale: 0.95 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
              >
                {/* code editor nav */}
                <div className="w-full flex items-center justify-between p-2 h-fit">
                  {/* Project Title Section - Hidden by default */}
                  <div
                    className={` ${
                      isChatSectionHide ? "flex" : "hidden"
                    } items-center w-fit pr-4 h-fit`}
                  >
                    <div className="px-2 flex items-center gap-2 py-2 rounded">
                      <h1 className="text-gray-800 dark:text-white flex items-center gap-2 text-sm">
                        <Logo width={8} height={8} className="rounded-sm" />
                        <span className="truncate max-w-[150px] md:max-w-[200px]">
                          {projectData?.projectTitle}
                        </span>
                      </h1>
                      <div className="relative" ref={projectsMenuRef}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsProjectsDropdownOpen((v) => !v);
                          }}
                          className="p-1.5 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-800"
                          aria-label="Open projects"
                        >
                          <ChevronDown size={16} />
                        </button>
                        {isProjectsDropdownOpen && (
                          <div className="absolute left-0 mt-2 w-72 max-h-64 scrollbar-custom overflow-y-auto z-30 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg">
                            <div className="p-2">
                              <h4 className="px-2 py-1 text-xs text-zinc-500 dark:text-zinc-400">
                                All Projects
                              </h4>
                              <div className="space-y-1">
                                {projects.length ? (
                                  projects.map((project) => (
                                    <button
                                      key={project._id}
                                      onClick={() => {
                                        navigate(
                                          `/workspace/${project.sessionId}`
                                        );
                                        setIsProjectsDropdownOpen(false);
                                      }}
                                      className="w-full flex items-center gap-2 text-left px-2 py-2 rounded-md text-sm text-gray-800 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                                    >
                                      <FileCode size={16} />
                                      <span className="truncate max-w-[220px]">
                                        {project.projectTitle ||
                                          "Untitled Project"}
                                      </span>
                                    </button>
                                  ))
                                ) : (
                                  <div className="px-2 py-2 text-xs text-zinc-500 dark:text-zinc-400">
                                    No projects found
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={handleChatSectionToogle}
                        className="p-2 rounded-sm cursor-pointer bg-zinc-800"
                      >
                        {isChatSectionHide ? (
                          <BsLayoutSidebarInset size={14} />
                        ) : (
                          <BsLayoutSidebar size={14} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Code / Preview / Supabase Toggle + Refresh */}
                  <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
                    {/* Segmented Toggle */}
                    <div className="relative inline-flex items-center rounded-lg p-1 bg-gray-200 dark:bg-zinc-800 ring-1 ring-zinc-300 dark:ring-zinc-700">
                      <div className="grid grid-cols-3">
                        <button
                          onClick={() => workspaceNav?.setActiveTab("code")}
                          className="relative z-10 min-w-[100px] flex items-center justify-center gap-1.5 py-1 px-2 text-xs font-medium text-gray-800 dark:text-gray-200"
                        >
                          {workspaceNav?.activeTab === "code" && (
                            <motion.span
                              layoutId="workspaceTabIndicator"
                              className="absolute inset-0 rounded-md bg-white dark:bg-blue-600 cursor-pointer shadow"
                              transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 30,
                              }}
                            />
                          )}
                          <span className="relative flex items-center cursor-pointer gap-1.5">
                            <Code size={14} />
                            Code
                          </span>
                        </button>

                        <button
                          onClick={() => workspaceNav?.setActiveTab("preview")}
                          className="relative z-10 min-w-[100px] flex items-center justify-center gap-1.5 py-1 px-2 text-xs font-medium text-gray-800 dark:text-gray-200"
                        >
                          {workspaceNav?.activeTab === "preview" && (
                            <motion.span
                              layoutId="workspaceTabIndicator"
                              className="absolute inset-0 rounded-md bg-white dark:bg-blue-600 cursor-pointer shadow"
                              transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 30,
                              }}
                            />
                          )}
                          <span className="relative flex items-center cursor-pointer gap-1.5">
                            <GalleryThumbnails size={14} />
                            Preview
                          </span>
                        </button>

                        <button
                          onClick={() => {
                            workspaceNav?.setActiveTab("supabase");
                          }}
                          className="relative z-10 min-w-[100px] flex items-center justify-center gap-1.5 py-1 px-2 text-xs font-medium text-gray-800 dark:text-gray-200"
                        >
                          {workspaceNav?.activeTab === "supabase" && (
                            <motion.span
                              layoutId="workspaceTabIndicator"
                              className="absolute inset-0 rounded-md bg-white dark:bg-blue-600  shadow"
                              transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 30,
                              }}
                            />
                          )}
                          <span className="relative flex items-center cursor-pointer gap-1.5">
                            <RiSupabaseLine size={14} /> Supabase
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex w-fit items-center gap-2 flex-wrap shrink-0">
                    {/* Refresh Button */}
                    <button
                      onClick={() => {
                        if (workspaceNav?.onRefresh) {
                          workspaceNav.onRefresh();
                        } else {
                          setRefetch((prev) => !prev);
                        }
                      }}
                      className="text-gray-700 text-xs dark:text-gray-300 cursor-pointer flex items-center gap-1.5 bg-gray-200 dark:bg-zinc-800 py-2 px-3 rounded-lg hover:bg-gray-300 dark:hover:bg-zinc-700 transition-colors ring-1 ring-zinc-300 dark:ring-zinc-700"
                    >
                      <RefreshCw size={14} />
                      <span>Refresh</span>
                    </button>{" "}
                    {/* Export Button */}
                    <div className="relative group inline-block">
                      <button
                        onClick={() => {
                          setIsExportPopupOpen(true);
                        }}
                        className="text-xs flex gap-1.5 items-center text-gray-800 dark:text-white cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 py-2 px-4 rounded-lg transition-colors ring-1 ring-zinc-300 dark:ring-zinc-700"
                      >
                        <span className="hidden md:block">Export</span>
                      </button>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-xs text-gray-900 bg-white dark:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40 shadow">
                        Export project
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white" />
                      </div>
                    </div>
                    {/* GitHub Button */}
                    <div
                      className="relative inline-block"
                      ref={githubPromptRef}
                    >
                      <div className="relative group inline-block">
                        <button
                          onClick={() => {
                            workspaceNav?.setActiveTab("github");
                          }}
                          className="text-xs flex gap-1.5 items-center text-white cursor-pointer bg-zinc-800 hover:bg-zinc-700 py-2 px-4 rounded-lg transition-colors ring-1 ring-zinc-700"
                        >
                          <FaGithub size={16} />
                        </button>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-xs text-gray-900 bg-white dark:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40 shadow">
                          Sync your project to GitHub
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white" />
                        </div>
                      </div>

                      {isGithubConnectPromptOpen && !isGithubConnected && (
                        <div className="absolute right-0 mt-2 w-80 z-30 rounded-xl bg-zinc-900 text-white shadow-xl border border-zinc-800 p-4">
                          <h3 className="text-lg font-semibold mb-1">GitHub</h3>
                          <p className="text-sm text-zinc-300 mb-3">
                            Sync your project with GitHub to collaborate at
                            source.
                          </p>
                          <div className="border-t border-zinc-800 pt-3 flex justify-between items-center">
                            <div className="flex items-center gap-2 text-xs text-zinc-400">
                              <span className="w-4 h-4 rounded-full border border-zinc-700 flex items-center justify-center">
                                ?
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setIsGithubConnectPromptOpen(false);
                                setIsGitHubExportPopupOpen(true);
                              }}
                              className="px-4 py-2 bg-white text-black rounded-lg text-sm font-medium hover:bg-zinc-100 flex items-center gap-2"
                            >
                              <Github className="w-4 h-4" />
                              Connect GitHub
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Publish Button */}
                    <div className="relative group inline-block">
                      <button
                        onClick={() => {
                          setIsDeployPopupOpen(true);
                        }}
                        className="text-xs flex gap-1.5 items-center text-white cursor-pointer bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-lg transition-colors ring-1 ring-blue-700"
                      >
                        <span className="hidden md:block">Publish</span>
                      </button>
                      <div className="absolute text-xs top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-gray-900 bg-white dark:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40 shadow">
                        Publish your project
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white" />
                      </div>
                    </div>
                    {/* Collaborators Button (replaces Share popup) */}
                    <div className="relative inline-block">
                      <div className="relative group inline-block">
                        <button
                          onClick={() => workspaceNav?.setActiveTab("collaborators")}
                          className="flex items-center gap-1.5 text-xs bg-gray-200 dark:bg-zinc-800 text-gray-800 dark:text-white py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-zinc-700 transition-colors ring-1 ring-zinc-300 dark:ring-zinc-700"
                        >
                          <Users size={14} />
                        </button>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-xs text-gray-900 bg-white dark:bg-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40 shadow">
                          Manage collaborators
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-4 border-transparent border-b-white" />
                        </div>
                      </div>
                    </div>
                    {/* User Avatar */}
                    <CustomAvatar
                      user={user?.name || user?.email}
                      size="xs"
                      className="ml-1"
                    />
                  </div>
                </div>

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
                ) : workspaceNav?.activeTab === "supabase" ? (
                  <SupabasePanel
                    initialUrl={supabaseConfig.url}
                    initialKey={supabaseConfig.anonKey}
                    isConfigured={supabaseConfig.configured}
                    onSave={async (config) => {
                      const updatedConfig = {
                        url: config.url || "",
                        anonKey: config.anonKey || "",
                        configured:
                          typeof config.configured === "boolean"
                            ? config.configured
                            : Boolean(config.url && config.anonKey),
                      };
                      setSupabaseConfig(updatedConfig);
                      try {
                        await axios.put(`${apiURL}/api/projects/${sessionId}`, {
                          files: [],
                          supabaseConfig: updatedConfig,
                        });
                        // Refresh CodeEditor/Sandpack env vars
                        setRefetch(true);
                      } catch (error) {
                        console.error("Error saving Supabase config:", error);
                      }
                    }}
                  />
                ) : workspaceNav?.activeTab === "github" ? (
                  <GitHubPanel sessionId={sessionId} />
                ) : workspaceNav?.activeTab === "collaborators" ? (
                  <CollaboratorsPanel sessionId={sessionId} />
                ) : (
                  <CodeEditor
                    key={`code-editor-${workspaceNav?.activeTab || "code"}`}
                    sessionId={sessionId}
                    refetch={refetch}
                    onError={handleCodeEditorError}
                    currentGeneratingFile={currentGeneratingFile}
                    isStreaming={isStreaming}
                    activeTab={workspaceNav?.activeTab}
                    onActiveTabChange={workspaceNav?.setActiveTab}
                    onRefresh={() => {
                      setRefetch((prev) => !prev);
                    }}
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
                            <Loader className="w-4 h-4 text-blue-500 animate-spin" />
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              Processing next step...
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
                                <>
                                  {(() => {
                                    const isLongMessage =
                                      chat.content && chat.content.length > 200;
                                    const isExpanded =
                                      expandedMessages.has(index);
                                    const shouldShowExpandButton =
                                      isLongMessage && !isStreaming;

                                    return (
                                      <div className="w-full">
                                        <p
                                          className={`text-gray-800 dark:text-gray-100 text-sm leading-relaxed break-words whitespace-pre-wrap ${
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
                                            className="mt-3 flex ml-auto items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/50 hover:bg-zinc-200 dark:hover:bg-zinc-700/70 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 transition-all duration-200 shadow-sm hover:shadow"
                                          >
                                            {isExpanded ? (
                                              <>
                                                <ChevronsUp
                                                  size={14}
                                                  className="text-zinc-500 dark:text-zinc-400"
                                                />
                                                <span>Show less</span>
                                              </>
                                            ) : (
                                              <>
                                                <ChevronsDown
                                                  size={14}
                                                  className="text-zinc-500 dark:text-zinc-400"
                                                />
                                                <span>Show more</span>
                                              </>
                                            )}
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </>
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
                        <div className="mt-4 bg-zinc-50 dark:bg-zinc-950/30 rounded-xl p-4 border border-zinc-200/70 dark:border-zinc-800 shadow-sm">
                          <div className="flex items-center gap-2 mb-3">
                            <Terminal className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                            <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                              Building Project
                            </h4>
                            {isStreaming && (
                              <Loader2 className="w-3 h-3 text-zinc-500 animate-spin ml-auto" />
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
                                      ? "bg-zinc-100 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800"
                                      : showAsCompleted
                                      ? "bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800"
                                      : "bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800"
                                  }`}
                                >
                                  {isInProgress || isCurrentlyGenerating ? (
                                    <Loader2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400 animate-spin flex-shrink-0" />
                                  ) : showAsCompleted ? (
                                    <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400 flex-shrink-0" />
                                  ) : (
                                    <Clock className="w-4 h-4 text-zinc-400 dark:text-zinc-500 flex-shrink-0" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 capitalize">
                                        {update.operation}
                                      </span>
                                      <FileCode className="w-3 h-3 text-zinc-400" />
                                      <span className="text-zinc-800 dark:text-zinc-200 font-mono text-xs truncate flex-1">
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
              className="flex flex-col mb-4 md:mb-0 items-center w-full max-w-full sm:max-w-xl md:max-w-3xl bg-white/70 dark:bg-zinc-500 backdrop-blur-sm border border-gray-300 dark:border-zinc-800 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-2 relative z-20 transition-all overflow-visible"
            >
              {/* Low Credits Status Bar */}
              {isTokensLow && userDetails && showLowCreditsBar && (
                <div className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-900 dark:bg-zinc-800 border-b border-gray-700 dark:border-zinc-700 rounded-t-2xl md:rounded-t-3xl">
                  <span className="text-white text-sm font-medium">
                    {formatTokens(remainingTokens)} credits remaining
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate("/pricing")}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5"
                    >
                      Add credits
                    </button>
                    <button
                      onClick={() => setShowLowCreditsBar(false)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}
              <textarea
                type="text"
                placeholder="Ask Devplex..."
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

                  {/* Chat Button */}
                  <div className="relative group">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 transition-all border border-gray-200 dark:border-zinc-700"
                    >
                      <MessageSquare
                        size={18}
                        className="text-gray-600 dark:text-zinc-300"
                      />
                      <span className="text-gray-700 dark:text-zinc-300 text-sm font-medium">
                        Chat
                      </span>
                    </motion.button>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                      Chat with AI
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
              ) : workspaceNav?.activeTab === "supabase" ? (
                <SupabasePanel
                  initialUrl={supabaseConfig.url}
                  initialKey={supabaseConfig.anonKey}
                  isConfigured={supabaseConfig.configured}
                  onSave={async (config) => {
                    const updatedConfig = {
                      url: config.url || "",
                      anonKey: config.anonKey || "",
                      configured:
                        typeof config.configured === "boolean"
                          ? config.configured
                          : Boolean(config.url && config.anonKey),
                    };
                    setSupabaseConfig(updatedConfig);
                    try {
                      await axios.put(`${apiURL}/api/projects/${sessionId}`, {
                        files: [],
                        supabaseConfig: updatedConfig,
                      });
                      setRefetch(true);
                    } catch (error) {
                      console.error("Error saving Supabase config:", error);
                    }
                  }}
                />
              ) : workspaceNav?.activeTab === "github" ? (
                <GitHubPanel sessionId={sessionId} />
              ) : workspaceNav?.activeTab === "collaborators" ? (
                <CollaboratorsPanel sessionId={sessionId} />
              ) : (
                <CodeEditor
                  key={`code-editor-mobile-${
                    workspaceNav?.activeTab || "code"
                  }`}
                  sessionId={sessionId}
                  refetch={refetch}
                  currentGeneratingFile={currentGeneratingFile}
                  isStreaming={isStreaming}
                  activeTab={workspaceNav?.activeTab}
                  onActiveTabChange={workspaceNav?.setActiveTab}
                  onRefresh={() => {
                    setRefetch((prev) => !prev);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const WorkspacePage = () => {
  return (
    <WorkspaceNavProvider>
      <WorkspacePageContent />
    </WorkspaceNavProvider>
  );
};

export default WorkspacePage;
