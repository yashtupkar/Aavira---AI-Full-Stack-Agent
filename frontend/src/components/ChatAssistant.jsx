import { useState, useRef, useEffect } from "react";
import {
  SendHorizontal,
  Settings,
  PaperclipIcon,
  Smile,
  RefreshCw,
  Trash2,
} from "lucide-react";
import AppSideBar from "./AppSideBar";
import { useLocation } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ChatAssistant() {
  const location = useLocation();
  const { prompt } = location.state || {};
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const promptHandled = useRef(false);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handle incoming prompts from other components
  useEffect(() => {
    if (prompt && !promptHandled.current) {
      promptHandled.current = true;
      handleUserMessage(prompt);
    }
  }, [prompt]);

  // Function to fetch AI response from API
  const fetchAIResponse = async (userPrompt) => {
    try {
      const response = await axios.post(
        `${apiURL}/api/chatResponse`,
        { prompt: userPrompt }
      );

      if (response.data.error) {
        console.error("Error:", response.data.error);
        return "";
      }

      // Assuming the response format is correct
      return response.data.ai.content;
    } catch (error) {
      console.error("Failed to fetch AI response:", error.message);
      return "Sorry, I couldn't process your request.";
    }
  };

  // Handle user message and get AI response
  const handleUserMessage = async (userMessage) => {
    // Add user message
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    // Get AI response
    setIsTyping(true);
    const aiMessage = await fetchAIResponse(userMessage);

    // Add AI response
    setIsTyping(false);
    setMessages((prev) => [...prev, { role: "ai", content: aiMessage }]);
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
    setMessages([{ role: "ai", content: "Chat cleared. How can I help you?" }]);
    setError(null);
  };

  return (
    <>
      <AppSideBar />
      <div className="fixed inset-0 flex justify-center items-center bg-black">
        <div className="flex flex-col w-full max-w-4xl h-full lg:h-5/6 lg:max-h-1000 lg:rounded-xl shadow-xl overflow-hidden bg-zinc-900 text-zinc-100">
          <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-black">
            <h1 className="text-xl font-bold text-white">Devplex Assistant</h1>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <Settings size={20} />
            </button>
          </div>

          {/* Settings panel */}
          {showSettings && (
            <div className="p-4 bg-zinc-950 border-b border-zinc-800">
              <div className="flex justify-between items-center">
                <button
                  onClick={clearChat}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-900 hover:bg-red-800 transition-colors"
                >
                  <Trash2 size={16} /> Clear Chat
                </button>
                <button
                  className="flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
                  onClick={clearChat}
                >
                  <RefreshCw size={16} /> New Chat
                </button>
              </div>
            </div>
          )}

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 h-[60vh] p-4 space-y-4 bg-black">
            {error && (
              <div className="max-w-full px-4 py-3 rounded-lg bg-red-900 text-white mb-4">
                {error}
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] px-4 py-3 rounded-2xl ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-green-500 to-blue-500 w-fit self-end ml-auto shadow-md"
                    : "bg-zinc-800 w-fit self-start mr-auto border border-zinc-700 shadow-md"
                }`}
              >
                {msg.role === "assistant" ? (
                  <ReactMarkdown
                    className="prose prose-invert text-white max-w-none"
                    remarkPlugins={[remarkGfm]}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  <div className="whitespace-pre-line">{msg.content}</div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="max-w-[85%] px-4 py-3 rounded-2xl bg-zinc-800 self-start mr-auto border border-zinc-700 shadow-md">
                <div className="flex space-x-2">
                  <div className="h-2 w-2 bg-zinc-500 rounded-full animate-bounce"></div>
                  <div
                    className="h-2 w-2 bg-zinc-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="h-2 w-2 bg-zinc-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="p-4 border-t border-zinc-800 bg-black">
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
                <PaperclipIcon size={20} />
              </button>
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  className="w-full rounded-xl p-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-zinc-800 text-white placeholder-zinc-500"
                  placeholder="Type your message..."
                  style={{
                    height: "auto",
                    minHeight: "46px",
                    maxHeight: "150px",
                  }}
                  disabled={isTyping}
                />
                <button
                  onClick={handleSend}
                  className={`absolute right-2 bottom-3 p-2 rounded-lg transition-colors ${
                    input.trim() && !isTyping
                      ? "bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white"
                      : "bg-zinc-700 text-zinc-500"
                  }`}
                  disabled={!input.trim() || isTyping}
                >
                  <SendHorizontal size={18} />
                </button>
              </div>
              <button className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
                <Smile size={20} />
              </button>
            </div>
            <div className="text-xs text-zinc-600 mt-2 text-center">
              Press Enter to send, Shift+Enter for new line
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
