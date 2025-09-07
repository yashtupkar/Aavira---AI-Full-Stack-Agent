import React, { useContext, useState, useEffect } from "react";
import axios from "axios";
import { IoLogoGithub } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";


import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";
import { FcGoogle } from "react-icons/fc";
import { FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { FaCode, FaUsers, FaRocket } from "react-icons/fa";
import DevplexChatUI from "../components/signUpComponent";
import { useGoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import Logo from "../components/globalComponents/Logo";

// Replace this with your actual logo import


const SignupPage = ({ onClose = () => {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
 const [isHovered, setIsHovered] = useState(false);

 

  const [passwordStrength, setPasswordStrength] = useState({
    strength: "",
    message: "",
    isStrong: false,
  });

  // Password strength checker
  useEffect(() => {
    if (password.length === 0) {
      setPasswordStrength({
        strength: "",
        message: "",
        isStrong: false,
      });
      return;
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLongEnough = password.length >= 8;

    const strengthPoints = [
      hasUpperCase,
      hasLowerCase,
      hasNumber,
      hasSpecialChar,
      isLongEnough,
    ].filter(Boolean).length;

    let strength, message, isStrong;

    if (strengthPoints <= 2) {
      strength = "Weak";
      message = "Your password is too weak and short";
      isStrong = false;
    } else if (strengthPoints <= 4) {
      strength = "Medium";
      message = "Good! Your password is medium strength. ";
      isStrong = false;
    } else {
      strength = "Strong";
      message = "Excellent! Your password is strong and secure.";
      isStrong = true;
    }

    setPasswordStrength({
      strength,
      message,
      isStrong,
    });
  }, [password]);

  const navigate = useNavigate();
  const dispatch = useDispatch();


  const apiURL = import.meta.env.VITE_BASE_URL;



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
      const response = await axios.post(`${apiURL}/auth/sign-up`, {
        email,
        password,
      });

      const { token, user } = response.data; 

      toast.success("Registration successful! OTP sent to your email.");
      localStorage.setItem("user", JSON.stringify(user)); // Store user info
      localStorage.setItem("token", token); // Store auth token
      localStorage.setItem("isNewUser", "true");
   dispatch(setUser({ user, token }));
      onClose();
      navigate("/verify-account");
    } catch (error) {
      console.error(error.response);
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "An error occurred. Please try again.";

      setError(message);
      toast.error(message);
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };
  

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
          toast.success("Google Login Successful!");
          navigate("/");
        }
      } catch (error) {
        console.error("Google user info fetch failed:", error);
        toast.error("Failed to fetch user info from Google.");
      }
    },
    onError: (errorResponse) => {
      console.log("Google Login Error:", errorResponse);
      toast.error("Google login failed. Please try again.");
    },
  });
return (
  <div className="min-h-screen  bg-white dark:bg-gray-950 text-gray-900 dark:text-white overflow-hidden relative">
    <div className="relative z-10 flex flex-col md:flex-row min-h-screen">
      {/* Left side - Modern interactive showcase */}
      <div className="hidden md:flex md:w-1/2 p-4">
        <DevplexChatUI />
      </div>

      {/* Right side - Signup form */}
      <div className="w-full h-screen md:w-1/2 flex flex-col bg-white dark:bg-black items-center justify-center p-6 md:p-6 lg:p-16">
        <div className="w-full max-w-sm">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 text-center"
          >
            {/* Logo at the top */}
            <div onClick={() => {
                 navigate("/");
               }} className="flex justify-center mb-3">
             <Logo/>
            </div>

            <h1 className="text-xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
              Create your account
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Join Devplex and unlock powerful development tools
            </p>
          </motion.div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-3 text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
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
              className="flex text-sm cursor-pointer items-center justify-center w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800 rounded-lg text-gray-800 dark:text-white transition-all duration-300 group border border-gray-200 dark:border-gray-800"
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
            <div className="flex-grow border-t border-gray-300 dark:border-gray-800"></div>
            <span className="mx-4 text-gray-500 text-sm font-medium">
              OR CONTINUE WITH EMAIL
            </span>
            <div className="flex-grow border-t border-gray-300 dark:border-gray-800"></div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
           <div className="group">
                       <label
                         htmlFor="email"
                         className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1"
                       >
                         Email address
                       </label>
                       <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                           <Mail className="text-gray-400 dark:text-gray-500 h-5 w-5" />
                         </div>
                         <input
                           type="email"
                           id="email"
                           placeholder="Email"
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           className="w-full pl-10 bg-white dark:bg-gray-900 border text-sm border-gray-300 dark:border-gray-800 rounded-lg py-3 px-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 pr-10"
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
             <label
                            htmlFor="password"
                            className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1"
                          >
                            Password
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Lock className="text-gray-400 dark:text-gray-500 h-5 w-5" />
                            </div>
                            <input
                              type={showPassword ? "text" : "password"}
                              id="password"
                              placeholder="••••••••"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="w-full pl-10 bg-white dark:bg-gray-900 border text-sm border-gray-300 dark:border-gray-800 rounded-lg py-3 px-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 pr-10"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="cursor-pointer absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
                            >
                              {showPassword ? (
                                <FiEyeOff className="h-5 w-5" />
                              ) : (
                                <FiEye className="h-5 w-5" />
                              )}
                            </button>
                          </div>

              {/* Password strength indicator */}
              {password && (
                <div className="flex flex-col mt-4 items-center justify-center gap-2">
                  <div className="mt-2 w-full grid grid-cols-3 gap-2 items-center">
                    <div
                      className={`h-2 rounded-full ${
                        passwordStrength.strength === "Weak"
                          ? "bg-red-500"
                          : passwordStrength.strength === "Medium"
                          ? "bg-yellow-500"
                          : "bg-green-500"
                      }`}
                    ></div>

                    <div
                      className={`h-2 rounded-full ${
                        passwordStrength.strength === "Medium"
                          ? "bg-yellow-500"
                          : passwordStrength.strength === "Strong"
                          ? "bg-green-500"
                          : "bg-gray-300 dark:bg-gray-700"
                      }`}
                    ></div>
                    <div
                      className={`h-2 rounded-full ${
                        passwordStrength.strength === "Strong"
                          ? "bg-green-500"
                          : "bg-gray-300 dark:bg-gray-700"
                      }`}
                    ></div>
                  </div>
                  <span
                    className={`text-sm text-center w-full ${
                      passwordStrength.strength === "Weak"
                        ? "text-red-600 dark:text-red-500"
                        : passwordStrength.strength === "Medium"
                        ? "text-yellow-600 dark:text-yellow-500"
                        : "text-green-600 dark:text-green-500"
                    }`}
                  >
                    {passwordStrength.message}
                  </span>
                </div>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="w-full cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 px-4 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-blue-500/20 relative overflow-hidden"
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Get started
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
            className="text-center text-sm mt-2"
          >
            <p className="text-gray-600 dark:text-gray-400">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="cursor-pointer text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
              >
                Sign in
              </button>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  </div>
);
};

export default SignupPage;