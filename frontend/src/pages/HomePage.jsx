import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import FAQ from "../components/FaqSection";
import Pricing from "../components/Pricing";
import Contact_form from "../components/ContactForm";
import axios from "axios";
import AppSideBar from "../components/AppSideBar";
import { AlertCircle,  CheckCircle,  CircleStop, Figma, Link, Loader, Send, SendHorizontal, X, Zap } from "lucide-react";
import Process from "../components/Process";
import Footer from "../components/Footer";
import Testimonials from "../components/Testimonials";
import HeroBottom from "../components/heroBottom";
import Feature from "../components/Features";
import DragDropFileUpload from "../components/Drag&DropFIle";
import WaitingScreen from "../components/WaitingScreen";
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


  const toggleMode = () => {
      setIsDeveloperMode(!isDeveloperMode);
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


  return (
    <div className={`bg-black h-full min-h-screen ${user && "ml-0 md:ml-12"}`}>
      <AppSideBar />

      <div className="relative overflow-hidden  min-h-screen h-full pt-20  flex flex-col items-center justify-center text-center px-4 sm:px-6 bg-gradient-to-bl from-black via-gray-900 to-black text-white">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold  bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent"
        >
          "Build faster, Launch smarter."
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="mt-2 md:mt-4 text-xs sm:text-lg max-w-3xl text-gray-300 px-2"
        >
          Your instant
          <span className="text-[#00BFFF]"> MVP machine.</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="flex mt-6 items-center space-x-2 p-2  max-w-md mx-auto bg-gray-950 rounded-lg shadow-md"
        >
          <span
            className={` text-sm md:text-base font-medium ${
              isDeveloperMode ? "text-gray-500" : "text-blue-500"
            }`}
          >
            Chat Mode
          </span>

          <button
            onClick={toggleMode}
            className="relative inline-flex h-6 w-12 items-center  rounded-full transition-colors cursor-pointer"
            style={{ backgroundColor: isDeveloperMode ? "#10B981" : "#1075b9" }}
            aria-pressed={isDeveloperMode}
          >
            <span className="sr-only">
              {isDeveloperMode
                ? "Switch to Chat Mode"
                : "Switch to Developer Mode"}
            </span>
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                isDeveloperMode ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>

          <span
            className={`text-sm md:text-base font-medium ${
              isDeveloperMode ? "text-green-400" : "text-gray-500"
            }`}
          >
            Developer Mode
          </span>
        </motion.div>
        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-500 text-xs sm:text-sm mt-2"
          >
            {error}
          </motion.p>
        )}
        {success && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-green-500 text-xs sm:text-sm mt-2"
          >
            {success}
          </motion.p>
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-4 flex flex-col items-center w-full bg-[#27272a6a] max-w-2xl border border-gray-500 rounded-xl shadow-lg mx-2"
        >
          {(isLoading || previewUrl) && (
            <div className="bg-black w-full rounded-xl p-4 h-fit">
              {isLoading ? (
                <div className="w-28 h-28 bg-gray-800 rounded-xl flex items-center justify-center">
                  <Loader size={26} className="animate-spin text-white" />
                </div>
              ) : (
                previewUrl && (
                  <div className="relative w-28 h-28 bg-gray-800 rounded-xl mr-auto">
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
            placeholder="How can Devplex help you today?"
            value={prompt}
            rows={3}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault(); // prevent newline
                if (!loading) handleGenerate();
              }
            }}
            className="w-full px-4 py-3 rounded-xl   focus:outline-none placeholder-gray-300 text-white  resize-none text-sm sm:text-base"
            autoFocus
          />

          <div className="flex justify-between p-2 items-center mt-2 w-full">
            <div className="flex gap-1">
              <label className="px-2 hover:bg-blue-500 py-1 text-sm cursor-pointer rounded flex items-center gap-1">
                <Link size={15} />
                Attach
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleInputChange}
                />
              </label>

              {/* <h1 className="px-2 py-1 hover:bg-blue-500 flex cursor-pointer text-sm items-center gap-1 rounded   ">
                <FaFigma size={15} />
                Import
              </h1> */}
            </div>

            <button
              onClick={() => {
                handleGenerate();
              }}
              disabled={loading}
              className="px-4 py-2 text-md font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg shadow-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center gap-1">
                  <CircleStop />
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <SendHorizontal />
                </div>
              )}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1 }}
          className="bg-[#27272abd] text-sm md:text-base mt-6 rounded-lg p-4 flex items-center justify-center gap-3 max-w-md w-fit hover:bg-[#242424] transition-colors cursor-pointer"
        >
          <img src="/assets/claude.png" alt="" className="w-8 h-8 rounded-md" />
          <span className="text-white font-medium">
            Claude 3.7 Sonnet is now available!
          </span>
        </motion.div>

        {/* Additional Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-4  text-gray-300 z-20 w-full px-2"
        >
          <HeroBottom />
        </motion.div>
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
  );
};

// const messages = [
//   "Adding files...",
//   "Creating files...",
//   "Setting up the environment...",
//   "Installing dependencies...",
//   "Starting the server...",
//   "Generating components...",
//   "Optimizing performance...",
//   "Finalizing setup...",
//   "Configuring database...",
//   "Deploying assets...",
//   "Compiling source code...",
//   "Testing API endpoints...",
//   "Building UI elements...",
//   "Deploying application...",
//   "Cleaning up temporary files...",
//   "Initializing final checks...",
//   "Launching project...",
// ];

// const VideoModal = ({ isOpen,progress, status, onClose }) => {

//   const [currentMessage, setCurrentMessage] = useState(messages[0]);
//   const [index, setIndex] = useState(0);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       setIndex((prevIndex) => {
//         const newIndex = (prevIndex + 1) % messages.length;
//         setCurrentMessage(messages[newIndex]);
//         return newIndex;
//       });
//     }, 2000);

//     return () => clearInterval(interval);
//   }, []);
//   if (!isOpen) return null; // Don't render if modal is closed

//   return (
//     <>
 
//       <div className="fixed inset-0 z-40 bg-gray-900 opacity-50"></div>

//       <div className="fixed inset-0 z-50 flex justify-center items-center">
//         <div className="relative flex flex-col items-center gap-3 bg-black border border-white/20 p-6 rounded-lg shadow-lg w-full max-w-lg text-center">
   
//           {status !== "loading" && (
//             <button
//               onClick={onClose}
//               className="absolute top-2 right-3 text-white hover:text-gray-400"
//             >
//               <X size={24} />
//             </button>
//           )}

//           {/* Dynamic Message */}
//           <h2 className="text-xl font-semibold mb-3 text-white animate-pulse">
//             {status === "loading"
//               ? "Processing your request..."
//               : status === "success"
//               ? "Success!"
//               : "Error! Please try again..."}
//           </h2>

//           {/* Loading Video / Success Animation */}
//           {status === "loading" ? (
//             <video
//               autoPlay
//               loop
//               muted
//               className="w-40 rounded-full border-4 border-white/20"
//             >
//               <source src="/assets/codevideo.mp4" type="video/mp4" />
//               Your browser does not support the video tag.
//             </video>
//           ) : status === "success" ? (
//             <CheckCircle size={72} className="text-green-400 animate-bounce" />
//           ) : (
//             <AlertCircle size={64} className="text-red-400 animate-shake" />
               
//           )}
           
//           {status === "loading" && (
//             <h2 className="text-lg font-semibold mb-3 text-gray-400 ">
//             {currentMessage}
//           </h2>
//           )}
          

       
//           <p className="text-white text-sm">
//             {status === "loading"
//               ? `Developing...`
//               : status === "success"
//               ? "Your project is ready!"
//               : "Something went wrong. Try again."}
//           </p>
//         </div>
//       </div>
//     </>
//   );
// };

export default Home;
