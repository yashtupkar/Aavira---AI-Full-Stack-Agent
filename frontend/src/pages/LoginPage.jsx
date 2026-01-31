import React, { useState, useEffect } from "react";
import axios from "axios";
import { IoLogoGithub } from "react-icons/io5";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useGoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";
import Loader from "../components/globalComponents/Loader";
import {
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiArrowLeft,
  FiKey,
} from "react-icons/fi";
import { AlertTriangle, Lock, Mail } from "lucide-react";
import Logo from "../components/globalComponents/Logo";
import { Helmet } from "react-helmet";

const LoginPage = ({ onClose = () => {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isHovered, setIsHovered] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [lastUsedAuthMethod, setLastUsedAuthMethod] = useState(null);

  useEffect(() => {
    setLastUsedAuthMethod(localStorage.getItem("lastUsedAuthMethod"));
  }, []);

  const navigate = useNavigate();
  const dispatch = useDispatch();


  const apiURL = import.meta.env.VITE_BASE_URL;

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const { data: userInfo } = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse?.access_token}`,
            },
          }
        );

        const { data: response } = await axios.post(
          `${apiURL}/auth/google-login`,
          userInfo,
          { withCredentials: true }
        );

        if (response.token) {
          dispatch(setUser({ user: response.user, token: response.token }));
          navigate("/");
          localStorage.setItem("lastUsedAuthMethod", "google");
        }
      } catch (error) {
        console.error("Google user info fetch failed:", error);
      }
    },
    onError: (errorResponse) => {
      console.error("Google Login Error:", errorResponse);
    },
  });

  
    useEffect(() => {
      if (error) {
        const timer = setTimeout(() => {
          setError("");
        }, 5000);
        return () => clearTimeout(timer);
      }
    }, [error]);
  
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${apiURL}/auth/sign-in`,
        { email, password },
        { withCredentials: true }
      );

      const { token, user } = response.data || {};

      if (!user || !user._id) {
        setError("Invalid user data received.");
        return;
      }

      dispatch(setUser({ user, token }));
      localStorage.setItem("lastUsedAuthMethod", "email");
      setIsCompleting(true);

      navigate("/");

 
    } catch (error) {
      console.error("Login error:", error);
      setError(error.response?.data?.error || "Invalid email or password.");
  

      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };

  if (isCompleting) {
    return <Loader text="Login Successful!" />;
  }

  return (
    <div className="flex min-h-screen overflow-hidden bg-white dark:bg-black">
      <Helmet>
        <title>User Sign In - Devplex</title>
      </Helmet>

      {/* Left side - Login form */}
      <div className="w-full    overflow-hidden flex flex-col justify-center">
        {/* <div style={{ width: "100%", height: "100vh", position: "absolute" }}>
          <PrismaticBurst animationType="rotate3d" intensity={2} />
        </div> */}
        <div className="max-w-lg  rounded-xl  overflow-hidden bg-black  z-50 md:px-10 py-10 mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 text-center"
          >
            {/* Logo at the top */}
            <div
              onClick={() => {
                navigate("/");
              }}
              className="flex justify-center mb-6"
            >
              <Logo />
            </div>

            <h1 className="text-2xl md:text-3xl font-medium text-white mb-2">
              Build & Ship
            </h1>
            <h1 className="text-2xl md:text-3xl font-medium text-white">
              Full-Stack Apps in Minutes
            </h1>

            <p className="mt-4 text-gray-400">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/signup")}
                className="text-white underline hover:text-gray-200 transition-colors cursor-pointer"
              >
                Sign up
              </button>
            </p>
          </motion.div>
          <AnimatePresence>
            {error && (
              <motion.div className="mb-6 px-4 p-2 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800 dark:text-red-200">
                      {error}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!showEmailForm ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4 mb-6"
            >
              <div className="flex flex-col space-y-4">
                <button
                  onClick={googleLogin}
                  disabled={isSocialLoading}
                  className="relative flex items-center justify-center w-full py-3 px-6 bg-white hover:bg-gray-100 rounded-full text-black transition-all duration-300 font-medium"
                >
                  <FcGoogle className="mr-3 text-xl" />
                  <span className="text-base">Continue with Google</span>
                  {lastUsedAuthMethod === "google" && (
                    <span className="absolute right-4 -top-3 text-[10px] font-semibold bg-emerald-500 text-white px-2 py-0.5 rounded-full  uppercase tracking-wide">
                      Last used
                    </span>
                  )}
                </button>

                <button className="relative flex items-center justify-center w-full py-3 px-6 bg-zinc-900 hover:bg-zinc-800 rounded-full text-white transition-all duration-300 border border-zinc-800 font-medium">
                  <IoLogoGithub className="mr-3 text-xl" />
                  <span className="text-base">Continue with GitHub</span>
                  {lastUsedAuthMethod === "github" && (
                    <span className="absolute right-4 -top-3 text-[10px] font-semibold bg-emerald-600 text-white px-2 py-0.5 rounded-full  uppercase tracking-wide">
                      Last used
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center my-6">
                <div className="flex-grow border-t border-zinc-800"></div>
                <span className="mx-4 text-zinc-500 text-sm font-medium">
                  OR
                </span>
                <div className="flex-grow border-t border-zinc-800"></div>
              </div>

              <button
                onClick={() => setShowEmailForm(true)}
                className="relative flex items-center justify-center w-full py-3 px-6 bg-zinc-800 hover:bg-zinc-700 text-white rounded-full transition-all duration-300 group"
              >
                <Mail className="mr-3 h-5 w-5" />
                <span className="text-base">Continue with Email</span>
                {lastUsedAuthMethod === "email" && (
                  <span className="absolute right-4 -top-3 text-[10px] font-semibold bg-emerald-600 text-white px-2 py-0.5 rounded-full  uppercase tracking-wide">
                    Last used
                  </span>
                )}
              </button>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div className="group">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="text-gray-400 h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 bg-zinc-900 border text-sm border-zinc-800 rounded-full py-3 px-4 text-white focus:outline-none focus:ring-1 focus:ring-zinc-700 focus:border-zinc-700 transition-all duration-300 pr-10"
                    required
                  />
                  {validateEmail(email) && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg
                        className="h-5 w-5 text-green-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              <div className="group">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="text-gray-400 h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 bg-zinc-900 border text-sm border-zinc-800 rounded-full py-3 px-4 text-white focus:outline-none focus:ring-1 focus:ring-zinc-700 focus:border-zinc-700 transition-all duration-300 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="cursor-pointer absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-400"
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-4 w-4" />
                    ) : (
                      <FiEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="text-center mt-2">
                <p
                  onClick={() => {
                    navigate("/reset-password");
                  }}
                  className="text-white hover:text-gray-300 cursor-pointer text-sm font-medium transition-colors"
                >
                  Forgot Password ?
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="w-full cursor-pointer bg-white text-black py-3 px-4 rounded-full font-medium transition-all duration-300 shadow-lg hover:shadow-white/20 relative overflow-hidden flex items-center justify-center"
              >
                <span className="relative z-10 flex items-center justify-center">
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-black"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Logging In...
                    </>
                  ) : (
                    <>
                      Log In
                      <FiArrowRight className="ml-2" />
                    </>
                  )}
                </span>
              </motion.button>

              <button
                type="button"
                onClick={() => setShowEmailForm(false)}
                className="w-full cursor-pointer bg-zinc-900 hover:bg-zinc-800 text-white py-3 px-4 rounded-full font-medium transition-all duration-300 flex items-center justify-center"
              >
                <FiArrowLeft className="mr-2" />
                Go Back
              </button>
            </motion.form>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center text-xs text-zinc-300 mt-8"
          >
            <p>
              By continuing, you agree to our Terms of Service and Privacy
              Policy.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
