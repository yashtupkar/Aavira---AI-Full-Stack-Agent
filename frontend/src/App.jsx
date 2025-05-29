
import React,{useEffect} from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
// import { ToastContainer } from "react-toastify";
import { Toaster } from "react-hot-toast";
import AuthSuccess from "./components/AuthSuccess";
import WorkspacePage from "./pages/WorkspacePage";
import PricingPage from "./pages/PricingPage";
import ReportAbuse from "./pages/ReportAbuse";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/T&C";
import Security from "./pages/Security";
import AboutUs from "./pages/AboutUs";
import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import ProfileSettings from "./pages/Profile";
import ChatAssistant from "./components/ChatAssistant";
import AppSideBar from "./components/AppSideBar";
import ServiceDown from "./components/SeviceDown";
import InitialProfileSetup from "./pages/InitialProfileSetup";
import Joinus from "./pages/JoinTeamForm";

import CodingQuestion from "./components/Code";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

const AppContent = () => {
  const location = useLocation();

    // Google Analytics pageview tracking
    useEffect(() => {
      if (window.gtag) {
        window.gtag("config", "G-WYM5G7Q1FT", {
          page_path: location.pathname,
        });
      }
    }, [location]);

  // Check if path matches /workspace/:sessionId
const isWorkspacePage =
  location.pathname.startsWith("/workspace/") ||
  location.pathname.startsWith("/login") ||
  location.pathname.startsWith("/profile-setup") ||
  location.pathname.startsWith("/verify-account") ||
  location.pathname.startsWith("/reset-password") ||
  location.pathname.startsWith("/signup");

  const isInitialProfileSetup =
    location.pathname.startsWith("/join-us") ||
    location.pathname.startsWith("/signup") ||
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/verify-account") ||
   location.pathname.startsWith("/reset-password") || location.pathname.startsWith("/reset-password") ||
    location.pathname.startsWith("/profile-setup");
  return (
    <>
      {/* <ToastContainer /> */}
      <Toaster />
      {!isWorkspacePage && <Navbar />}
      {!isInitialProfileSetup && <AppSideBar />}
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        {/* <Route path="/" element={<ServiceDown />} /> */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/auth-success" element={<AuthSuccess />} />
        <Route path="/workspace/:sessionId" element={<WorkspacePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/report-abuse" element={<ReportAbuse />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/security" element={<Security />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/profile" element={<ProfileSettings />} />
        <Route path="/profile-setup" element={<InitialProfileSetup />} />
        <Route path="/chatbot" element={<ChatAssistant />} />
        <Route path="/join-us" element={<Joinus />} />
        <Route path="/verify-account" element={<VerifyEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </>
  );
};

export default App;
