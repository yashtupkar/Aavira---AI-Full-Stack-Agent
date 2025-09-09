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
  GraduationCap,
  HelpCircle,
  Image,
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
import WhatsNewPopup from "../components/modals/WhatsNew";
import Hero from "../components/HomePageComponents/Hero";
import JoinWaitlist from "../components/HomePageComponents/joinWaitlist";
import { Helmet } from "react-helmet";
import CTAButton from "../components/HomePageComponents/CTAButton";
import NewFooter from "../components/HomePageComponents/Footer";
const Home = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idel");
  const [showChatModal, setShowChatModal] = useState(false);
  const [isDeveloperMode, setIsDeveloperMode] = useState(true);
 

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
      <Helmet>
        <title>Devplex - AI Website Builder</title>
      </Helmet>
      <EmailVerifyAlert />
      <div className={`bg-black h-full min-h-screen  `}>
        <UpgradePopup />
        <Hero />
        <Process />
        <Feature />

        <Testimonials />
        <JoinWaitlist />
        <CTAButton/>
        <Footer/>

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
