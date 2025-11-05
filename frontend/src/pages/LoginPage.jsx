import React, { useState, useEffect } from "react";
import axios from "axios";
import { IoLogoGithub } from "react-icons/io";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import { useGoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";
import Loader from "../components/globalComponents/Loader";
import DevplexChatUI from "../components/signUpComponent";
import { FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi";
import { Lock, Mail } from "lucide-react";
import Logo from "../components/globalComponents/Logo";
import { Helmet } from "react-helmet";
import Galaxy from "../ReactBits/GalaxyBackground";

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

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const features = [
    {
      title: "AI-Powered Development",
      description:
        "Build and deploy faster with our intelligent code generation and optimization.",
      icon: "✨",
    },
    {
      title: "Seamless Collaboration",
      description:
        "Work together in real-time with integrated tools for communication and version control.",
      icon: "🤝",
    },
    {
      title: "One-Click Deployment",
      description:
        "Deploy your applications instantly with our streamlined infrastructure.",
      icon: "🚀",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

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
          toast.success("Login Successful!");
          navigate("/");
        }
      } catch (error) {
        console.error("Google user info fetch failed:", error);
        toast.error("Something went wrong! Please try again.");
      }
    },
    onError: (errorResponse) => {
      console.error("Google Login Error:", errorResponse);
      toast.error("Google login failed. Please try again.");
    },
  });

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
      setIsCompleting(true);

      navigate("/");

      toast.success("Login successful!");
    } catch (error) {
      console.error("Login error:", error);
      setError(error.response?.data?.error || "Invalid email or password.");
      toast.error(
        error.response?.data?.error || "An error occurred. Please try again."
      );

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

      {/* <div className="absolute w-full hidden md:block h-screen overflow-hidden z-0">
           <div style={{ width: "100%", height: "100%", position: "relative" }}>
             <Galaxy />
           </div>
         </div> */}
      {/* Left side - Login form */}
      <div className="w-full   p-6 md:p-12 lg:p-12 overflow-hidden flex flex-col justify-center">
        <div className="max-w-lg  rounded-2xl  overflow-hidden  bg-black md:backdrop-blur-sm md:px-10 py-4 mx-auto w-full">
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
              className="flex justify-center mb-3"
            >
              <Logo />
            </div>

            <h1 className="text-xl md:text-3xl  text-gray-900 dark:text-white mb-1">
              Welcome to Devplex
            </h1>
            <p className="text-xl text-gray-500 dark:text-gray-400">
              From idea to deployment, instantly
            </p>
          </motion.div>
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-3 text-sm text-red-600 dark:text-red-400 bg-red-100/70 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4 mb-6"
          >
            <button
              onClick={googleLogin}
              disabled={isSocialLoading}
              className="flex text-sm cursor-pointer items-center justify-center w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full text-gray-800 dark:text-white transition-all duration-300 group border border-gray-200 dark:border-zinc-800"
            >
              <FcGoogle className="mr-3 text-xl" />
              <span>Continue with Google</span>
              <FiArrowRight className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center my-6"
          >
            <div className="flex-grow border-t border-gray-300 dark:border-zinc-800"></div>
            <span className="mx-4 text-gray-400 dark:text-zinc-500 text-sm font-medium">
              OR CONTINUE WITH EMAIL
            </span>
            <div className="flex-grow border-t border-gray-300 dark:border-zinc-800"></div>
          </motion.div>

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
                  <Mail className="text-gray-400 dark:text-gray-400 h-4 w-4" />
                </div>
                <input
                  type="email"
                  id="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 bg-white dark:bg-zinc-900 border text-sm border-gray-300 dark:border-zinc-800 rounded-full py-3 px-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 pr-10"
                  required
                />
                {validateEmail(email) && (
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg
                      className="h-5 w-5 text-green-500 dark:text-green-400"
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
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="text-gray-400 dark:text-gray-400 h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 bg-white dark:bg-zinc-900 border text-sm border-gray-300 dark:border-zinc-800 rounded-full py-3 px-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="cursor-pointer absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" />
                  ) : (
                    <FiEye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-end mt-2"
            >
              <p
                onClick={() => {
                  navigate("/reset-password");
                }}
                className="text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 cursor-pointer text-sm transition-colors"
              >
                Forgot password?
              </p>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="w-full cursor-pointer bg-indigo-500 text-white py-3 px-4 rounded-full font-medium transition-all duration-300 shadow-lg hover:shadow-blue-500/20 relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center">
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <FiArrowRight className="ml-2 transition-transform duration-300 transform group-hover:translate-x-1" />
                  </>
                )}
              </span>
              {isHovered && !isLoading && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 25 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 bg-white opacity-10 rounded-full"
                />
              )}
            </motion.button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center text-sm mt-2 flex flex-col items-center space-y-2"
          >
            <p className="text-gray-500 dark:text-gray-400">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/signup")}
                className="cursor-pointer text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
              >
                Create one
              </button>
            </p>
            <div className="py-3 w-full mt-6 px-5 bg-zinc-900 rounded-full">
              <p className="text-gray-500 dark:text-gray-400">
                Administrator access?{" "}
                <button
                  onClick={() => navigate("/admin-login")}
                  className="cursor-pointer text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
                >
                  Login here
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
