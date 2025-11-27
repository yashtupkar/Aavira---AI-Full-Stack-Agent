

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import { SiAmazon, SiNetflix, SiYoutube } from "react-icons/si";

import {
  AlertCircleIcon,
  ArrowUpFromDot,
  BicepsFlexed,
  ChevronDown,
  Codesandbox,
  CopyCheck,
  GraduationCap,
  icons,
  LayoutList,
  Loader,
  Loader2,
  MessagesSquare,
  Paperclip,
  SlidersHorizontal,
  TextSearch,
  WandSparkles,
  Wrench,
  X,
} from "lucide-react";

import HeroBottom from "./heroBottom";
import WaitingScreen from "../WaitingScreen";
import ModelSelectorDropdown from "../globalComponents/modelSelectorDropdown";
import TemplateSelector from "../globalComponents/TemplateSelector";
import AdvancedsettingPanel from "../modals/AdvancedSettingPannel";
import UpgradePopup from "../modals/UpgradePopup";
import Galaxy from "../../ReactBits/GalaxyBackground";
import GradientBlinds from "../../ReactBits/GradientBlinds";
import RotatingText from "../../ReactBits/RotatingText";
import { FaSpotify } from "react-icons/fa6";
import InfiniteScrollPrompts from "./InfiniteScrollPrompts";
import ColorBends from "../../ReactBits/ColorBends";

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
  const [success, setSuccess] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // UI state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [showLimitExceedAlert, setShowLimitExceedAlert] = useState(false);
  const [isAdvancedSettingPannelOpen, setIsAdvancedSettingPannelOpen] =
    useState(false);
  const [placeholder, setPlaceholder] = useState("");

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

  const tabs = [
    {
      id: "builder",
      label: "Builder",
      icon: <Codesandbox size={18} />,
      tooltip:
        "Build with AI: Create stunning websites using intelligent design suggestions",
    },
    {
      id: "search",
      label: "Search",
      icon: <TextSearch size={18} />,
      tooltip:
        "AI Search: Find anything instantly with smart content discovery",
    },
    {
      id: "cloner",
      label: "Cloner",
      icon: <CopyCheck size={18} />,
      tooltip:
        "Website Cloner - Import and replicate any website from URL with AI enhancement",
    },
    {
      id: "chat",
      label: "Chat",
      icon: <MessagesSquare size={18} />,
      tooltip:
        "AI Expert: Debug code, fix issues, and get instant answers to any web development question",
    },
  ];

  const templates = [
    "Full Stack Template",
    "Basic Template",
    "API Template",
    "Frontend Template",
  ];

  const devKeywords = [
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

  // Handlers
  const handleModelSelect = (modelId) => {
    setSelectedModel(modelId);
  };

  const handleTemplateSelect = (templateId) => {
    setSelectedTemplate(templateId);
  };

  const enhancePrompt = async () => {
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
  };

  // const handleGenerate = async () => {
  //   if (!user) {
  //     navigate("/login");
  //     return;
  //   }

  //   if (activeTab === "chat") {
  //     if (!prompt.trim()) {
  //       setError("Please enter a message.");
  //       return;
  //     }

  //     // Simply navigate to chatbot with the prompt
  //     // The backend will automatically create a session when we call /api/chatResponse
  //     navigate("/chatbot", {
  //       state: {
  //         prompt: prompt.trim(),
  //         autoStart: true,
  //         userId: user._id,
  //       }
  //     });
  //     return;
  //   }
  //   if (redirectToJoinWaitlist) {
  //     navigate("/join-waitlist");
  //     return;
  //   }

  //   if (!prompt.trim()) {
  //     setError("Please describe your idea.");
  //     return;
  //   }

  //   // Check if developer mode is off or prompt doesn't match dev keywords
  //   const isDevPrompt = devKeywords.some((keyword) =>
  //     prompt.toLowerCase().includes(keyword)
  //   );

  //   if (!isDeveloperMode || !isDevPrompt) {
  //     setShowChatModal(true);
  //     setTimeout(() => {
  //       setShowChatModal(false);
  //       navigate("/chatbot", { state: { prompt } });
  //     }, 2000);
  //     return;
  //   }

  //   // Generate code
  //   setError("");
  //   setLoading(true);
  //   setProgress(0);
  //   setStatus("loading");
  //   setIsModalOpen(true);

  //   try {
  //     const response = await axios.post(
  //       `${apiURL}/api/generate`,
  //       { userId: user._id, prompt },
  //       {
  //         headers: {
  //           Authorization: `Bearer ${localStorage.getItem("token")}`,
  //           "Content-Type": "application/json",
  //         },
  //         onDownloadProgress: (progressEvent) => {
  //           const percentCompleted = Math.round(
  //             (progressEvent.loaded * 100) / progressEvent.total
  //           );
  //           setProgress(percentCompleted);
  //         },
  //       }
  //     );

  //     if (response.data.sessionId) {
  //       setStatus("success");
  //       setProgress(100);
  //       setPrompt("");

  //       setTimeout(() => {
  //         setIsModalOpen(false);
  //         navigate(`/workspace/${response.data.sessionId}`);
  //       }, 1000);
  //     } else {
  //       throw new Error("Failed to start session.");
  //     }
  //   } catch (error) {
  //     console.error("Error starting chat:", error);
  //     setStatus("error");
  //     setError("Something went wrong. Please try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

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
  const getDefaultErrorMessage = (tab) => {
    const errorMessages = {
      chat: "Please enter a message.",
      builder: "Please describe your idea.",
      search: "Please enter a search query.",
      cloner: "Please enter a URL or repository to clone.",
    };

    return errorMessages[tab] || "Please provide input.";
  };

  const handleFileUpload = async (file) => {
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
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type.startsWith("image/")) {
        handleFileUpload(file);
      } else {
        alert("Please select an image file");
      }
      e.target.value = null;
    }
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setUploadedFileUrl(null);
  };

  const closeLimitAlert = () => {
    setShowLimitExceedAlert(false);
  };

  const handlePromptExample = (examplePrompt) => {
    setPrompt(examplePrompt);
  };

  // Effects
  useEffect(() => {
    if (!error && !success) return;

    const timer = setTimeout(() => {
      setError(null);
      setSuccess(null);
    }, 2000);

    return () => clearTimeout(timer);
  }, [error, success]);

  useEffect(() => {
    const placeholderTexts = [
      "a management app...",
      "an Admin Dashboard for...",
      "a customer portal to...",
      "a task tracking system...",
      "a user analytics page...",
    ];

    let currentIndex = 0;
    let currentText = "";
    let i = 0;
    let isWaiting = false;

    const typeWriter = () => {
      if (isWaiting) return;

      if (i < placeholderTexts[currentIndex].length) {
        currentText += placeholderTexts[currentIndex][i];
        setPlaceholder(currentText);
        i++;
      } else {
        isWaiting = true;
        setTimeout(() => {
          currentIndex = (currentIndex + 1) % placeholderTexts.length;
          currentText = "";
          i = 0;
          isWaiting = false;
        }, 2000);
      }
    };

    const interval = setInterval(typeWriter, 130);
    return () => clearInterval(interval);
  }, []);

  // Infinit Prompts Scroller
  const promptExamples = [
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
    // Add more prompts as needed
    {
      icon: SiAmazon,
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
  ];

  return (
    <>
      {upgradeModalOpen && (
        <UpgradePopup
          isOpen={upgradeModalOpen}
          onClose={() => setUpgradeModalOpen(false)}
          button="model"
        />
      )}

      <div className="relative overflow-hidden min-h-screen h-full flex flex-col items-center justify-center text-center px-2 sm:px-6 text-gray-900 dark:text-white">
        {/* Animated background elements - lowest z-index */}
        <div className="absolute w-full h-screen z-0">
               <Galaxy />
                            <div className="absolute inset-0 bg-black/30"></div>
      
        </div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="w-fit py-1 pl-1 pr-2 mb-4 mt-20 z-20 rounded-xl border border-gray-300 dark:border-zinc-600 flex items-center gap-2 text-sm"
        >
          <div className="w-fit py-1 px-2 bg-indigo-500 rounded-lg border border-gray-300 dark:border-zinc-600 flex items-center gap-2 text-xs">
            <span className="w-2 h-2  text-gray-600 rounded-full bg-green-500 animate-pulse"></span>
            We're Live
          </div>
          <RotatingText
            texts={[
              "Create Your First Website Now",
              "Start Building in Minutes",
              "Deploy Your App Today",
              "Launch Something Great",
            ]}
            mainClassName="font-medium text-xs md:text-sm overflow-hidden"
            staggerFrom={"last"}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-120%" }}
            staggerDuration={0.025}
            splitLevelClassName="overflow-hidden"
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            rotationInterval={2500}
          />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            type: "spring",
            stiffness: 100,
            damping: 10,
            delay: 0.3,
          }}
          className="text-4xl md:text-6xl mb-3 md:mb-6 bg-gradient-to-r z-10 from-white to-gray-200 bg-clip-text text-transparent"
        >
          Build faster, Launch smarter.
        </motion.h1>

        {/* Tabs Navigation - higher z-index */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex bg-white/70 dark:bg-zinc-900/80 mb-2 backdrop-blur-sm rounded-full border border-zinc-800 p-1 shadow-lg z-20"
        >
          {tabs.map((tab) => (
            <div key={tab.id} className="relative group">
              <button
                onClick={() => {
                  setPrompt(""), setActiveTab(tab.id);
                }}
                className={`relative px-4 py-2 rounded-full cursor-pointer text-sm font-medium transition-all duration-300 ease-out ${
                  activeTab === tab.id
                    ? "text-gray-900"
                    : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-400"
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-indigo-500 rounded-full shadow-sm"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 35,
                      mass: 0.8,
                    }}
                  />
                )}

                <span
                  className={`relative z-10 flex ${
                    activeTab === tab.id && "text-white"
                  } items-center gap-2`}
                >
                  <span className="text-base ">{tab.icon}</span>
                  <span className="hidden md:block">{tab.label}</span>
                </span>
              </button>

              {/* Tooltip - highest z-index */}
              <div className="absolute w-max max-w-xs z-50 flex flex-wrap bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 dark:bg-zinc-700 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-normal text-center">
                {tab.tooltip}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-zinc-700"></div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Limit Alert */}
        {showLimitExceedAlert && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.5, ease: "backOut" }}
            className="mt-4 flex text-xs md:text-sm mb-1 justify-between p-2 items-center w-full bg-yellow-100/70 dark:bg-yellow-900/40 backdrop-blur-sm max-w-xl border border-yellow-400 dark:border-yellow-600 text-yellow-800 dark:text-yellow-600 rounded-md relative z-40 hover:border-gray-400 dark:hover:border-gray-600 transition-all"
          >
            <span className="flex gap-2 items-center">
              <AlertCircleIcon /> You've reached your limit!
              <span className="hidden md:block">Please upgrade.</span>
            </span>
            <div className="flex gap-2 items-center text-gray-800 dark:text-white">
              <p
                onClick={() => navigate("/pricing")}
                className="text-gray-800 flex gap-1 dark:text-white underline cursor-pointer"
              >
                Upgrade <span className="hidden md:block">Plan</span>
              </p>
              <div onClick={closeLimitAlert} className="cursor-pointer">
                <X size={16} />
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Input Box */}
        {activeTab === "cloner" ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.7, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center w-full max-w-full sm:max-w-xl md:max-w-3xl bg-white/70 dark:bg-zinc-900/80 backdrop-blur-sm border border-gray-300 dark:border-zinc-800 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-2 relative z-20 transition-all"
          >
            {/* URL Input Field with HTTPS Badge */}
            <div className="relative w-full h-32 flex items-start md:px-5 p-2 md:py-4">
              <div
                className={`absolute left-5 flex text-sm items-center text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-zinc-800 bg-white dark:bg-zinc-800 md:px-3 py-1 px-2 md:py-2 rounded-lg md:rounded-xl md:text-base transition-all duration-300 ${
                  prompt.startsWith("https://") ? "opacity-100" : "opacity-50"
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
                className={`w-full text-sm md:text-base pl-24 pr-5 py-3 bg-transparent border-none focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white text-md transition-all rounded-2xl ${
                  isPromptEnhancing ? "animate-pulse" : ""
                }`}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between p-1.5 md:p-3 items-center w-full rounded-b-2xl">
              <div className="flex gap-2">
                {activeTab === "builder" && (
                  <TemplateSelector
                    selectedTemplate={selectedTemplate}
                    onTemplateSelect={handleTemplateSelect}
                  />
                )}
                <ModelSelectorDropdown
                  agent={activeTab === "chat" ? "chat" : "code"}
                  onModelSelect={handleModelSelect}
                  onUpgradeRequest={() => setUpgradeModalOpen(true)}
                />
              </div>

              <div className="flex gap-2 items-center">
                {/* Settings Button with Tooltip */}
                <div className="relative group">
                  <motion.label
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() =>
                      setIsAdvancedSettingPannelOpen(
                        !isAdvancedSettingPannelOpen
                      )
                    }
                    className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-90 transition-all"
                  >
                    <SlidersHorizontal
                      size={18}
                      className="text-gray-600 dark:text-zinc-300"
                    />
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
                    className={`px-5 py-3 text-sm cursor-pointer font-medium ${
                      prompt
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
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.7, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center w-full max-w-full sm:max-w-xl md:max-w-3xl bg-white/70 dark:bg-zinc-900/80 backdrop-blur-sm border border-gray-300 dark:border-zinc-800 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl md:mx-2 relative z-20 transition-all"
          >
            {/* Image Preview */}
            {(isLoading || previewUrl) && (
              <div className="bg-gray-100 dark:bg-black/50 w-full rounded-2xl md:rounded-3xl p-4 h-fit">
                {isLoading ? (
                  <div className="w-20 h-20 md:w-28 md:h-28 bg-gray-200 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                    <Loader
                      size={26}
                      className="animate-spin text-gray-600 dark:text-white"
                    />
                  </div>
                ) : (
                  previewUrl && (
                    <div className="cursor-pointer relative w-20 h-20 md:w-28 md:h-28 bg-gray-200 dark:bg-gray-800 rounded-xl mr-auto">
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
                  ? `Ask anything to Devplex...`
                  : activeTab === "search"
                  ? `Search anything...`
                  : `Ask Devplex to create ${placeholder}`
              }
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!loading) handleGenerate();
                }
              }}
              className={`w-full h-26 text-sm md:text-base md:h-32 ${
                isPromptEnhancing ? "animate-pulse" : ""
              } p-3 md:px-5 md:py-4  bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white resize-none focus:border-gray-300 dark:focus:border-gray-700 transition-all scrollbar-custom`}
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
                    className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-45 transition-all"
                  >
                    <Paperclip
                      size={18}
                      className="text-gray-600 -rotate-45 dark:text-zinc-300"
                    />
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
                  onModelSelect={handleModelSelect}
                  onUpgradeRequest={() => setUpgradeModalOpen(true)}
                />
              </div>

              <div className="flex gap-2 items-center">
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
                      className={`p-3 text-sm shadow-lg transition-all rounded-full flex items-center gap-2
                ${
                  !prompt
                    ? "bg-transparent text-gray-400 shadow-none"
                    : isPromptEnhancing
                    ? "bg-gradient-to-r from-indigo-500 cursor-pointer via-purple-500 to-pink-500 text-white"
                    : "bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 cursor-pointer dark:hover:bg-zinc-700/50 hover:rotate-12"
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
                          <Loader2 size={18} className="text-white" />
                        </motion.div>
                      ) : (
                        <WandSparkles
                          size={18}
                          className={`${
                            !prompt
                              ? "text-gray-400"
                              : "text-gray-600 dark:text-zinc-300"
                          }`}
                        />
                      )}
                    </motion.div>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
                      {isPromptEnhancing
                        ? "Enhancing prompt..."
                        : "Enhance prompt"}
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
                        !isAdvancedSettingPannelOpen
                      )
                    }
                    className="p-3 text-sm cursor-pointer shadow-lg rounded-full flex items-center gap-2 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700/50 hover:rotate-90 transition-all"
                  >
                    <SlidersHorizontal
                      size={18}
                      className="text-gray-600 dark:text-zinc-300"
                    />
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
                    className={`px-5 py-3 text-sm cursor-pointer font-medium ${
                      prompt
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
        )}

        <AdvancedsettingPanel
          isOpen={isAdvancedSettingPannelOpen}
          onClose={() => setIsAdvancedSettingPannelOpen(false)}
        />

        {/* Example Prompts */}
        <div className="flex w-4xl rounded-full flex-wrap items-center mt-6 mb-6 justify-center gap-3 z-20">
          <InfiniteScrollPrompts
            prompts={promptExamples}
            onClick={handlePromptExample}
          />
        </div>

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

        {/* Hero Bottom Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6, ease: "easeOut" }}
          className="w-full px-2 relative z-20"
        >
          <HeroBottom />
        </motion.div>

        {/* Glow Effects - lowest z-index */}
      </div>

      {/* Waiting Screen Modal */}
      {isModalOpen && (
        <WaitingScreen
          isOpen={isModalOpen}
          progress={progress}
          status={status}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
};

export default Hero;
