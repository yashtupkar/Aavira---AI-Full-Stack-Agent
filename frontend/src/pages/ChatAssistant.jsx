import { useState, useRef, useEffect } from "react";
import {
  Copy,
  Check,
  X,
  CircleStop,
  ArrowDown,
  Play,
  Paperclip,
  ArrowUpFromDot,
  ThumbsUp,
  ThumbsDown,
  Share2,
  CircleFadingPlus,
  Globe,
  AlertTriangle,
} from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import Layout from "../layout/layout";
import Logo from "../components/globalComponents/Logo";
import { useSelector } from "react-redux";
import { Helmet } from "react-helmet";
import AppSideBar from "../components/globalComponents/AppSideBar";
import CustomAvatar from "../components/globalComponents/CustomAvatar";
import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
import { motion } from "framer-motion";
import UpgradePopup from "../components/modals/UpgradePopup";
import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
import { DropdownMenu } from "../components/globalComponents/Dropdown";
import axios from "axios";
import SourceSlider from "../components/ChatAsistantComponent/SourceSlider";
import { FaCircleCheck } from "react-icons/fa6";
import { getModelInfo } from "../utils/modelConfig";
import TokenUsageBadge from "../components/ChatAsistantComponent/TokenUsageBadge";

// ============================================================================
// COMPONENT: ModelBadge
// Displays model information with logo and name
// ============================================================================
function ModelBadge({ modelId, showLogo = true, className = "" }) {
  const data = getModelInfo(modelId);

  return (
    <div
      className={`flex items-center gap-1.5 text-xs appearance-none  shadow-lg rounded-full
                  text-gray-500 dark:text-gray-400 font-medium
                ${className}`}
    >
      {showLogo && data.logo && (
        <img
          src={data.logo}
          alt={data.provider}
          className="w-5 h-5 object-contain"
        />
      )}
      <span>{data.name}</span>
    </div>
  );
}

