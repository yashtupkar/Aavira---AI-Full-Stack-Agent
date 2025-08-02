import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import FAQ from "../components/HomePageComponents/FaqSection";
import Pricing from "../components/globalComponents/Pricing";
import Contact_form from "../components/HomePageComponents/ContactForm";
import axios from "axios";
import AppSideBar from "../components/globalComponents/AppSideBar";
import {
  AlertCircle,
  AlertCircleIcon,
  CheckCircle,
  ChevronRight,
  CircleStop,
  Cross,
  Figma,
  HelpCircle,
  Link,
  Loader,
  Loader2,
  MessageCircle,
  Paperclip,
  Send,
  SendHorizontal,
  X,
  Zap,
} from "lucide-react";
import Process from "../components/HomePageComponents/Process";
import Footer from "../components/globalComponents/Footer";
import Testimonials from "../components/HomePageComponents/Testimonials";
import HeroBottom from "../components/HomePageComponents/heroBottom";
import Feature from "../components/HomePageComponents/Features";
import DragDropFileUpload from "../components/Drag&DropFIle";
import WaitingScreen from "../components/WaitingScreen";
import UpgradePopup from "../components/modals/UpgradePopup";
import toast from "react-hot-toast";
import UsageLimitAlert from "../components/modals/UsageLimitAlert";
import EmailVerifyAlert from "../components/modals/EmailVerifyAlert";
import Layout from "../layout/layout";
import SplitText from "../../ReactBits/SplitText/SplitText";

