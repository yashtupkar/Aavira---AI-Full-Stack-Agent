import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import axios from "axios";

import {
  AlertCircle,
  AlertCircleIcon,
  BicepsFlexed,
  CheckCircle,
  ChevronRight,
  CircleStop,
  Cross,
  Figma,
  GraduationCap,
  HelpCircle,
  Image,
  LayoutList,
  Link,
  Loader,
  Loader2,
  MessageCircle,
  Paperclip,
  Send,
  SendHorizontal,
  Sparkle,
  Sparkles,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";


import toast from "react-hot-toast";
import HeroBottom from "./heroBottom";
import { v4 as uuidv4 } from "uuid";
import WaitingScreen from "../WaitingScreen";
const Hero = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState();
  const [isPromptEnhancing, setIsPromptEnhancing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isDeveloperMode, setIsDeveloperMode] = useState(true);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idel");
  const fileInputRef = useRef(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showlimitExceedAlert, setShowLimitExceedAlert] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [redirectToJoinWaitlist, setRedirectToJoinWaitlist] = useState(false); 

  const [placeholder, setPlaceholder] = useState("");

 
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);

  const enhancePrompt = async () => {
    try {
      setIsPromptEnhancing(true);
      const response = await axios.post(`${apiURL}/api/prompt/enhance-prompt`, {
        prompt,
      });
      if (response.data.enhancedPrompt) {
        setPrompt(response.data.enhancedPrompt);
        setIsPromptEnhancing(false);
        toast.success("Prompt enhanced!");
      } else {
        toast.error("Failed to enhance prompt.");
        setIsPromptEnhancing(false);
      }
    } catch (error) {
      console.error("Error enhancing prompt:", error);
      setIsPromptEnhancing(false);
    }
  };



  // const handleGenerate = async () => {
  //   if (!user) {
  //     navigate("/login");
  //     return;
  //   }

  //   // Redirect to waitlist if flag is true
  //   if (redirectToJoinWaitlist) {
  //     navigate("/join-waitlist");
  //     return;
  //   }

  //   if (!prompt.trim()) {
  //     setError("Please describe your idea.");
  //     return;
  //   }

  //   // Developer mode OFF → always redirect to chatbot
  //   if (!isDeveloperMode) {
  //     setShowChatModal(true);
  //     setTimeout(() => {
  //       setShowChatModal(false);
  //       navigate("/chatbot", { state: { prompt } });
  //     }, 2000);
  //     return;
  //   }

  //   // Developer mode ON → check for keywords
  //   const devKeywords = [
  //     "website",
  //     "web app",
  //     "web",
  //     "ui",
  //     "make",
  //     "react",
  //     "node",
  //     "code",
  //     "api",
  //     "html",
  //     "css",
  //     "javascript",
  //     "frontend",
  //     "backend",
  //     "database",
  //     "project",
  //     "developer",
  //     "app",
  //     "develop",
  //     "create",
  //   ];

  //   const isDevPrompt = devKeywords.some((keyword) =>
  //     prompt.toLowerCase().includes(keyword)
  //   );

  //   // If NOT a dev prompt → redirect to chatbot
  //   if (!isDevPrompt) {
  //     setShowChatModal(true);
  //     setTimeout(() => {
  //       setShowChatModal(false);
  //       navigate("/chatbot", { state: { prompt } });
  //     }, 2000);
  //     return;
  //   }

  //   // Dev mode + matched keywords → generate code
  //   setError("");
  //   setLoading(true);
  //   setProgress(0);
  //   setStatus("loading");
  //   setIsModalOpen(true);

  //   try {
  //     const response = await axios.post(
  //       `${apiURL}/api/start-chat`,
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

  // Redirect to waitlist if flag is true
  if (redirectToJoinWaitlist) {
    navigate("/join-waitlist");
    return;
  }

  if (!prompt.trim()) {
    setError("Please describe your idea.");
    return;
  }

  // Developer mode OFF → always redirect to chatbot
  if (!isDeveloperMode) {
    setShowChatModal(true);
    setTimeout(() => {
      setShowChatModal(false);
      navigate("/chatbot", { state: { prompt } });
    }, 2000);
    return;
  }

  // Developer mode ON → check for keywords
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

  const isDevPrompt = devKeywords.some((keyword) =>
    prompt.toLowerCase().includes(keyword)
  );

  // If NOT a dev prompt → redirect to chatbot
  if (!isDevPrompt) {
    setShowChatModal(true);
    setTimeout(() => {
      setShowChatModal(false);
      navigate("/chatbot", { state: { prompt } });
    }, 2000);
    return;
  }

  // Dev mode + matched keywords → create session and redirect
  setError("");
  setLoading(true);
  setStatus("loading");
  setIsModalOpen(true);

  try {
    const response = await axios.post(
      `${apiURL}/api/start-chat`,
      { userId: user._id, prompt },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.success && response.data.sessionId) {
      setStatus("success");
      setPrompt("");

      // IMMEDIATE redirect - no delay
      
       setTimeout(() => {
     setIsModalOpen(false);
     navigate(`/workspace/${response.data.sessionId}`);
       }, 2000);
    } else {
      throw new Error("Failed to create session.");
    }
  } catch (error) {
    console.error("Error creating session:", error);
    setStatus("error");
    setError(
      error.response?.data?.error || "Something went wrong. Please try again."
    );
    setIsModalOpen(false);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    let timer;
    if (error || success) {
      timer = setTimeout(() => {
        if (error) setError(null);
        if (success) setSuccess(null);
      }, 2000);
    }

    return () => clearTimeout(timer);
  }, [error, success]);
  
  useEffect(() => {
    let timer;
    if (error || success) {
      timer = setTimeout(() => {
        if (error) setError(null);
        if (success) setSuccess(null);
      }, 2000);
    }

    return () => clearTimeout(timer);
  }, [error, success]);

  const handleFileUpload = async (file) => {
    try {
      // Show immediate preview before upload completes
      const localPreviewUrl = URL.createObjectURL(file);
      setIsLoading(true);

      // Show loader for 2 seconds
      setTimeout(() => {
        setPreviewUrl(localPreviewUrl);
        setIsLoading(false);
      }, 1000);
      // Upload the file
      const formData = new FormData();
      formData.append("file", file);
      const res = await axios.post(`${apiURL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Update with the server URL after upload
      setUploadedFileUrl(res.data.fileUrl);
    } catch (err) {
      console.error("Upload error:", err);
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Only handle image files
      if (file.type.startsWith("image/")) {
        handleFileUpload(file);
      } else {
        alert("Please select an image file");
      }
      // Reset input value so same file can be uploaded again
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
        // Start waiting period
        isWaiting = true;

        setTimeout(() => {
          // Move to next text after delay
          currentIndex = (currentIndex + 1) % placeholderTexts.length;
          currentText = "";
          i = 0;
          isWaiting = false;
        }, 2000); // Wait 2 seconds before starting next text
      }
    };

    const interval = setInterval(typeWriter, 130); // Typing speed

    return () => clearInterval(interval);
  }, []);
  return (
    <>
      <div className="relative pt-30 overflow-hidden min-h-screen h-full flex flex-col items-center justify-center text-center px-4 sm:px-6 dark:bg-gradient-to-br dark:from-gray-900 dark:via-black dark:to-gray-900 bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 dark:text-white">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden z-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full mix-blend-screen opacity-20 dark:opacity-20 animate-blob animate-delay-2000"></div>
          <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-purple-500 rounded-full mix-blend-screen opacity-20 dark:opacity-20 animate-blob"></div>
          <div className="absolute bottom-1/4 left-1/2 w-60 h-60 bg-teal-500 rounded-full mix-blend-screen opacity-20 dark:opacity-20 animate-blob animate-delay-4000"></div>
          <div className="absolute top-1/6 left-1/2 w-30 h-30 bg-yellow-500 rounded-full mix-blend-screen opacity-25 dark:opacity-30 animate-blob animate-delay-3000"></div>

          {/* Grid pattern */}
          <div className="absolute inset-0 bg-grid-gray-900 dark:bg-grid-white/[0.04]"></div>

          {/* Subtle particles */}
          <div className="absolute inset-0 opacity-20 dark:opacity-30">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-gray-700 dark:bg-white"
                style={{
                  width: `${Math.random() * 4 + 1}px`,
                  height: `${Math.random() * 4 + 1}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                }}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 0.5, 0],
                  y: [`${Math.random() * 20}px`, `${Math.random() * -20}px`],
                  x: [`${Math.random() * 20}px`, `${Math.random() * -20}px`],
                }}
                transition={{
                  duration: Math.random() * 10 + 5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: Math.random() * 5,
                }}
              />
            ))}
          </div>
        </div>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{
            duration: 0.6,
            ease: [0.16, 1, 0.3, 1],
            delay: 0.2,
          }}
          className="w-fit py-1 pl-1 pr-2  mb-4 rounded-xl border border-gray-300 dark:border-zinc-600  flex items-center gap-2 text-sm"
        >
          <div className="w-fit py-1 px-2  rounded-lg border border-gray-300 dark:border-zinc-600 flex items-center gap-2 text-xs">
            <span className="w-2 h-2 text-gray-600 rounded-full bg-green-500 animate-pulse"></span>{" "}
            We're Live
          </div>
          Create Your First Website Now
        </motion.div>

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
          className="text-4xl md:text-6xl  mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent"
        >
          Build faster, Launch smarter.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.5,
            duration: 0.6,
            ease: "easeOut",
          }}
          className="mt-4 md:mt-2 mb-4 text-xs md:text-lg max-w-3xl text-gray-600 dark:text-gray-400 px-2 relative z-10"
        >
          Your instant MVP machine with AI-powered development
        </motion.p>
        {showlimitExceedAlert && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.6,
              duration: 0.5,
              ease: "backOut",
            }}
            className="mt-4 flex text-xs md:text-sm mb-1 justify-between p-2 items-center w-full bg-yellow-100/70 dark:bg-yellow-900/40 backdrop-blur-sm max-w-xl border border-yellow-400 dark:border-yellow-600 text-yellow-800 dark:text-yellow-600 rounded-md relative z-10 hover:border-gray-400 dark:hover:border-gray-600 transition-all"
          >
            <span className="flex gap-2 items-center">
              <AlertCircleIcon /> You've reached your limit!{" "}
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

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            delay: 0.7,
            duration: 0.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex flex-col items-center w-full max-w-full sm:max-w-xl md:max-w-3xl overflow-hidden bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm border border-gray-300 dark:border-gray-700 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-2 relative z-10 transition-all  "
        >
          {(isLoading || previewUrl) && (
            <div className="bg-gray-100 dark:bg-black/50 w-full rounded-xl p-4 h-fit">
              {isLoading ? (
                <div className="w-20 h-20 md:w-28 md:h-28 bg-gray-200 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                  <Loader
                    size={26}
                    className="animate-spin  text-gray-600 dark:text-white"
                  />
                </div>
              ) : (
                previewUrl && (
                  <div className=" cursor-pointer relative w-20 h-20 md:w-28 md:h-28 bg-gray-200 dark:bg-gray-800 rounded-xl mr-auto">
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

          <textarea
            type="text"
            placeholder={`Ask Devplex to create ${placeholder}`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!loading) handleGenerate();
              }
            }}
            className={`w-full h-40 md:h-48 ${
              isPromptEnhancing ? "animate-pulse" : ""
            } px-5 py-4 bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white resize-none text-sm md:text-lg    focus:border-gray-300 dark:focus:border-gray-700 transition-all scrollbar-custom`}
            autoFocus
          />

          <div className="absolute bottom-14 md:bottom-20 right-4 text-xs text-gray-400 dark:text-gray-500">
            {prompt.length}/1500
          </div>

          <div className="flex justify-between p-1.5 md:p-3 items-center w-full bg-gray-100/50 dark:bg-zinc-900/50 rounded-b-2xl border-t border-gray-200 dark:border-gray-800">
            <div className="flex gap-2">
              <motion.label
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 text-sm cursor-pointer rounded-lg flex items-center gap-2 bg-gray-200 dark:bg-zinc-900 hover:bg-gray-300 dark:hover:bg-zinc-800 transition-all "
              >
                <Image size={18} className="text-gray-600 dark:text-zinc-300" />
                Attach
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleInputChange}
                />
              </motion.label>
            </div>
            <div className="flex gap-2 items-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => enhancePrompt()}
                animate={
                  isPromptEnhancing
                    ? { scale: [1, 1.08, 1] } // pulse + slight wiggle
                    : {}
                }
                transition={{
                  duration: 1,
                  repeat: isPromptEnhancing ? Infinity : 0,
                  ease: "easeInOut",
                }}
                className={`p-2 text-sm cursor-pointer rounded-xl flex items-center gap-2 
    transition-all 
    ${
      isPromptEnhancing
        ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white"
        : "bg-gray-200 dark:bg-transparent hover:bg-gray-300 dark:hover:bg-zinc-700"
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
                    className="text-gray-600 dark:text-zinc-300"
                  />
                )}
                <span className="hidden md:inline">
                  {isPromptEnhancing ? "Enhancing..." : "Enhance Prompt"}
                </span>
              </motion.div>

              <motion.button
                onClick={() => handleGenerate()}
                disabled={loading}
                whileHover={!loading ? { scale: 1.03 } : {}}
                whileTap={!loading ? { scale: 0.97 } : {}}
                className="px-5 py-2.5 text-sm cursor-pointer font-medium bg-gradient-to-b from-[#FC40B4] to-[#FFC371C2]  text-white rounded-full shadow-lg hover:shadow-blue-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <span className="hidden md:block">Generate</span>
                    <SendHorizontal size={16} />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-wrap items-center mt-6 mb-6 justify-center gap-3">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            whileInView={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.1,
            }}
            whileHover={{
              y: -5,
              transition: { duration: 0.2 },
            }}
            onClick={() =>
              setPrompt(
                "Create a modern edutech platform with AI tutors, interactive classrooms, and student progress tracking. Make it scalable and engaging for next-gen learners."
              )
            }
            className="group relative w-fit p-2 md:py-2 md:px-4 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 dark:from-zinc-900/50 dark:to-zinc-800/30 backdrop-blur-sm border border-gray-200/50 dark:border-zinc-700/50 flex items-center gap-3 text-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10 p-1.5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg text-white">
              <GraduationCap size={16} />
            </div>
            <p className="relative z-10 text-xs md:text-base truncate max-w-[100px] md:max-w-[160px] text-gray-700 dark:text-gray-200 font-medium">
              Create edtech platform for the next gen students
            </p>
          </motion.div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            whileInView={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.2,
            }}
            whileHover={{
              y: -5,
              transition: { duration: 0.2 },
            }}
            onClick={() =>
              setPrompt(
                "Build a SaaS platform to manage tasks with real-time collaboration, role-based permissions, and analytics dashboard."
              )
            }
            className="group relative w-fit p-2 md:py-2 md:px-4 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 dark:from-zinc-900/50 dark:to-zinc-800/30 backdrop-blur-sm border border-gray-200/50 dark:border-zinc-700/50 flex items-center gap-3 text-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10 p-1.5 bg-gradient-to-br from-green-500 to-teal-600 rounded-lg text-white">
              <LayoutList size={16} />
            </div>
            <p className="relative z-10  text-xs md:text-base truncate max-w-[100px] md:max-w-[160px] text-gray-700 dark:text-gray-200 font-medium">
              Develop a SaaS platform to manage tasks
            </p>
          </motion.div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            whileInView={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.3,
            }}
            whileHover={{
              y: -5,
              transition: { duration: 0.2 },
            }}
            onClick={() =>
              setPrompt(
                "Design and develop a fitness app to track workouts, monitor progress, suggest AI-driven routines, and integrate with wearables."
              )
            }
            className="group relative w-fit p-2 md:py-2 md:px-4 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 dark:from-zinc-900/50 dark:to-zinc-800/30 backdrop-blur-sm border border-gray-200/50 dark:border-zinc-700/50 flex items-center gap-3 text-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10 p-1.5 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg text-white">
              <BicepsFlexed size={16} />
            </div>
            <p className="relative  text-xs md:text-base truncate max-w-[100px] md:max-w-[160px] text-gray-700 dark:text-gray-200 font-medium">
              Create fitness app to track workouts
            </p>
          </motion.div>
        </div>

        {isPreviewOpen && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center">
            <button
              onClick={() => setIsPreviewOpen(false)}
              className=" cursor-pointer absolute top-4 right-4 bg-gray-800 text-white rounded-full p-2"
            >
              <X size={18} />
            </button>
            <img
              src={uploadedFileUrl || previewUrl}
              alt="Full preview"
              className="max-w-[80%] max-h-[70vh] rounded-xl shadow-lg"
            />
          </div>
        )}
        {/* Additional Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 1.2,
            duration: 0.6,
            ease: "easeOut",
          }}
          className=" w-full px-2 relative z-10"
        >
          <HeroBottom />
        </motion.div>
        {/* Glow effects */}
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-500 rounded-full filter blur-[90px] opacity-10 dark:opacity-20"></div>
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-500 rounded-full filter blur-[90px] opacity-10 dark:opacity-20"></div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 max-w-md w-full mx-auto border border-gray-200 dark:border-gray-700 transform transition-all duration-300 scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Loading State */}
            {status === "loading" && (
              <div className="text-center space-y-6">
                <div className="relative inline-block">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 dark:border-blue-900 border-t-blue-500 mx-auto"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Creating Workspace
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    Setting up your new workspace, please wait...
                  </p>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-blue-500 h-1.5 rounded-full animate-pulse w-3/4"></div>
                </div>
              </div>
            )}

            {/* Error State */}
            {status === "error" && (
              <div className="text-center space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <svg
                      className="w-10 h-10 text-red-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Unable to Create Workspace
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {error}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white py-3 px-4 rounded-xl font-medium transition-all duration-200 border border-gray-200 dark:border-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => window.location.reload()} // or your retry function
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-blue-500/25"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {/* Success State - Auto Redirect */}
            {status === "success" && (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                  <svg
                    className="w-10 h-10 text-green-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Workspace Created!
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Redirecting to your workspace...
                  </p>
                </div>

                {/* Auto-redirect progress indicator */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full animate-pulse w-full transition-all duration-3000"></div>
                </div>

                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-green-500 border-t-transparent"></div>
                  <span>Preparing your workspace...</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Hero;