// ============================================================================
// COMPONENT: CodeBlock
// Custom code block with syntax highlighting and copy/run functionality
// ============================================================================
function CodeBlock({
  node,
  inline,
  className,
  children,
  copiedCode,
  onCopy,
  onRun,
}) {
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "";
  const code = String(children).replace(/\n$/, "");
  const isHtml = language === "html" || language === "htm";

  if (inline) {
    return (
      <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
        {children}
      </code>
    );
  }

  return (
    <div className="relative rounded-lg overflow-hidden my-4 border border-gray-800 group">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
        <span className="text-xs font-mono text-gray-400 break-words">
          {language || "code"}
        </span>
        <div className="flex gap-1 self-start sm:self-auto">
          {isHtml && (
            <button
              onClick={() => onRun(code, language)}
              className="px-3 py-1.5 flex items-center bg-gray-900 rounded-full cursor-pointer hover:bg-gray-900 text-gray-400 hover:text-green-400 transition-colors"
              title="Run HTML"
            >
              Run
              <Play size={14} />
            </button>
          )}
          <button
            onClick={() => onCopy(code, code)}
            className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors"
            title="Copy code"
          >
            {copiedCode === code ? (
              <Check size={16} className="text-green-400" />
            ) : (
              <Copy size={16} />
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: "1rem",
            borderRadius: 0,
            background: "#000000",
            fontSize: "0.8rem",
            minWidth: "100%",
          }}
          wrapLongLines={true}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: MessageActions
// Action buttons for messages (copy, like, dislike, share)
// ============================================================================
function MessageActions({
  message,
  isTyping,
  onCopy,
  onLike,
  onDislike,
  onShare,
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex gap-3 mt-2 justify-end">
        <div
          className="cursor-pointer hover:text-white transition-colors p-1 rounded"
          onClick={() => onCopy(message.content)}
          title="Copy message"
        >
          <Copy
            size={16}
            className="text-gray-400 dark:hover:text-white hover:text-gray-700"
          />
        </div>
      </div>
    );
  }

  if (isTyping) return null;

  return (
    <div className="flex gap-3 mt-2 justify-start">
      <div
        className="cursor-pointer hover:text-white transition-colors p-1 rounded"
        onClick={() => onCopy(message.content)}
        title="Copy message"
      >
        <Copy
          size={16}
          className="text-gray-400 dark:hover:text-white hover:text-gray-700"
        />
      </div>
      <div
        className="cursor-pointer transition-colors p-1 rounded"
        onClick={() => onLike(message.id)}
        title="Like response"
      >
        <ThumbsUp
          size={16}
          className={
            message.liked
              ? "text-gray-300 fill-current"
              : "text-gray-400 dark:hover:text-white hover:text-gray-700"
          }
        />
      </div>
      <div
        className="cursor-pointer transition-colors p-1 rounded"
        onClick={() => onDislike(message.id)}
        title="Dislike response"
      >
        <ThumbsDown
          size={16}
          className={
            message.disliked
              ? "text-gray-300 fill-current"
              : "text-gray-400 dark:hover:text-white hover:text-gray-700"
          }
        />
      </div>
      <div
        className="cursor-pointer hover:text-white transition-colors p-1 rounded"
        onClick={() => onShare(message)}
        title="Share message"
      >
        <Share2
          size={16}
          className="text-gray-400 dark:hover:text-white hover:text-gray-700"
        />
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: TypingIndicator
// Animated typing indicator for AI responses
// ============================================================================
function TypingIndicator({ searchMode }) {
  if (searchMode) {
    return (
      <div className="text-gray-500 dark:text-gray-400 animate-pulse">
        Searching...
      </div>
    );
  }

  return (
    <div className="flex space-x-2">
      <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"></div>
      <div
        className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
        style={{ animationDelay: "0.2s" }}
      ></div>
      <div
        className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce"
        style={{ animationDelay: "0.4s" }}
      ></div>
    </div>
  );
}

// ============================================================================
// COMPONENT: EmptyState
// Initial screen shown when no messages exist
// ============================================================================
function EmptyState({ searchMode, isTyping, onSuggestionClick }) {
  const suggestions = searchMode
    ? [
        "Latest AI news",
        "Best React practices 2025",
        "Node.js performance tips",
        "Web development trends",
      ]
    : [
        "Explain React hooks",
        "How to fix this error?",
        "Python best practices",
        "CSS layout tips",
      ];

  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center text-gray-500 dark:text-gray-500">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-lg mb-6">
        <Logo width={32} height={22} />
      </div>
      <h2 className="text-xl md:text-2xl font-semibold mb-3 text-gray-900 dark:text-gray-200">
        How can I help you today?
      </h2>
      <p className="max-w-md text-sm md:text-base px-4 text-gray-600 dark:text-gray-400 mb-6">
        {searchMode
          ? "Search the web for real-time information and answers"
          : "Ask me anything about coding, debugging, or tech concepts"}
      </p>
      <div className="flex flex-wrap justify-center gap-2 max-w-md">
        {suggestions.map((suggestion, i) => (
          <button
            key={i}
            onClick={() => onSuggestionClick(suggestion)}
            className="px-3 py-1.5 text-xs md:text-sm rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
            disabled={isTyping}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: MessageAvatar
// Displays user or AI avatar
// ============================================================================
function MessageAvatar({ role, user }) {
  if (role === "user") {
    return (
      <div className="flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 bg-blue-100 dark:bg-blue-900/30">
        {user?.name ? (
          <CustomAvatar user={user?.name} />
        ) : (
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-200 dark:bg-blue-800 flex items-center justify-center">
            <CustomAvatar user="user" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-shrink-0 hidden sm:block rounded-2xl p-0 md:p-1 bg-gray-100 dark:bg-gray-800">
      <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
        <Logo />
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: SearchImages
// Displays related images from search results
// ============================================================================
function SearchImages({ images }) {
  if (!images || images.length === 0) return null;

  return (
    <div className="mt-4">
      <h4 className="text-sm font-semibold mb-2 text-gray-300">
        Related Images:
      </h4>
      <div className="flex items-center flex-wrap gap-4">
        {images.slice(0, 6).map((img, idx) => (
          <a
            key={idx}
            href={img.origin_url || img.image_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <img
              src={img.image_url}
              alt={img.title || "Search result"}
              className="w-auto h-44 object-cover border border-zinc-700 rounded-lg hover:opacity-80 transition-opacity"
              loading="lazy"
            />
          </a>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT: HtmlPreviewModal
// Modal for previewing HTML code with tabs and viewport controls
// ============================================================================
function HtmlPreviewModal({
  htmlPreview,
  previewIframeRef,
  onClose,
  onDownload,
  onReload,
  onTabChange,
  onViewportChange,
}) {
  if (!htmlPreview.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="flex items-center space-x-4">
          {/* Tab Selector */}
          <div className="flex rounded-lg bg-gray-200 dark:bg-zinc-700 p-1">
            {["Preview", "Code"].map((tab) => (
              <button
                key={tab}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  htmlPreview.activeTab === tab
                    ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 shadow-sm"
                    : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
                }`}
                onClick={() => onTabChange(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Viewport Selector */}
          <div className="hidden md:flex items-center space-x-1 bg-gray-100 dark:bg-zinc-700 rounded-lg p-1">
            {["Mobile", "Tablet", "Desktop"].map((size) => (
              <button
                key={size}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  htmlPreview.viewportSize === size
                    ? "bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-gray-600 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200"
                }`}
                onClick={() => onViewportChange(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onDownload}
            className="p-2 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            title="Download HTML"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>

          <button
            onClick={onReload}
            className="p-2 text-gray-600 dark:text-zinc-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            title="Reload Preview"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Close preview"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-zinc-800">
        {htmlPreview.activeTab === "Preview" ? (
          <div className="h-full flex items-center justify-center p-4">
            <div
              className={`bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300 ${
                htmlPreview.viewportSize === "Mobile"
                  ? "w-full max-w-md h-[80vh]"
                  : htmlPreview.viewportSize === "Tablet"
                  ? "w-full max-w-2xl h-[80vh]"
                  : "w-full h-full"
              }`}
            >
              <iframe
                ref={previewIframeRef}
                srcDoc={htmlPreview.content}
                title="HTML Preview"
                className="w-full h-full border-0"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
              />
            </div>
          </div>
        ) : (
          <div className="h-full bg-zinc-900 p-6 overflow-auto">
            <SyntaxHighlighter
              language="html"
              style={vscDarkPlus}
              customStyle={{
                background: "transparent",
                padding: 0,
                fontSize: "0.9rem",
              }}
              wrapLongLines={false}
            >
              {htmlPreview.content}
            </SyntaxHighlighter>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT: ChatAssistant
// Main chat interface with AI and web search capabilities
// ============================================================================
export default function ChatAssistant() {
  // ========== Router & API Setup ==========
  const location = useLocation();
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { user } = useSelector((state) => state.auth);

  // ========== State Management ==========
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(sessionId || null);
  const [selectedModel, setSelectedModel] = useState("deepseek/deepseek-r1");
  const [searchMode, setSearchMode] = useState(false);
  const [htmlPreview, setHtmlPreview] = useState({
    isOpen: false,
    content: "",
    title: "HTML Preview",
    activeTab: "Preview",
    viewportSize: "Desktop",
  });

  // ========== Refs ==========
  const previewIframeRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const promptHandled = useRef(false);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  // ========== Session Management ==========

  // Load existing session messages on mount or session change
  useEffect(() => {
    if (sessionId && user) {
      loadSessionMessages(sessionId);
    }
  }, [sessionId, user]);

  // Load messages from a specific session
  const loadSessionMessages = async (sid) => {
    try {
      const response = await fetch(`${apiURL}/api/chat-sessions/${sid}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedMessages = data.messages.map((msg) => {
          // Check if message has valid search data
          const hasValidSearchData =
            msg.searchData &&
            ((Array.isArray(msg.searchData.sources) &&
              msg.searchData.sources.length > 0) ||
              (Array.isArray(msg.searchData.images) &&
                msg.searchData.images.length > 0) ||
              (Array.isArray(msg.searchData.videos) &&
                msg.searchData.videos.length > 0));

          const isSearchMessage =
            msg.role === "search" ||
            msg.model === "sonar" ||
            msg.model === "perplexity/sonar" ||
            (msg.model && msg.model.includes("perplexity")) ||
            hasValidSearchData;

          return {
            id: msg._id,
            role:
              msg.role === "assistant" || msg.role === "search"
                ? "ai"
                : msg.role,
            content: msg.content || "",
            model: msg.model,
            usage: msg.usage,
            sources: msg.searchData?.sources || [],
            images: msg.searchData?.images || [],
            videos: msg.searchData?.videos || [],
            timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            isSearch: isSearchMessage,
          };
        });

        console.log("Loaded messages:", formattedMessages);
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error("Failed to load session messages:", error);
    }
  };

  // ========== Scroll Management ==========

  // Check if user is at the bottom of chat
  const isAtBottom = () => {
    if (!messagesContainerRef.current) return true;
    const container = messagesContainerRef.current;
    const threshold = 100;
    return (
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - threshold
    );
  };

  // Handle scroll events to determine auto-scroll behavior
  const handleScroll = () => {
    setShouldAutoScroll(isAtBottom());
  };

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    setShouldAutoScroll(true);
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Auto-scroll when messages change
  useEffect(() => {
    if (
      shouldAutoScroll ||
      (messages.length > 0 && messages[messages.length - 1]?.role === "user")
    ) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, shouldAutoScroll]);

  // ========== UI Management ==========

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 200);
      textarea.style.height = `${newHeight}px`;
    }
  }, [input]);

  // Handle responsive layout changes
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Focus input on component mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ========== Auto-start Prompt Handling ==========

  // Handle auto-start prompts from navigation state
  useEffect(() => {
    const { state } = location;

    if (state?.prompt && state?.autoStart && !promptHandled.current) {
      promptHandled.current = true;

      const prompt = state.prompt;
      const mode = state.mode;

      // Clear navigation state
      window.history.replaceState({}, document.title);

      // Set search mode if needed
      if (mode === "search") {
        setSearchMode(true);
      }

      // Start appropriate API call
      setTimeout(() => {
        console.log("Auto-starting with prompt:", prompt);
        if (mode === "search") {
          fetchSearchResponse(prompt);
        } else {
          fetchAIResponse(prompt);
        }
      }, 100);
    }
  }, []);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // ========== Message Actions ==========

  // Copy text to clipboard
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).catch(console.error);
  };

  // Toggle like status on message
  const handleLike = (messageId) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, liked: !msg.liked, disliked: false }
          : msg
      )
    );
  };

  // Toggle dislike status on message
  const handleDislike = (messageId) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, disliked: !msg.disliked, liked: false }
          : msg
      )
    );
  };

  // Share message via native share or copy
  const handleShare = (message) => {
    if (navigator.share) {
      navigator
        .share({
          title: "AI Response",
          text: message.content,
          url: window.location.href,
        })
        .catch(console.error);
    } else {
      handleCopy(message.content);
    }
  };

  // Copy code to clipboard with visual feedback
  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  // ========== HTML Preview Management ==========

  // Open HTML preview modal with code
  const runHtmlCode = (code, language = "html") => {
    let fullHtml = code;

    // Wrap incomplete HTML with boilerplate
    if (
      language === "html" &&
      !code.trim().toLowerCase().startsWith("<!doctype html>") &&
      !code.includes("<html>") &&
      !code.includes("<head>")
    ) {
      fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HTML Preview</title>
  <style>
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      line-height: 1.6;
      padding: 20px;
      max-width: 100%;
      margin: 0 auto;
      background-color: #f8f9fa;
    }
    .container { 
      max-width: 1200px; 
      margin: 0 auto; 
    }
  </style>
</head>
<body>
  <div class="container">
    ${code}
  </div>
</body>
</html>`;
    }

    setHtmlPreview({
      isOpen: true,
      content: fullHtml,
      title: "HTML Preview",
      activeTab: "Preview",
      viewportSize: "Desktop",
    });
  };

  // Close HTML preview modal
  const closeHtmlPreview = () => {
    setHtmlPreview((prev) => ({ ...prev, isOpen: false }));
  };

  // Download HTML content as file
  const downloadHtml = () => {
    const blob = new Blob([htmlPreview.content], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "preview.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Reload preview iframe
  const reloadPreview = () => {
    if (previewIframeRef.current) {
      previewIframeRef.current.contentWindow.location.reload();
    }
  };

  // ========== API Calls ==========

  // Fetch regular AI chat response with streaming
  const fetchAIResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      abortControllerRef.current = new AbortController();

      // Create temporary message placeholders
      const tempUserMessageId = `user-${Date.now()}`;
      const tempAiMessageId = `ai-${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        {
          id: tempUserMessageId,
          role: "user",
          content: userPrompt,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        {
          id: tempAiMessageId,
          role: "ai",
          content: "",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          streaming: true,
          isSearch: false,
        },
      ]);

      // Make streaming API request
      const response = await fetch(`${apiURL}/api/chatResponse`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          prompt: userPrompt,
          stream: true,
          model: selectedModel,
          userId: user ? user._id : null,
          sessionId: currentSessionId,
        }),
        signal: abortControllerRef.current.signal,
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

          setIsTyping(false);
          setError(limitMessage);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === tempAiMessageId
                ? {
                    ...msg,
                    content: limitMessage,
                    streaming: false,
                    isError: true,
                  }
                : msg
            )
          );
          return;
        }

        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("ReadableStream not supported in this browser.");
      }

      // Process streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullContent = "";
      let newSessionId = currentSessionId;

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            console.log("Stream completed");
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine || trimmedLine.startsWith(":")) continue;

            if (trimmedLine.startsWith("data: ")) {
              const dataString = trimmedLine.slice(6).trim();

              if (!dataString || dataString === "[DONE]") continue;

              try {
                const data = JSON.parse(dataString);

                // Handle session creation
                if (
                  data.type === "session" &&
                  data.sessionId &&
                  !currentSessionId
                ) {
                  newSessionId = data.sessionId;
                  setCurrentSessionId(data.sessionId);
                  window.history.replaceState(
                    null,
                    "",
                    `/chatbot/${data.sessionId}`
                  );
                }

                // Handle content streaming
                if (data.type === "content" && data.content) {
                  fullContent += data.content;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === tempAiMessageId
                        ? { ...msg, content: fullContent }
                        : msg
                    )
                  );
                }

                // Handle completion
                if (data.type === "done") {
                  setIsTyping(false);
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === tempAiMessageId
                        ? {
                            ...msg,
                            streaming: false,
                            model: selectedModel,
                            usage: data.usage,
                          }
                        : msg
                    )
                  );

                  if (newSessionId) {
                    loadSessionMessages(newSessionId);
                  }
                  return;
                }
              } catch (parseError) {
                console.error("Error parsing JSON:", parseError);
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      console.error("Failed to fetch AI response:", error);

      if (error.name === "AbortError") return;

      const errorMessage = error.message.includes("fetch")
        ? "Network error. Please check your connection and try again."
        : "Server is busy. Please try again later.";

      setError(errorMessage);
      setIsTyping(false);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.streaming
            ? {
                ...msg,
                content: errorMessage,
                streaming: false,
                isError: true,
              }
            : msg
        )
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  // Fetch web search response using Perplexity
  const fetchSearchResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      abortControllerRef.current = new AbortController();
      const tempUserMessageId = `user-${Date.now()}`;
      const tempAiMessageId = `ai-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: tempUserMessageId,
          role: "user",
          content: userPrompt,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        {
          id: tempAiMessageId,
          role: "ai",
          content: "",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          streaming: true,
          isSearch: true,
          sources: [],
          images: [],
          videos: [],
        },
      ]);
      const response = await fetch(`${apiURL}/api/web-search/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          query: userPrompt,
          userId: user ? user._id : null,
          sessionId: currentSessionId,
          model: "sonar",
        }),
        signal: abortControllerRef.current.signal,
      });
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let usageRef = null;
      let modelRef = null;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          if (payload === "[DONE]") {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAiMessageId
                  ? {
                      ...msg,
                      streaming: false,
                      model: modelRef,
                      usage: usageRef,
                    }
                  : msg
              )
            );
            setIsTyping(false);
            continue;
          }
          let dataObj = null;
          try {
            dataObj = JSON.parse(payload);
          } catch {
            continue;
          }
          if (dataObj.event === "session" && dataObj.sessionId) {
            setCurrentSessionId(dataObj.sessionId);
            window.history.replaceState(
              null,
              "",
              `/chatbot/${dataObj.sessionId}`
            );
            continue;
          }
          const choice = Array.isArray(dataObj.choices)
            ? dataObj.choices[0]
            : null;
          const delta = choice && choice.delta ? choice.delta : null;
          const contentDelta =
            delta && typeof delta.content === "string" ? delta.content : null;
          const fullMessage = choice && choice.message ? choice.message : null;
          const contentFull =
            fullMessage && typeof fullMessage.content === "string"
              ? fullMessage.content
              : null;
          const appendText =
            contentDelta ||
            contentFull ||
            (typeof dataObj.content === "string" ? dataObj.content : "");
          if (appendText) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAiMessageId
                  ? { ...msg, content: (msg.content || "") + appendText }
                  : msg
              )
            );
          }
          const citations =
            (fullMessage && fullMessage.citations) || dataObj.citations || [];
          if (Array.isArray(citations) && citations.length > 0) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAiMessageId
                  ? { ...msg, sources: citations }
                  : msg
              )
            );
          }
          if (Array.isArray(dataObj.images) && dataObj.images.length > 0) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAiMessageId
                  ? { ...msg, images: dataObj.images }
                  : msg
              )
            );
          }
          if (Array.isArray(dataObj.videos) && dataObj.videos.length > 0) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAiMessageId
                  ? { ...msg, videos: dataObj.videos }
                  : msg
              )
            );
          }
          if (dataObj.model) {
            modelRef = dataObj.model;
          }
          if (dataObj.usage) {
            usageRef = dataObj.usage;
          }
          if (dataObj.event === "done") {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempAiMessageId
                  ? {
                      ...msg,
                      streaming: false,
                      model: modelRef,
                      usage: usageRef,
                    }
                  : msg
              )
            );
            setIsTyping(false);
            if (currentSessionId) {
              setTimeout(() => {
                loadSessionMessages(currentSessionId);
              }, 500);
            }
          }
        }
      }
      setIsTyping(false);
    } catch (error) {
      if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
        return;
      }
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message.includes("network")
          ? "Network error. Please check your connection and try again."
          : "Search failed. Please try again later.";
      setError(errorMessage);
      setIsTyping(false);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.streaming
            ? { ...msg, content: errorMessage, streaming: false, isError: true }
            : msg
        )
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  // ========== User Input Handling ==========

  // Process user message and route to appropriate API
  const handleUserMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

    if (isTyping) {
      console.log("Already processing a message, please wait...");
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setShouldAutoScroll(true);
    setError(null);

    // Route to search or chat based on mode
    if (searchMode) {
      await fetchSearchResponse(userMessage);
    } else {
      await fetchAIResponse(userMessage);
    }
  };

  // Handle send button click
  const handleSend = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");

    setTimeout(() => {
      handleUserMessage(userMessage);
    }, 0);
  };

  // Handle Enter key press in textarea
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Stop ongoing AI response
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.streaming
            ? {
                ...msg,
                content: msg.content + "\n\n*Response stopped by user*",
                streaming: false,
              }
            : msg
        )
      );
    }
  };

  // Start new chat session
  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    setCurrentSessionId(null);
    setMessages([]);
    setError(null);
    setIsTyping(false);
    setShouldAutoScroll(true);
    navigate("/chatbot");
  };

  // Handle model selection
  const handleModelSelect = (modelId) => {
    setSelectedModel(modelId);
  };

  // ========== Markdown Components Configuration ==========

  const markdownComponents = {
    code: (props) => (
      <CodeBlock
        {...props}
        copiedCode={copiedCode}
        onCopy={copyToClipboard}
        onRun={runHtmlCode}
      />
    ),
    table: ({ node, ...props }) => (
      <div className="overflow-x-auto my-4">
        <table
          className="min-w-full border-collapse border border-gray-300 dark:border-gray-700"
          {...props}
        />
      </div>
    ),
    thead: ({ node, ...props }) => (
      <thead className="bg-gray-100 dark:bg-gray-800" {...props} />
    ),
    tbody: ({ node, ...props }) => (
      <tbody
        className="divide-y divide-gray-200 dark:divide-gray-700"
        {...props}
      />
    ),
    tr: ({ node, ...props }) => (
      <tr
        className="border-b border-gray-200 dark:border-gray-700"
        {...props}
      />
    ),
    th: ({ node, ...props }) => (
      <th
        className="px-4 py-2 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600"
        {...props}
      />
    ),
    td: ({ node, ...props }) => (
      <td
        className="px-4 py-2 text-sm text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600"
        {...props}
      />
    ),
  };

  // ========== Render ==========

  return (
    <>
      <AppSideBar defaultTab="chats" />
      <Helmet>
        <title>Chat Assistant - Devplex</title>
      </Helmet>

      {/* Modals */}
      {upgradeModalOpen && (
        <UpgradePopup
          isOpen={upgradeModalOpen}
          onClose={() => setUpgradeModalOpen(false)}
          button="model"
        />
      )}

      <HtmlPreviewModal
        htmlPreview={htmlPreview}
        previewIframeRef={previewIframeRef}
        onClose={closeHtmlPreview}
        onDownload={downloadHtml}
        onReload={reloadPreview}
        onTabChange={(tab) =>
          setHtmlPreview((prev) => ({ ...prev, activeTab: tab }))
        }
        onViewportChange={(size) =>
          setHtmlPreview((prev) => ({ ...prev, viewportSize: size }))
        }
      />

      {/* Main Chat Interface */}
      <div className="fixed w-full h-screen md:pl-20 lg:pl-0 bg-white dark:bg-black text-gray-800 dark:text-gray-200 overflow-hidden">
        <div className="flex flex-col flex-1 max-w-5xl mx-auto h-full overflow-hidden p-4">
          {/* Header */}
          <div className="flex items-center bg-gray-100 dark:bg-zinc-900 p-2 rounded-full justify-between mb-2">
            <button
              onClick={handleNewChat}
              className="flex items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full
                    text-gray-900 dark:text-zinc-300 font-medium
                   bg-gray-50 dark:bg-zinc-800 transition-all duration-200 hover:shadow-lg"
            >
              <CircleFadingPlus size={18} />
              <span className="hidden sm:inline">New Chat</span>
            </button>

            <div className="flex items-center gap-2">
              <TokenCounter />
              <DropdownMenu username={user?.name} />
            </div>
          </div>

          {error && (
            <div className="mb-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm dark:border-orange-900/40 dark:bg-orange-900/30 dark:text-orange-200">
              <div className="flex items-start gap-3">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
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

          {/* Messages Area */}
          <main
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent p-3 md:p-4 space-y-4 md:space-y-6 bg-white dark:bg-black"
          >
            {/* Empty State */}
            {messages.length === 0 && (
              <EmptyState
                searchMode={searchMode}
                isTyping={isTyping}
                onSuggestionClick={setInput}
              />
            )}

            {/* Message List */}
            {messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  } items-start gap-3 md:gap-4`}
                >
                  {/* Avatar */}
                  <MessageAvatar role={msg.role} user={user} />

                  <div
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    {/* Sources (shown first for search results) */}
                    {msg.role === "ai" &&
                      msg.isSearch &&
                      msg.sources &&
                      msg.sources.length > 0 && (
                        <div className="mb-3 w-full">
                          <SourceSlider sources={msg.sources} />
                        </div>
                      )}

                    {/* Message Content */}
                    <div
                      className={`max-w-lg md:max-w-2xl lg:max-w-4xl rounded-xl ${
                        msg.role === "user"
                          ? "bg-white px-4 py-3 md:px-8 md:py-3 dark:bg-zinc-800 shadow-sm"
                          : msg.isError
                          ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50"
                          : "bg-transparent"
                      } backdrop-blur-sm`}
                    >
                      {msg.role === "ai" ? (
                        <div
                          className={`prose prose-invert max-w-none text-sm md:text-base ${
                            msg.isError
                              ? "text-red-700 dark:text-red-300"
                              : "text-gray-800 dark:text-gray-200"
                          }`}
                        >
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={markdownComponents}
                          >
                            {msg.content || ""}
                          </ReactMarkdown>

                          {/* Search Result Images */}
                          <SearchImages
                            images={msg.isSearch ? msg.images : null}
                          />
                        </div>
                      ) : (
                        <div className="whitespace-pre-line text-sm md:text-base text-gray-900 dark:text-gray-100">
                          {msg.content}
                        </div>
                      )}
                    </div>

                    {/* Model Badge and Usage Info */}
                    {msg.role === "ai" && msg.model && !msg.streaming && (
                      <div className="flex  items-center  gap-2 mt-3 text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center justify-center gap-1">
                          <FaCircleCheck className="w-4 h-4 text-green-500 dark:text-emerald-300 shrink-0" />
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            Completed
                          </p>
                        </div>
                        |
                        <ModelBadge modelId={msg.model} />
                        |
                        <TokenUsageBadge usage={msg.usage} />
                      </div>
                    )}

                    {/* Message Actions */}
                    <MessageActions
                      message={msg}
                      isTyping={isTyping}
                      onCopy={handleCopy}
                      onLike={handleLike}
                      onDislike={handleDislike}
                      onShare={handleShare}
                    />

                    {/* Typing Indicator */}
                    {isTyping &&
                      idx === messages.length - 1 &&
                      msg.role === "ai" &&
                      msg.streaming && (
                        <div className="mt-2">
                          <TypingIndicator searchMode={searchMode} />
                        </div>
                      )}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator for New Messages */}
            {isTyping &&
              messages.length > 0 &&
              messages[messages.length - 1].role === "user" && (
                <div className="flex justify-start">
                  <div className="flex max-w-[85%] flex-row items-start gap-3 md:gap-4">
                    <div className="flex-shrink-0 mt-1 rounded-2xl p-1.5 md:p-2 bg-gray-100 dark:bg-gray-800">
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl">
                        <Logo />
                      </div>
                    </div>
                    <div className="px-4 py-3 md:px-5 md:py-4 rounded-2xl bg-transparent backdrop-blur-sm">
                      <TypingIndicator searchMode={false} />
                    </div>
                  </div>
                </div>
              )}

            {/* Scroll to Bottom Button */}
            {!shouldAutoScroll && messages.length > 0 && (
              <div className="absolute bottom-20 md:bottom-34 left-[50%]">
                <button
                  onClick={scrollToBottom}
                  className="p-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
                  title="Scroll to bottom"
                >
                  <ArrowDown size={20} />
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </main>

          {/* Input Area */}
          <div className="p-2 md:px-8 md:py-4 bg-white shadow-lg dark:bg-zinc-900 w-full rounded-3xl">
            <div className="flex gap-2 items-center">
              <textarea
                ref={(el) => {
                  inputRef.current = el;
                  textareaRef.current = el;
                }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                className="w-full relative p-2 md:p-0 resize-none focus:outline-none text-sm md:text-base text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all"
                placeholder={
                  isTyping
                    ? searchMode
                      ? "Searching the web..."
                      : "AI is responding..."
                    : searchMode
                    ? "Search the web..."
                    : "Ask anything..."
                }
                style={{
                  minHeight: isMobile ? "48px" : "56px",
                  maxHeight: "200px",
                }}
                disabled={isTyping}
              />
            </div>

            <div className="flex mt-2 items-center justify-between gap-3">
              {/* Left Side Controls */}
              <div className="flex items-center gap-2">
                {/* File Attachment */}
                <motion.label
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
                >
                  <Paperclip
                    size={18}
                    className="text-gray-600 -rotate-45 dark:text-zinc-300"
                  />
                  <input type="file" className="hidden" ref={fileInputRef} />
                </motion.label>

                {/* Search Mode Toggle */}
                <button
                  onClick={() => setSearchMode(!searchMode)}
                  className={`flex cursor-pointer items-center gap-2 appearance-none text-sm px-4 py-3 shadow-lg rounded-full font-medium transition-all duration-200 ${
                    searchMode
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-zinc-300 hover:shadow-lg"
                  }`}
                  title={
                    searchMode ? "Switch to AI Chat" : "Switch to Web Search"
                  }
                >
                  <Globe size={18} />
                  <span className="hidden sm:inline">Search</span>
                </button>

                {/* Model Selector */}
                <ModelSelectorDropdown
                  agent={searchMode ? "search" : "chat"}
                  onModelSelect={handleModelSelect}
                  onUpgradeRequest={() => setUpgradeModalOpen(true)}
                />
              </div>

              {/* Right Side Controls */}
              <div className="flex items-center gap-3 md:gap-4">
                <div className="flex items-center">
                  {isTyping ? (
                    <button
                      onClick={handleStop}
                      className="flex items-center shadow-lg gap-2 px-3 py-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-full transition-colors text-sm"
                    >
                      <CircleStop size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={handleSend}
                      disabled={!input.trim()}
                      className={`flex text-sm shadow-lg md:text-base items-center gap-2 px-5 py-3 md:px-5 md:py-3 rounded-full transition-colors ${
                        input.trim()
                          ? "bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2] cursor-pointer text-white"
                          : "bg-gray-200 dark:bg-zinc-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                      }`}
                    >
                      <ArrowUpFromDot
                        className="rotate-90"
                        size={isMobile ? 16 : 20}
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