const Home = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idel");
  const [showChatModal, setShowChatModal] = useState(false);
  const [isDeveloperMode, setIsDeveloperMode] = useState(true);
  const fileInputRef = useRef(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showlimitExceedAlert, setShowLimitExceedAlert] = useState(true);

  const [placeholder, setPlaceholder] = useState("");

  const toggleMode = () => {
    setIsDeveloperMode(!isDeveloperMode);

    if (isDeveloperMode) {
      toast.success("Chat Mode On");
    } else {
      toast.success("Devloper Mode On");
    }
  };

  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);


  const handleGenerate = async () => {
    if (!user) {
      navigate("/login");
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

    // Dev mode + matched keywords → generate code
    setError("");
    setLoading(true);
    setProgress(0);
    setStatus("loading");
    setIsModalOpen(true);

    try {
      const response = await axios.post(
        `${apiURL}/api/start-chat`,
        { userId: user._id, prompt },
        {
          onDownloadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          },
        }
      );

      if (response.data.sessionId) {
        setStatus("success");
        setProgress(100);
        setPrompt("");

        setTimeout(() => {
          setIsModalOpen(false);
          navigate(`/workspace/${response.data.sessionId}`);
        }, 1000);
      } else {
        throw new Error("Failed to start session.");
      }
    } catch (error) {
      console.error("Error starting chat:", error);
      setStatus("error");
      setError("Something went wrong. Please try again.");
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
    <Layout>
      <EmailVerifyAlert />
      <div className={`bg-black h-full min-h-screen  `}>
        <UpgradePopup />

        <div className="relative overflow-hidden min-h-screen h-full flex flex-col items-center justify-center text-center px-4 sm:px-6 dark:bg-gradient-to-br dark:from-gray-900 dark:via-black dark:to-gray-900 bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 dark:text-white">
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
            viewport={{ once: true }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-gray-100/50 dark:bg-white/5 border border-gray-300 dark:border-white/10 mb-6 backdrop-blur-sm"
          >
            <span className="text-xs md:text-sm font-medium bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
              AI Website Builder
            </span>
          </motion.div>
          <SplitText
            text="Hello, GSAP!"
            className="text-2xl font-semibold text-center"
            delay={100}
            duration={0.6}
            ease="power3.out"
            splitType="chars"
            from={{ opacity: 0, y: 40 }}
            to={{ opacity: 1, y: 0 }}
            threshold={0.1}
            rootMargin="-100px"
            textAlign="center"
          
          />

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
            className="text-2xl sm:text-5xl md:text-6xl bg-gradient-to-r from-gray-900 dark:from-white via-blue-600 dark:via-blue-200 to-gray-900 dark:to-white bg-clip-text text-transparent relative z-10"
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
            className="flex flex-col items-center w-full bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm max-w-xl border border-gray-300 dark:border-gray-700 rounded-xl shadow-lg dark:shadow-2xl mx-2 relative z-10 hover:border-gray-400 dark:hover:border-gray-600 transition-all"
          >
            {(isLoading || previewUrl) && (
              <div className="bg-gray-100 dark:bg-black w-full rounded-xl p-4 h-fit">
                {isLoading ? (
                  <div className="w-28 h-28 bg-gray-200 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                    <Loader
                      size={26}
                      className="animate-spin text-gray-600 dark:text-white"
                    />
                  </div>
                ) : (
                  previewUrl && (
                    <div className="relative w-28 h-28 bg-gray-200 dark:bg-gray-800 rounded-xl mr-auto">
                      <img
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
              rows={3}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!loading) handleGenerate();
                }
              }}
              className="w-full px-5 py-4 bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white resize-none text-xs md:text-sm border-t border-gray-200 dark:border-gray-800 focus:border-gray-300 dark:focus:border-gray-700 transition-all"
              autoFocus
            />

            <div className="flex justify-between p-1.5 md:p-3 items-center w-full bg-gray-100/50 dark:bg-gray-900/50 rounded-b-xl border-t border-gray-200 dark:border-gray-800">
              <div className="flex gap-2">
                <motion.label
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-3 py-1.5 text-sm cursor-pointer rounded-lg flex items-center gap-2 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 transition-all border border-gray-300 dark:border-gray-700"
                >
                  <Paperclip
                    size={16}
                    className="text-gray-600 dark:text-gray-300"
                  />
                  <span className="text-gray-600 dark:text-gray-300 hidden md:block">
                    Attach
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleInputChange}
                  />
                </motion.label>
                <motion.label
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    toggleMode();
                  }}
                  className={`px-3 py-1.5 text-xs md:text-sm cursor-pointer rounded-lg flex items-center gap-2 hover:bg-gray-300 dark:hover:bg-gray-700 transition-all border ${
                    isDeveloperMode
                      ? "bg-gray-200 dark:bg-gray-800"
                      : "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                  } border-gray-300 dark:border-gray-700`}
                >
                  <MessageCircle
                    size={16}
                    className="text-gray-600 dark:text-gray-300"
                  />
                  Chat<span className="hidden md:block"> mode</span>
                </motion.label>
              </div>

              <motion.button
                onClick={() => handleGenerate()}
                disabled={loading}
                whileHover={!loading ? { scale: 1.03 } : {}}
                whileTap={!loading ? { scale: 0.97 } : {}}
                className="px-5 py-2.5 text-sm font-medium bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:shadow-blue-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <SendHorizontal size={16} />
                    <span className="hidden md:block">Generate</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 1,
              duration: 0.6,
              ease: "easeOut",
            }}
            className="mt-4 rounded-xl py-2 px-4 md:p-3 flex items-center justify-center gap-4 w-fit bg-gray-100/70 dark:bg-gray-900/40 border border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 transition-all cursor-pointer relative z-10"
            whileHover={{ y: -2 }}
          >
            <div className="relative">
              <img
                src="/assets/claude.png"
                alt="Claude AI"
                className="w-10 h-10 rounded-lg"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div className="text-left">
              <p className="text-gray-800 dark:text-white text-xs md:text-base font-medium">
                Claude 3.7 Sonnet is now available!
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                More powerful and 2x faster
              </p>
            </div>
          </motion.div>

          {/* Additional Features Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 1.2,
              duration: 0.6,
              ease: "easeOut",
            }}
            className="mt-4 w-full px-2 relative z-10"
          >
            <HeroBottom />
          </motion.div>
          {/* Glow effects */}
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-500 rounded-full filter blur-[90px] opacity-10 dark:opacity-20"></div>
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-500 rounded-full filter blur-[90px] opacity-10 dark:opacity-20"></div>
        </div>
        <Process />
        <Feature />

        <Testimonials />

        <Pricing />
        <Contact_form />
        <FAQ />
        <Footer />

        {isModalOpen && (
          <WaitingScreen
            isOpen={isModalOpen}
            progress={progress}
            status={status}
            onClose={() => setIsModalOpen(false)}
          />
        )}
        {showChatModal && (
          <AnimatePresence>
            <motion.div
              className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                className="bg-gray-950 p-8 rounded-xl shadow-2xl flex flex-col items-center gap-6 border border-gray-700"
                initial={{ scale: 0.7, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.7, opacity: 0, y: 20 }}
                transition={{
                  duration: 0.5,
                  ease: [0.19, 1, 0.22, 1],
                  opacity: { duration: 0.4 },
                }}
              >
                {/* Animated Glow Effect */}
                <motion.div
                  className="absolute inset-0 rounded-3xl opacity-30"
                  initial={{ boxShadow: "0 0 0 rgba(74, 222, 128, 0)" }}
                  animate={{
                    boxShadow: [
                      "0 0 20px rgba(74, 222, 128, 0.3)",
                      "0 0 40px rgba(74, 222, 128, 0.2)",
                      "0 0 20px rgba(74, 222, 128, 0.3)",
                    ],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <motion.div
                  className="space-y-2 text-center"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  <motion.p
                    className="text-2xl font-bold text-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    Chat Mode Activated
                  </motion.p>
                </motion.div>

                {/* Toggle Switch Animation with increased size */}
                <motion.div
                  className="w-20 h-12 rounded-full flex items-center px-1 relative"
                  initial={{ backgroundColor: "#1f2937" }}
                  animate={{ backgroundColor: "#0d462e" }}
                  transition={{ duration: 0.6 }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.1, 0.3, 0.1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{
                      background:
                        "radial-gradient(circle, rgba(74, 222, 128, 0.3) 0%, rgba(0, 0, 0, 0) 70%)",
                    }}
                  />
                  <motion.div
                    className="w-10 h-10 bg-green-400 rounded-full shadow-lg flex items-center justify-center"
                    initial={{ x: 0 }}
                    animate={{ x: 36 }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 15,
                    }}
                  ></motion.div>
                </motion.div>

                {/* Ripple animation dots */}
                <motion.div className="absolute -z-10 flex gap-2">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="h-2 w-2 rounded-full bg-green-500"
                      initial={{ opacity: 0.4, scale: 1 }}
                      animate={{
                        opacity: [0.4, 0.8, 0.4],
                        scale: [1, 1.3, 1],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.3,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </motion.div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </Layout>
  );
};

export default Home;
