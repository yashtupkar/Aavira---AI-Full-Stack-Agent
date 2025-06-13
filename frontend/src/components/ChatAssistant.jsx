import { useState, useRef, useEffect } from "react";
import {
  SendHorizontal,
  Settings,
  Paperclip,
  Smile,
  RefreshCw,
  Trash2,
  Copy,
  Check,
  Bot,
  User,
  Menu,
  X,
} from "lucide-react";
import AppSideBar from "./globalComponents/AppSideBar";
import { useLocation } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import Layout from "../layout/layout";

export default function ChatAssistant() {
  const location = useLocation();
  const { prompt } = location.state || {};
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showSidebar, setShowSidebar] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const promptHandled = useRef(false);
  const textareaRef = useRef(null);

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 200);
      textarea.style.height = `${newHeight}px`;
    }
  }, [input]);

  // Check for mobile view
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setShowSidebar(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handle incoming prompts
  useEffect(() => {
    if (prompt && !promptHandled.current) {
      promptHandled.current = true;
      handleUserMessage(prompt);
    }
  }, [prompt]);

  // Fetch AI response
  const fetchAIResponse = async (userPrompt) => {
    try {
      setIsTyping(true);
      const response = await axios.post(
        `${apiURL}/api/chatResponse`,
        { prompt: userPrompt },
        { timeout: 30000 }
      );

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      return response.data.ai.content;
    } catch (error) {
      console.error("Failed to fetch AI response:", error.message);
      setError("Sorry, I'm having trouble connecting. Please try again.");
      return "I encountered an error processing your request. Please try again.";
    } finally {
      setIsTyping(false);
    }
  };

  // Handle user message
  const handleUserMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    const aiMessage = await fetchAIResponse(userMessage);

    setMessages((prev) => [
      ...prev,
      {
        role: "ai",
        content: aiMessage,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setInput("");
    handleUserMessage(userMessage);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "ai",
        content: "Hello! How can I assist you today?",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setError(null);
    setShowSettings(false);
  };

  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  // Custom components for markdown rendering
  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const language = match ? match[1] : "";
      const code = String(children).replace(/\n$/, "");

      if (inline) {
        return (
          <code className="bg-black px-1.5 py-0.5 rounded-md text-sm font-mono">
            {children}
          </code>
        );
      }

      return (
        <div className="relative  rounded-lg overflow-hidden my-4 border border-gray-800 group">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-2 bg-black border-b border-gray-800">
            <span className="text-xs font-mono text-gray-400 break-words">
              {language || "code"}
            </span>
            <button
              onClick={() => copyToClipboard(code, code)}
              className="p-1.5 cursor-pointer rounded-md hover:bg-gray-900 text-gray-400 hover:text-white transition-colors self-start sm:self-auto"
              title="Copy code"
              aria-label="Copy code"
            >
              {copiedCode === code ? (
                <Check size={16} className="text-green-400" />
              ) : (
                <Copy size={16} />
              )}
            </button>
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
                fontSize: "0.8rem", // slightly smaller for better fit on mobile
                minWidth: "100%", // updated for better responsiveness
              }}
              wrapLongLines={true}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        </div>
      );
    },
  };

  return (
    <Layout>
      <div className="fixed w-full  h-[92vh] md:pl-20 lg:pl-0 bg-black text-gray-200 overflow-hidden">
        <div className="flex flex-col  flex-1 max-w-6xl mx-auto h-full overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between p-3 md:p-4 border-b border-gray-900 bg-gray-950 backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                Devplex Assistant
              </h1>
            </div>
            <div className="flex items-center space-x-1 md:space-x-2">
              <button
                onClick={clearChat}
                className="p-1.5 md:p-2 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-gray-200 transition-colors"
                title="New chat"
              >
                <RefreshCw size={isMobile ? 18 : 20} />
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-1.5 md:p-2 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-gray-200 transition-colors"
                title="Settings"
              >
                <Settings size={isMobile ? 18 : 20} />
              </button>
            </div>
          </header>

          {/* Settings panel */}
          {showSettings && (
            <div className="p-3 md:p-4 bg-gray-950 border-b border-gray-900">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                <button
                  onClick={clearChat}
                  className="flex items-center justify-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-lg bg-red-950 hover:bg-red-900 transition-colors text-red-300 hover:text-white"
                >
                  <Trash2 size={18} /> Clear Chat
                </button>
                <div className="text-xs text-gray-500 text-center md:text-right">
                  Model: Gemini-1.5-pro • Temperature: 0.7
                </div>
              </div>
            </div>
          )}

          {/* Messages area */}
          <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent p-2 md:p-4 space-y-4 md:space-y-6 bg-black">
            {error && (
              <div className="p-3 rounded-lg bg-red-950 border border-red-900 text-red-200 mb-4 flex items-center">
                <div className="flex-1 text-sm md:text-base">{error}</div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-white"
                >
                  ×
                </button>
              </div>
            )}

            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                <img
                  src="/assets/logo.png"
                  alt="Devplex AI Logo"
                  className="h-6 md:h-8 w-auto"
                />
                <h2 className="text-lg md:text-xl font-medium mb-2">
                  How can I help you today?
                </h2>
                <p className="max-w-md text-sm md:text-base px-4">
                  Ask me anything about coding, debugging, or tech concepts.
                </p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`flex max-w-[95%] sm:max-w-[90%] md:max-w-[85%] ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  } items-start gap-2 md:gap-3`}
                >
                  <div
                    className={`flex-shrink-0 mt-1 rounded-full p-1.5 md:p-2 ${
                      msg.role === "user"
                        ? "bg-blue-900/30 text-blue-400"
                        : "bg-purple-900/30 text-purple-400"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <User size={isMobile ? 16 : 18} />
                    ) : (
                      <img
                        src="/assets/logo.png"
                        alt="Devplex AI Logo"
                        className="h-6 md:h-8 w-auto"
                      />
                    )}
                  </div>
                  <div
                    className={`px-3 py-2 md:px-4 md:py-3 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-blue-950 border border-blue-900 shadow-md"
                        : "bg-gray-950 border border-gray-900 shadow-md"
                    }`}
                  >
                    {msg.role === "ai" ? (
                      <div className="prose prose-invert max-w-none text-sm md:text-base text-gray-200">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={components}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-line text-sm md:text-base text-gray-100">
                        {msg.content}
                      </div>
                    )}
                    <div
                      className={`text-xs mt-1 md:mt-1.5 ${
                        msg.role === "user"
                          ? "text-blue-400/70"
                          : "text-gray-600"
                      }`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex max-w-[85%] flex-row items-start gap-2 md:gap-3">
                  <div className="flex-shrink-0 mt-1 rounded-full p-1.5 md:p-2 bg-purple-900/30 text-purple-400">
                    <img
                      src="/assets/logo.png"
                      alt="Devplex AI Logo"
                      className="h-6 md:h-8 w-auto"
                    />
                  </div>
                  <div className="px-3 py-2 md:px-4 md:py-3 rounded-2xl bg-gray-950 border border-gray-900">
                    <div className="flex space-x-2">
                      <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-600 rounded-full animate-bounce"></div>
                      <div
                        className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <div
                        className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gray-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.4s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </main>

          {/* Input area */}
          <div className="p-2 md:p-4 border-t border-gray-900 bg-gray-950 backdrop-blur-sm">
            <div className="relative flex gap-2 items-center">
              <textarea
                ref={(el) => {
                  inputRef.current = el;
                  textareaRef.current = el;
                }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                className="w-full rounded-xl pl-3 pr-10 md:pl-4 md:pr-12 py-2 md:py-3 resize-none focus:outline-none bg-black border border-gray-800 text-sm md:text-base text-white placeholder-gray-600 focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30 transition-all"
                placeholder="Ask anything..."
                style={{
                  minHeight: isMobile ? "48px" : "56px",
                  maxHeight: "200px",
                }}
                disabled={isTyping}
              />
              <div className="absolute right-1.5 md:right-2 bottom-2 md:bottom-3 flex items-center space-x-1">
                <button className="p-1 md:p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-gray-900 transition-colors">
                  <Smile size={isMobile ? 18 : 20} />
                </button>
                {!isMobile && (
                  <button className="p-1.5 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-gray-900 transition-colors">
                    <Paperclip size={20} />
                  </button>
                )}
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className={`p-1.5 md:p-2 rounded-lg transition-colors ${
                    input.trim() && !isTyping
                      ? "bg-blue-700 hover:bg-blue-600 text-white"
                      : "bg-gray-900 text-gray-600 cursor-not-allowed"
                  }`}
                >
                  <SendHorizontal size={isMobile ? 18 : 20} />
                </button>
              </div>
            </div>
            <div className="text-xs text-center text-gray-400 mt-1 md:mt-2">
              {isTyping
                ? "Assistant is typing..."
                : "Devplex Assistant may produce inaccurate information"}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
