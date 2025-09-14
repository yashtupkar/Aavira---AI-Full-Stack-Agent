import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import { Toaster } from "react-hot-toast";
import AuthSuccess from "./components/AuthSuccess";
import WorkspacePage from "./pages/WorkspacePage";
import PricingPage from "./pages/PricingPage";
import ReportAbuse from "./pages/ReportAbuse";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/T&C";
import Security from "./pages/Security";
import AboutUs from "./pages/AboutUs";
import Navbar from "./components/globalComponents/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import ProfileSettings from "./pages/Profile";

import AppSideBar from "./components/globalComponents/AppSideBar";
import ServiceDown from "./components/globalComponents/SeviceDown";
import InitialProfileSetup from "./pages/InitialProfileSetup";
import Joinus from "./pages/JoinTeamForm";

import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from "./pages/AdminPages/AdminDashboard";
import AdminLayout from "./layout/AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import UserManagement from "./pages/AdminPages/UserManagement";
import SubscriptionManagement from "./pages/AdminPages/SubscriptionManagement";
import ApiKeyManagementPanel from "./pages/AdminPages/ApiKeyManagement";
import TeamManagementPanal from "./pages/AdminPages/TeamManagement";
import TaskDashboard from "./pages/AdminPages/TaskManagement";
import CalendarTimeline from "./pages/AdminPages/CalenderTimeline";
import TasksDetail from "./components/AdminComponents/TasksDetail";
import PaymentComponent from "./pages/PaymentPage";
import PaymentStatus from "./pages/PaymentStatus";
import PaymentCheckoutPage from "./pages/PaymentCheckoutPage";
import ProjectManagement from "./pages/AdminPages/ProjectManagement";
import ChatAssistant from "./pages/ChatAssistant";
import FAQ from "./pages/FaqPage";
import ContactForm from "./pages/ContactPage";
import MyProjects from "./components/globalComponents/MyProjects";
import ActivityLogs from "./pages/AdminPages/ActivityLog";
import JoinWaitListPage from "./pages/JoinWaitListPage";
import EnterpriseContact from "./pages/EnterpriseSalesForm";

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

const AppContent = () => {
  const [userDetails, setUserDetails] = useState("");
  const location = useLocation();

  useEffect(() => {
    if (window.gtag) {
      window.gtag("config", "G-WYM5G7Q1FT", {
        page_path: location.pathname,
      });
    }
  }, [location]);

  const isWorkspacePage = location.pathname.startsWith("/workspace/");

  return (
    <>
      <Toaster />
      {isWorkspacePage && <AppSideBar />}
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
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/payment" element={<PaymentComponent />} />
        <Route path="/payment/success" element={<PaymentStatus />} />
        <Route path="/payment/failure" element={<PaymentStatus />} />
        <Route path="/payment/error" element={<PaymentStatus />} />
        <Route path="/payment/pending" element={<PaymentStatus />} />{" "}
        <Route path="/checkout" element={<PaymentCheckoutPage />} />
        <Route path="/join-waitlist" element={<JoinWaitListPage />} />
        <Route path="/enterprise" element={<EnterpriseContact />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="activities/logs" element={<ActivityLogs />} />
          <Route path="projects" element={<ProjectManagement />} />
          <Route path="subscriptions" element={<SubscriptionManagement />} />
          <Route path="api-keys" element={<ApiKeyManagementPanel />} />
          <Route path="team-management" element={<TeamManagementPanal />} />
          <Route path="tasks" element={<TaskDashboard />} />
          <Route path="task-details/:id" element={<TasksDetail />} />

          <Route path="calender" element={<CalendarTimeline />} />
        </Route>
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<ContactForm />} />
        <Route path="/projects" element={<MyProjects />} />
      </Routes>
    </>
  );
};

export default App;
