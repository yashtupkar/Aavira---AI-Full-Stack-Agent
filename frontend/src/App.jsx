import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../redux/authSlice";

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
import Students from "./pages/Students";
import Careers from "./pages/Careers";
import Navbar from "./components/globalComponents/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import ProfileSettings from "./pages/Profile";

import AppSideBar from "./components/globalComponents/AppSideBar";
import ServiceDown from "./components/globalComponents/SeviceDown";
import Joinus from "./pages/JoinTeamForm";
import PublicRoute from "./components/PublicRoute";
import { userData } from "./context/UserDetailContext";
import Loader from "./components/globalComponents/Loader";

import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from "./pages/AdminPages/AdminDashboard";
import AdminLayout from "./layout/AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import UserManagement from "./pages/AdminPages/UserManagement";
import SubscriptionManagement from "./pages/AdminPages/SubscriptionManagement";
import ApiKeyManagementPanel from "./pages/AdminPages/ApiKeyManagement";
import CalendarTimeline from "./pages/AdminPages/CalenderTimeline";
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
import AdminOpenrouterDashboard from "./pages/AdminPages/AdminOpenrouterDashboard";
import TokenUsageManagement from "./pages/AdminPages/TokenUsageManagement";
import AdminUserDetails from "./pages/AdminPages/AdminUserDetails";
import PaymentsManagement from "./pages/AdminPages/PaymentsManagement";
import PaymentOrderDetails from "./pages/AdminPages/PaymentOrderDetails";
import StreamingCodeGenerator from "./pages/StreamingCodeGemerator";
import InviteAccept from "./pages/InviteAccept";
import PaymentSuccessPopup from "./components/globalComponents/PaymentSuccessPopup";
import SettingsPage from "./pages/SettingsPage";
import WebContainerPlayground from "./pages/webcontainer";
import ServiceHealthPage from "./components/AdminComponents/ServiceHealth/ServiceHealthPage";
import CouponManagement from "./components/AdminComponents/CouponManagement";
import UserLayout from "./layout/UserLayout";

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

const AppContent = () => {
  const { loading } = userData();
  const [userDetails, setUserDetails] = useState("");
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    // Add a response interceptor
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (
          error.response &&
          error.response.status === 401 &&
          !location.pathname.includes("/login")
        ) {
          // Token expired or unauthorized
          setIsSessionExpired(true);
          setTimeout(() => {
            dispatch(logout());
            setIsSessionExpired(false);
          }, 3000);
        }
        return Promise.reject(error);
      }
    );

    // Clean up the interceptor when the component unmounts
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [dispatch, navigate, location.pathname]);

  useEffect(() => {
    if (window.gtag) {
      window.gtag("config", "G-WYM5G7Q1FT", {
        page_path: location.pathname,
      });
    }
  }, [location]);

  if (loading) {
    return <Loader />;
  }

  if (isSessionExpired) {
    return (
      <Loader
        text="loading..."
      />
    );
  }

  const isWorkspacePage = location.pathname.startsWith("/workspace/");

  // Routes where AppSideBar should NOT be shown
  const hideSidebarRoutes = [
    "/login",
    "/signup",
    "/admin-login",
    "/reset-password",
    "/verify-account",
  ];
  const isAdminRoute = location.pathname.startsWith("/admin");
  const shouldShowSidebar =
    !hideSidebarRoutes.includes(location.pathname) && !isAdminRoute;

  return (
    <>
      <Toaster />
      <PaymentSuccessPopup />

      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        {/* <Route path="/" element={<ServiceDown />} /> */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <SignupPage />
            </PublicRoute>
          }
        />
        <Route path="/auth-success" element={<AuthSuccess />} />
        <Route path="/auth/github/callback" element={<AuthSuccess />} />
        <Route path="/workspace/:sessionId" element={<WorkspacePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/invite/accept" element={<InviteAccept />} />
        <Route path="/report-abuse" element={<ReportAbuse />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/security" element={<Security />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/students" element={<Students />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/profile" element={<ProfileSettings />} />
        <Route path="/chatbot" element={<ChatAssistant />} />
        <Route path="/chatbot/:sessionId" element={<ChatAssistant />} />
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
        <Route path="/webcontainer" element={<WebContainerPlayground />} />
        {/* For testing */}
        <Route path="/generator" element={<StreamingCodeGenerator />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="user/:userId" element={<AdminUserDetails />} />
          <Route path="activities/logs" element={<ActivityLogs />} />
          <Route path="projects" element={<ProjectManagement />} />
          <Route path="subscriptions" element={<SubscriptionManagement />} />
          <Route path="payments" element={<PaymentsManagement />} />
          <Route path="payments/:orderId" element={<PaymentOrderDetails />} />
          <Route path="coupons" element={<CouponManagement />} />
          <Route path="api-keys" element={<ApiKeyManagementPanel />} />
          <Route path="calender" element={<CalendarTimeline />} />
          <Route
            path="openrouter-dashboard"
            element={<AdminOpenrouterDashboard />}
          />
          <Route path="token-usage" element={<TokenUsageManagement />} />
          <Route path="service-health" element={<ServiceHealthPage />} />
        </Route>
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<ContactForm />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </>
  );
};

export default App;
