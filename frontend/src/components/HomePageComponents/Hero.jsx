import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import { FaAmazon, FaSpotify } from "react-icons/fa6";
import { SiNetflix, SiYoutube } from "react-icons/si";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  AlertCircleIcon,
  ArrowUp,
  BicepsFlexed,
  Codesandbox,
  CopyCheck,
  LayoutList,
  Loader,
  Loader2,
  MessagesSquare,
  Paperclip,
  Plus,
  SlidersHorizontal,
  TextSearch,
  WandSparkles,
  X,
} from "lucide-react";

import ModelSelectorDropdown from "../globalComponents/modelSelectorDropdown";
import TemplateSelector from "../globalComponents/TemplateSelector";
import AdvancedsettingPanel from "../modals/AdvancedSettingPannel";
import UpgradePopup from "../modals/UpgradePopup";
import RotatingText from "../../ReactBits/RotatingText";
import LetterGlitch from "../../ReactBits/LetterGlitch";
import BRAND from "../../config/brand";

const HeroBottom = lazy(() => import("./heroBottom"));
const InfiniteScrollPrompts = lazy(() => import("./InfiniteScrollPrompts"));
const RecentProjects = lazy(() => import("./RecentProjects"));

const DEV_KEYWORDS = [
  "website",
  "web app",
  "web",
  "ui",
  "make",
  "react",
  "node",
  "code",
  "api",
  "html",
  "css",
  "javascript",
  "frontend",
  "backend",
  "database",
  "project",
  "developer",
  "app",
  "develop",
  "create",
];

const PLACEHOLDER_TEXTS = [
  "a management app...",
  "an Admin Dashboard for...",
  "a customer portal to...",
  "a task tracking system...",
  "a user analytics page...",
];

const PROMPT_ERROR_MESSAGES = {
  chat: "Please enter a message.",
  builder: "Please describe your idea.",
  search: "Please enter a search query.",
  cloner: "Please enter a URL or repository to clone.",
};

function useHeroPlaceholder() {
  const [placeholder, setPlaceholder] = useState("");

  useEffect(() => {
    let frameId;
    let lastTime = 0;
    let currentIndex = 0;
    let currentText = "";
    let charIndex = 0;
    let waiting = false;
    let waitStart = 0;

    const step = (timestamp) => {
      if (!lastTime) {
        lastTime = timestamp;
      }

      if (waiting) {
        if (timestamp - waitStart >= 2000) {
          waiting = false;
          currentIndex = (currentIndex + 1) % PLACEHOLDER_TEXTS.length;
          currentText = "";
          charIndex = 0;
        }
      } else if (timestamp - lastTime >= 130) {
        const text = PLACEHOLDER_TEXTS[currentIndex];
        if (charIndex < text.length) {
          currentText += text[charIndex];
          charIndex += 1;
          setPlaceholder(currentText);
          lastTime = timestamp;
        } else {
          waiting = true;
          waitStart = timestamp;
        }
      }

      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return placeholder;
}

function usePromptExamples(setActiveTab, handlePromptExample) {
  return useMemo(
    () => [
      {
        icon: SiNetflix,
        colors: "text-red-500",
        hoverGradient: "from-red-500/10 to-red-500/10",
        text: "Clone Netflix",
        prompt: "https://netflix.com/in/",
        onClick: () => {
          setActiveTab("cloner");
          handlePromptExample("https://netflix.com/in/");
        },
      },
      {
        icon: LayoutList,
        colors: "text-teal-500 ",
        hoverGradient: "from-green-500/10 to-teal-500/10",
        text: "Develop a SaaS platform to manage tasks",
        prompt:
          "Build a SaaS platform to manage tasks with real-time collaboration, role-based permissions, and analytics dashboard.",
        onClick: () => {
          setActiveTab("builder");
          handlePromptExample(
            "Build a SaaS platform to manage tasks with real-time collaboration, role-based permissions, and analytics dashboard."
          );
        },
      },
      {
        icon: FaSpotify,
        colors: "text-green-500",
        hoverGradient: "from-green-500/10 to-green-500/10",
        text: "Clone Spotify",
        prompt: "https://open.spotify.com",
        onClick: () => {
          setActiveTab("cloner");
          handlePromptExample("https://open.spotify.com");
        },
      },
      {
        icon: BicepsFlexed,
        colors: "text-orange-500",
        hoverGradient: "from-orange-500/10 to-red-500/10",
        text: "Create fitness app to track workouts",
        prompt:
          "Design and develop a fitness app to track workouts, monitor progress, suggest AI-driven routines, and integrate with wearables.",
        onClick: () => {
          setActiveTab("builder");
          handlePromptExample(
            "Design and develop a fitness app to track workouts, monitor progress, suggest AI-driven routines, and integrate with wearables."
          );
        },
      },
      {
        icon: FaAmazon,
        colors: "text-orange-500",
        hoverGradient: "from-orange-500/10 to-orange-500/10",
        text: "Clone Amazon",
        prompt: "https://amazon.com",
        onClick: () => {
          setActiveTab("cloner");
          handlePromptExample("https://amazon.com");
        },
      },
      {
        icon: SiYoutube,
        colors: "text-red-600",
        hoverGradient: "from-red-600/10 to-red-600/10",
        text: "Clone YouTube",
        prompt: "https://youtube.com",
        onClick: () => {
          setActiveTab("cloner");
          handlePromptExample("https://youtube.com");
        },
      },
    ],
    [handlePromptExample, setActiveTab]
  );
}

class HeroErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    console.error("Hero error boundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
          Something went wrong. Please try again later.
        </div>
      );
    }

    return this.props.children;
  }
}

HeroErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
  onError: PropTypes.func,
};

const Hero = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const fileInputRef = useRef(null);

  // State management
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPromptEnhancing, setIsPromptEnhancing] = useState(false);
  const [error, setError] = useState("");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // UI state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [showLimitExceedAlert, setShowLimitExceedAlert] = useState(false);
  const [isAdvancedSettingPannelOpen, setIsAdvancedSettingPannelOpen] =
    useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // File upload state
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Settings state
  const [isDeveloperMode, setIsDeveloperMode] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState("frontend");
  const [selectedModel, setSelectedModel] = useState(null);
  const [redirectToJoinWaitlist, setRedirectToJoinWaitlist] = useState(false);

  //active tab state
  const [activeTab, setActiveTab] = useState("builder");

  const placeholder = useHeroPlaceholder();

  const tabs = [
    {
      id: "builder",
      label: "Builder",
      icon: <Codesandbox size={16} />,
      tooltip:
        "Build with AI: Create stunning websites using intelligent design suggestions",
    },
    {
      id: "search",
      label: "Search",
      icon: <TextSearch size={16} />,
      tooltip:
        "AI Search: Find anything instantly with smart content discovery",
    },
    {
      id: "cloner",
      label: "Cloner",
      icon: <CopyCheck size={16} />,
      tooltip:
        "Website Cloner - Import and replicate any website from URL with AI enhancement",
    },
    {
      id: "chat",
      label: "Chat",
      icon: <MessagesSquare size={16} />,
      tooltip:
        "AI Expert: Debug code, fix issues, and get instant answers to any web development question",
    },
  ];

  const devKeywords = DEV_KEYWORDS;

  // Handlers
  const handleModelSelect = useCallback(
    (modelId) => {
      if (activeTab === "search") return;
      setSelectedModel(modelId);
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem("selectedModel", modelId);
      }
    },
    [activeTab]
  );

  useEffect(() => {
    const stored =
      typeof window !== "undefined" && window.localStorage
        ? window.localStorage.getItem("selectedModel")
        : null;
    if (stored) setSelectedModel(stored);
  }, []);

  const handleTemplateSelect = useCallback((templateId) => {
    setSelectedTemplate(templateId);
  }, []);

  const enhancePrompt = useCallback(async () => {
    try {
      setIsPromptEnhancing(true);
      const response = await axios.post(`${apiURL}/api/prompt/enhance-prompt`, {
        prompt,
      });

      if (response.data.enhancedPrompt) {
        setPrompt(response.data.enhancedPrompt);
        toast.success("Prompt enhanced!");
      } else {
        toast.error("Failed to enhance prompt.");
      }
    } catch (error) {
      console.error("Error enhancing prompt:", error);
      toast.error("Failed to enhance prompt.");
    } finally {
      setIsPromptEnhancing(false);
    }
  }, [apiURL, prompt]);

  const handleGenerate = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    // Common validation for prompts
    if (!prompt.trim()) {
      setError(getDefaultErrorMessage(activeTab));
      return;
    }

    switch (activeTab) {
      case "chat":
        handleChatTab();
        break;

      case "builder":
        handleBuilderTab();
        break;

      case "search":
        handleSearchTab();
        break;

      case "cloner":
        handleClonerTab();
        break;

      default:
        console.warn(`Unknown tab: ${activeTab}`);
        setError("Invalid tab selected.");
        break;
    }
  };

  // Helper functions for each tab
  const handleChatTab = () => {
    // Simply navigate to chatbot with the prompt
    // The backend will automatically create a session when we call /api/chatResponse
    navigate("/chatbot", {
      state: {
        prompt: prompt.trim(),
        autoStart: true,
        userId: user._id,
      },
    });
  };

  const handleSearchTab = () => {
    // Add search-specific logic here
    console.log("Search tab functionality");
    // Example: navigate to search results page
    navigate("/chatbot", {
      state: {
        prompt: prompt.trim(),
        userId: user._id,
        mode: "search",
        autoStart: true, // Ensure this is set for search mode
      },
    });
  };

  const handleBuilderTab = () => {
    if (redirectToJoinWaitlist) {
      navigate("/join-waitlist");
      return;
    }

    // Check if developer mode is off or prompt doesn't match dev keywords
    const isDevPrompt = devKeywords.some((keyword) =>
      prompt.toLowerCase().includes(keyword)
    );

    if (!isDeveloperMode || !isDevPrompt) {
      setShowChatModal(true);
      setTimeout(() => {
        setShowChatModal(false);
        navigate("/chatbot", { state: { prompt } });
      }, 2000);
      return;
    }

    // Generate code
    generateCode();
  };

  const handleClonerTab = async () => {
    setError("");
    setLoading(true);

    const urlToClone = prompt?.trim();
    if (!urlToClone) {
      setError(getDefaultErrorMessage("cloner"));
      setLoading(false);
      return;
    }

    const modelToUse = selectedModel || "anthropic/claude-3.7-sonnet";

    try {
      const response = await axios.post(
        `${apiURL}/api/web/create-clone-session`,
        {
          userId: user._id,
          url: urlToClone,
          model: modelToUse,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.sessionId) {
        setPrompt("");
        navigate(`/workspace/${response.data.sessionId}`, {
          state: {
            autoGenerate: true,
            generationMode: "web-cloner",
            prompt: `Clone website: ${urlToClone}`,
            url: urlToClone,
            model: modelToUse,
          },
        });
      } else {
        throw new Error("Failed to create clone session.");
      }
    } catch (error) {
      console.error("Error creating clone session:", error);
      setError(
        error.response?.data?.error ||
        error.response?.data?.details ||
        error.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const generateCode = async () => {
    setError("");
    setLoading(true);

    // Get selected model or use default for code generation
    const modelToUse = selectedModel || "anthropic/claude-3.7-sonnet";

    try {
      const response = await axios.post(
        `${apiURL}/api/create-fullstack-session`,
        {
          userId: user._id,
          prompt,
          model: modelToUse,
          templateType: selectedTemplate || "frontend",
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.sessionId) {
        const currentPrompt = prompt;
        setPrompt("");

        // Redirect immediately without showing waiting screen
        navigate(`/workspace/${response.data.sessionId}`, {
          state: {
            prompt: currentPrompt,
            model: modelToUse,
            autoGenerate: true,
            generationMode: "builder",
            templateType: selectedTemplate || "frontend",
          },
        });
      } else {
        throw new Error("Failed to create session.");
      }
    } catch (error) {
      console.error("Error creating session:", error);
      setError(
        error.response?.data?.error ||
        error.response?.data?.details ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Helper function for error messages
  const getDefaultErrorMessage = (tab) =>
    PROMPT_ERROR_MESSAGES[tab] || "Please provide input.";

  const handleFileUpload = useCallback(
    async (file) => {
      try {
        const localPreviewUrl = URL.createObjectURL(file);
        setIsLoading(true);

        setTimeout(() => {
          setPreviewUrl(localPreviewUrl);
          setIsLoading(false);
        }, 1000);

        const formData = new FormData();
        formData.append("file", file);
        const res = await axios.post(`${apiURL}/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        setUploadedFileUrl(res.data.fileUrl);
      } catch (err) {
        console.error("Upload error:", err);
        setIsLoading(false);
      }
    },
    [apiURL]
  );

  const handleInputChange = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (file) {
        if (file.type.startsWith("image/")) {
          handleFileUpload(file);
        } else {
          alert("Please select an image file");
        }
        e.target.value = null;
      }
    },
    [handleFileUpload]
  );

  const handleRemoveImage = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setUploadedFileUrl(null);
  }, [previewUrl]);

  const closeLimitAlert = useCallback(() => {
    setShowLimitExceedAlert(false);
  }, []);

  const handlePromptExample = useCallback((examplePrompt) => {
    setPrompt(examplePrompt);
  }, []);

  // Effects
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => {
      setError(null);
    }, 2000);
    return () => clearTimeout(timer);
  }, [error]);

  const promptExamples = usePromptExamples(setActiveTab, handlePromptExample);

  return (
    <>
      {upgradeModalOpen && (
        <UpgradePopup
          isOpen={upgradeModalOpen}
          onClose={() => setUpgradeModalOpen(false)}
          button="model"
        />
      )}

      <div className="relative overflow-hidden min-h-screen bg-black flex flex-col items-center text-center text-white">
        {/* Full-page LetterGlitch Backdrop behind Hero + Recent Projects */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <LetterGlitch
            glitchColors={["#ffffff", "#61dca3"]}
            glitchAmount={0.5}
            speed={1}
            flow={0.5}
            clickEffect="tear"
            baseColor="#ffffff"
            fontSize={14}
            spacing={0.6}
            density={0.9}
            baseOpacity={0.16}
            smooth
            edgeFade={0}
            centerFade={0}
            interactive
            cursorRadius={140}
            intro
            lightMode={false}
          />
        </div>

        {/* Hero Stage (76vh so Recent Projects peeks into the bottom of the first screen) */}
        <section className="relative w-full min-h-[76vh] flex flex-col items-center justify-center px-3 sm:px-6 pt-20 pb-10 z-10">
          {/* Monospace Status Pill */}
          {/* <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="w-fit px-3.5 py-1.5 mb-6 z-20 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-xs text-zinc-300 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <RotatingText
              texts={[
                "Create Your First Website Now",
                "Start Building in Minutes",
                "Deploy Your App Today",
                "Launch Something Great",
              ]}
              mainClassName="font-mono text-xs overflow-hidden text-zinc-300"
              staggerFrom={"last"}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-120%" }}
              staggerDuration={0.025}
              splitLevelClassName="overflow-hidden"
              transition={{ type: "spring", damping: 30, stiffness: 400 }}
              rotationInterval={2500}
            />
          </motion.div> */}
        {/* Brand Logo */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-4 z-10 flex items-center justify-center"
        >
          <img
            src={BRAND.logoPath}
            alt={`${BRAND.name} Logo`}
            className="w-11 h-9 object-contain"
          />
        </motion.div>

        {/* Title */}
        <motion.h1
          style={{ fontFamily: "'Syne', sans-serif" }}
          className="max-w-3xl mx-auto px-2 text-center sm:whitespace-nowrap text-xl sm:text-3xl md:text-[34px] font-semibold tracking-[-0.03em] leading-tight mb-4 sm:mb-5 text-white z-10"
        >
          Let&apos;s build something,{" "}
          {user?.name?.trim()?.split(/\s+/)[0]
            ? `${user.name.trim().split(/\s+/)[0]}`
            : "great..."}
        </motion.h1>

    

        {/* Main Input Box */}
        {activeTab === "cloner" ? (
          <motion.div
            className="flex flex-col items-center w-full max-w-full sm:max-w-xl md:max-w-2xl bg-[#272726] border border-white/10 rounded-2xl sm:rounded-[26px] shadow-2xl md:mx-2 relative z-20 transition-all"
          >
            {/* URL Input Field with HTTPS Badge */}
            <div className="w-full min-h-[76px] sm:min-h-[96px] flex items-center gap-2 px-3 sm:px-5 py-3">
              <div
                className={`shrink-0 flex text-xs sm:text-sm items-center text-white bg-zinc-900 backdrop-blur-sm border border-zinc-700 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg transition-all duration-300 ${
                  prompt.startsWith("https://") ? "opacity-100" : "opacity-60"
                }`}
              >
                https://
              </div>

              <input
                type="text"
                placeholder="example.com"
                value={prompt.replace(/^https?:\/\//, "")}
                onChange={(e) => {
                  let value = e.target.value.trim();
                  if (!value.startsWith("https://")) {
                    value = "https://" + value;
                  }
                  setPrompt(value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!loading) handleGenerate();
                  }
                }}
                className="flex-1 min-w-0 text-sm py-2 bg-transparent border-none focus:outline-none placeholder-zinc-400 text-white transition-all"
              />
            </div>

            {/* Mobile Clean Action Bar (< sm) */}
            <div className="flex sm:hidden items-center justify-between px-3 pb-3 pt-1 w-full">
              <div className="relative flex items-center gap-2" ref={mobileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                  aria-label="More options"
                  className="h-9 w-9 rounded-full flex items-center justify-center bg-[#1f1f1e] border border-zinc-700/70 text-zinc-200 hover:text-white transition-colors cursor-pointer"
                >
                  <Plus size={16} className={`transition-transform duration-200 ${isMobileMenuOpen ? "rotate-45" : ""}`} />
                </button>

                {isMobileMenuOpen && (
                  <div className="absolute bottom-full left-0 mb-2 w-[min(260px,calc(100vw-2.5rem))] rounded-2xl bg-[#1f1f1e] border border-zinc-700/70 shadow-2xl p-2.5 z-50 text-left space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-zinc-400">Model</span>
                      <ModelSelectorDropdown
                        agent={activeTab === "chat" ? "chat" : "code"}
                        onModelSelect={handleModelSelect}
                        theme="dark"
                        onUpgradeRequest={() => setUpgradeModalOpen(true)}
                        selectedModel={selectedModel}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsAdvancedSettingPannelOpen(!isAdvancedSettingPannelOpen);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-200 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <SlidersHorizontal size={14} />
                        Advanced Settings
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <motion.button
                onClick={handleGenerate}
                disabled={loading}
                whileTap={!loading ? { scale: 0.97 } : {}}
                className={`h-9 ${
                  loading ? "px-3.5" : "w-9"
                } text-xs cursor-pointer font-medium ${
                  prompt
                    ? "bg-white text-zinc-950 hover:bg-zinc-200"
                    : "bg-[#1f1f1e] border border-zinc-700/70 text-zinc-400"
                } rounded-full shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5`}
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Stop</span>
                  </>
                ) : (
                  <ArrowUp size={16} />
                )}
              </motion.button>
            </div>

            {/* Desktop Action Buttons (>= sm) */}
            <div className="hidden sm:flex flex-wrap justify-between gap-2 px-3.5 pb-3 pt-1 items-center w-full rounded-b-2xl">
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                {activeTab === "builder" && (
                  <TemplateSelector
                    selectedTemplate={selectedTemplate}
                    onTemplateSelect={handleTemplateSelect}
                    theme="light"
                  />
                )}
                <ModelSelectorDropdown
                  agent={activeTab === "chat" ? "chat" : "code"}
                  onModelSelect={handleModelSelect}
                  theme="dark"
                  onUpgradeRequest={() => setUpgradeModalOpen(true)}
                  selectedModel={selectedModel}
                />
              </div>

              <div className="flex gap-1.5 sm:gap-2 items-center shrink-0 ml-auto">
                {/* Settings Button with Tooltip */}
                <div className="relative group">
                  <motion.label
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      setIsAdvancedSettingPannelOpen(
                        !isAdvancedSettingPannelOpen,
                      )
                    }
                    className="h-8 w-8 text-sm cursor-pointer rounded-full flex items-center justify-center bg-[#262625] border border-zinc-700/60 text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors"
                  >
                    <SlidersHorizontal size={14} />
                  </motion.label>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                    Advanced Settings
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                  </div>
                </div>

                {/* Generate Button with Tooltip */}
                <div className="relative group">
                  <motion.button
                    onClick={handleGenerate}
                    disabled={loading}
                    whileHover={!loading ? { scale: 1.03 } : {}}
                    whileTap={!loading ? { scale: 0.97 } : {}}
                    className={`h-8 ${
                      loading ? "px-3.5" : "w-8"
                    } text-xs cursor-pointer font-medium ${
                      prompt
                        ? "bg-white text-zinc-950 hover:bg-zinc-200"
                        : "bg-[#262625] border border-zinc-700/60 text-zinc-400"
                    } rounded-full shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5`}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <ArrowUp size={15} />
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
        ) : (
          <motion.div
            className="flex flex-col items-center w-full max-w-full sm:max-w-xl md:max-w-2xl bg-[#272726] border border-white/10 rounded-2xl sm:rounded-[26px] shadow-2xl md:mx-2 relative z-20 transition-all"
          >
            {/* Image Preview */}
            {(isLoading || previewUrl) && (
              <div className="bg-gradient-to-br from-black/50 to-black/10 backdrop-blur-lg border border-white/10 w-full rounded-2xl md:rounded-3xl p-4 h-fit">
                {isLoading ? (
                  <div className="w-20 h-20 md:w-28 md:h-28 bg-gray-200 rounded-xl flex items-center justify-center">
                    <Loader size={26} className="animate-spin text-gray-600" />
                  </div>
                ) : (
                  previewUrl && (
                    <div className="cursor-pointer relative w-20 h-20 md:w-28 md:h-28 bg-gray-200 rounded-xl mr-auto">
                      <img
                        onClick={() => setIsPreviewOpen(true)}
                        src={uploadedFileUrl || previewUrl}
                        alt="Selected preview"
                        className="w-full h-full rounded-lg object-cover"
                      />
                      <button
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 cursor-pointer bg-gray-500 text-white rounded-full p-1"
                        aria-label="Remove image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )
                )}
              </div>
            )}

            {/* Textarea */}
            <textarea
              type="text"
              placeholder={
                activeTab === "chat"
                  ? `Ask ${BRAND.name} anything...`
                  : activeTab === "search"
                    ? `Search anything...`
                    : `Ask ${BRAND.name} to create ${placeholder}`
              }
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!loading) handleGenerate();
                }
              }}
              className={`w-full h-24 sm:h-28 text-sm ${
                isPromptEnhancing ? "animate-pulse" : ""
              } p-3 sm:p-4 md:px-5 md:py-4 bg-transparent focus:outline-none placeholder-zinc-400 text-white resize-none transition-all scrollbar-custom`}
              autoFocus
            />

            {/* Mobile Clean Action Bar (< sm) */}
            <div className="flex sm:hidden items-center justify-between px-3 pb-3 pt-1 w-full">
              <div className="relative flex items-center gap-2" ref={mobileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                  aria-label="More options"
                  className="h-9 w-9 rounded-full flex items-center justify-center bg-[#1f1f1e] border border-zinc-700/70 text-zinc-200 hover:text-white transition-colors cursor-pointer"
                >
                  <Plus size={16} className={`transition-transform duration-200 ${isMobileMenuOpen ? "rotate-45" : ""}`} />
                </button>

                {activeTab !== "chat" && activeTab !== "search" && (
                  <button
                    type="button"
                    onClick={prompt ? enhancePrompt : undefined}
                    disabled={!prompt || isPromptEnhancing}
                    aria-label="Optimize prompt"
                    className={`h-9 w-9 rounded-full flex items-center justify-center transition-colors ${
                      !prompt
                        ? "text-zinc-500"
                        : isPromptEnhancing
                          ? "bg-emerald-500 text-white cursor-pointer"
                          : "text-zinc-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    }`}
                  >
                    {isPromptEnhancing ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <WandSparkles size={15} />
                    )}
                  </button>
                )}

                {isMobileMenuOpen && (
                  <div className="absolute bottom-full left-0 mb-2 w-[min(265px,calc(100vw-2.5rem))] rounded-2xl bg-[#1f1f1e] border border-zinc-700/70 shadow-2xl p-2.5 z-50 text-left space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        fileInputRef.current?.click();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-200 cursor-pointer"
                    >
                      <Paperclip size={14} />
                      <span>Attach files</span>
                    </button>

                    {activeTab === "builder" && (
                      <div className="flex items-center justify-between gap-2 px-1">
                        <span className="text-xs text-zinc-400">Template</span>
                        <TemplateSelector
                          selectedTemplate={selectedTemplate}
                          onTemplateSelect={handleTemplateSelect}
                          theme="dark"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="text-xs text-zinc-400">Model</span>
                      <ModelSelectorDropdown
                        agent={
                          activeTab === "chat"
                            ? "chat"
                            : activeTab === "search"
                              ? "search"
                              : "code"
                        }
                        theme="dark"
                        onModelSelect={handleModelSelect}
                        onUpgradeRequest={() => setUpgradeModalOpen(true)}
                        selectedModel={selectedModel}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsAdvancedSettingPannelOpen(!isAdvancedSettingPannelOpen);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-200 cursor-pointer"
                    >
                      <SlidersHorizontal size={14} />
                      <span>Advanced Settings</span>
                    </button>
                  </div>
                )}
              </div>

              <motion.button
                onClick={handleGenerate}
                disabled={loading}
                whileTap={!loading ? { scale: 0.97 } : {}}
                className={`h-9 ${
                  loading ? "px-3.5" : "w-9"
                } text-xs cursor-pointer font-medium ${
                  prompt
                    ? "bg-white text-zinc-950 hover:bg-zinc-200"
                    : "bg-[#1f1f1e] border border-zinc-700/70 text-zinc-400"
                } rounded-full shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5`}
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Stop</span>
                  </>
                ) : (
                  <ArrowUp size={16} />
                )}
              </motion.button>
            </div>

            {/* Desktop Action Buttons (>= sm) */}
            <div className="hidden sm:flex flex-wrap justify-between gap-2 px-3.5 pb-3 pt-1 items-center w-full">
              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-wrap">
                {/* Attach File Button with Tooltip */}
                <div className="relative group">
                  <motion.label
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="h-8 w-8 text-sm cursor-pointer rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Paperclip size={14} />
                    <input
                      type="file"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleInputChange}
                    />
                  </motion.label>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                    Attach files
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                  </div>
                </div>

                {activeTab === "builder" && (
                  <TemplateSelector
                    selectedTemplate={selectedTemplate}
                    onTemplateSelect={handleTemplateSelect}
                    theme="dark"
                  />
                )}
                <ModelSelectorDropdown
                  agent={
                    activeTab === "chat"
                      ? "chat"
                      : activeTab === "search"
                        ? "search"
                        : "code"
                  }
                  theme="dark"
                  onModelSelect={handleModelSelect}
                  onUpgradeRequest={() => setUpgradeModalOpen(true)}
                  selectedModel={selectedModel}
                />
              </div>

              <div className="flex gap-1.5 sm:gap-2 items-center shrink-0 ml-auto">
                {/* Enhance Button with Tooltip */}
                {activeTab === "chat" || activeTab === "search" ? (
                  ""
                ) : (
                  <div className="relative group">
                    <motion.div
                      whileHover={prompt ? { scale: 1.05 } : {}}
                      onClick={prompt ? enhancePrompt : undefined}
                      animate={isPromptEnhancing ? { scale: [1, 1.3, 1] } : {}}
                      transition={{
                        duration: 1,
                        repeat: isPromptEnhancing ? Infinity : 0,
                        ease: "easeInOut",
                      }}
                      className={`h-8 w-8 text-sm transition-colors rounded-full flex items-center justify-center
                ${
                  !prompt
                    ? "bg-transparent text-zinc-500"
                    : isPromptEnhancing
                      ? "bg-emerald-500 cursor-pointer text-white"
                      : "bg-[#262625] border border-zinc-700/60 text-zinc-300 hover:text-white hover:border-zinc-600 cursor-pointer"
                }`}
                    >
                      {isPromptEnhancing ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        >
                          <Loader2 size={14} className="text-gray-300" />
                        </motion.div>
                      ) : (
                        <WandSparkles size={14} className={`text-white`} />
                      )}
                    </motion.div>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                      {isPromptEnhancing
                        ? "Optimizing prompt..."
                        : "Optimize your prompt"}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                    </div>
                  </div>
                )}

                {/* Settings Button with Tooltip */}
                <div className="relative group">
                  <motion.label
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() =>
                      setIsAdvancedSettingPannelOpen(
                        !isAdvancedSettingPannelOpen,
                      )
                    }
                    className="h-8 w-8 text-sm cursor-pointer rounded-full flex items-center justify-center bg-[#262625] border border-zinc-700/60 text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors"
                  >
                    <SlidersHorizontal size={14} />
                  </motion.label>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                    Advanced Settings
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
                  </div>
                </div>

                {/* Generate Button with Tooltip */}
                <div className="relative group">
                  <motion.button
                    onClick={handleGenerate}
                    disabled={loading}
                    whileHover={!loading ? { scale: 1.03 } : {}}
                    whileTap={!loading ? { scale: 0.97 } : {}}
                    className={`h-8 ${
                      loading ? "px-3.5" : "w-8"
                    } text-xs cursor-pointer font-medium ${
                      prompt
                        ? "bg-white text-zinc-950 hover:bg-zinc-200"
                        : "bg-[#262625] border border-zinc-700/60 text-zinc-400"
                    } rounded-full shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5`}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <ArrowUp size={15} />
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
        )}

        <AdvancedsettingPanel
          isOpen={isAdvancedSettingPannelOpen}
          onClose={() => setIsAdvancedSettingPannelOpen(false)}
        />

        {/* Limit Alert */}
        {showLimitExceedAlert && (
          <motion.div
            className="mt-3 flex text-xs justify-between px-3 py-2 items-center w-full bg-amber-950/60 backdrop-blur-sm max-w-xl border border-amber-700/60 text-amber-200 rounded-xl relative z-40"
          >
            <span className="flex gap-2 items-center">
              <AlertCircleIcon size={14} /> You've reached your limit!
              <span className="hidden md:block">Please upgrade.</span>
            </span>
            <div className="flex gap-2 items-center text-white">
              <p
                onClick={() => navigate("/pricing")}
                className="underline cursor-pointer"
              >
                Upgrade
              </p>
              <div onClick={closeLimitAlert} className="cursor-pointer">
                <X size={14} />
              </div>
            </div>
          </motion.div>
        )}

        {/* Bottom Mode Pills (below input box) */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 w-full max-w-xl px-1 z-20">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <div key={tab.id} className="relative group">
                <button
                  type="button"
                  onClick={() => {
                    setPrompt("");
                    setActiveTab(tab.id);
                  }}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-full cursor-pointer text-[11px] sm:text-xs font-medium border transition-colors flex items-center gap-1.5 backdrop-blur-md ${
                    isActive
                      ? "bg-[#272726] border-white/20 text-white shadow-sm"
                      : "bg-[#191918]/85 border-white/10 text-zinc-300 hover:text-white hover:border-white/20"
                  }`}
                >
                  <span className="text-xs">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              </div>
            );
          })}
        </div>
        </section>

        {/* Image Preview Modal - highest z-index for modal */}
        {isPreviewOpen && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center">
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="cursor-pointer absolute top-4 right-4 bg-gray-800 text-white rounded-full p-2 z-60"
            >
              <X size={18} />
            </button>
            <img
              src={uploadedFileUrl || previewUrl}
              alt="Full preview"
              className="max-w-[80%] max-h-[70vh] rounded-xl shadow-lg z-50"
            />
          </div>
        )}

        <div className="w-full px-3 sm:px-6 pb-16 -mt-4 relative z-20">
          <Suspense fallback={<div className="h-24" />}>
          {user ? (
            <RecentProjects />
          ) : (
            <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-6 pt-2">
              {/* Example Prompts Marquee */}
              <div className="w-full overflow-hidden">
                <InfiniteScrollPrompts
                  prompts={promptExamples}
                  onClick={handlePromptExample}
                />
              </div>

              {/* Hero Bottom Social Proof */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.45, ease: "easeOut" }}
                className="w-full flex justify-center relative z-20"
              >
                <HeroBottom />
              </motion.div>
            </div>
          )}
          </Suspense>
        </div>

        {/* Glow Effects - lowest z-index */}
      </div>
    </>
  );
};

export default Hero;
