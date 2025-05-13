// import React, { useContext, useState, useEffect } from "react";
// import axios from "axios";
// import { IoLogoGithub } from "react-icons/io";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-hot-toast";
// import Navbar from "../components/Navbar";
// import { AnimatePresence, motion } from "framer-motion";
// import { useGoogleLogin } from "@react-oauth/google";
// import { UserDetailContext } from "../context/UserDetailContext";
// import { useDispatch } from "react-redux";
// import { setUser } from "../../redux/authSlice";
// import { FcGoogle } from "react-icons/fc";
// import HeroBottom from "../components/heroBottom";


// const SignupPage = ({ onClose = () => {} }) => {
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSocialLoading, setIsSocialLoading] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//     const [currentFeature, setCurrentFeature] = useState(0);
  
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const { userDetail, setUserDetail }=useContext(UserDetailContext);
//  const apiURL = import.meta.env.VITE_BASE_URL;
//  const handleGitHubLogin = () => {
//    try {
//      setIsSocialLoading(true);
//      window.location.href = `${apiURL}/auth/github`; // Use environment variable for flexibility
//    } catch (error) {
//      console.error("GitHub Login Error:", error);
//      setIsSocialLoading(false);
//    }
//  };


//   const validateEmail = (email) => {
//     const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return regex.test(email);
//   };

// const handleSubmit = async (e) => {
//   e.preventDefault();

//   if (!validateEmail(email)) {
//     setError("Please enter a valid email address.");
//     return;
//   }

//   setIsLoading(true);
//   setError("");

//   try {
//     const response = await axios.post(`${apiURL}/auth/sign-up`, {
//       email,
//       password,
//     });
//     toast.success("Registration successful! Please Login");
//     localStorage.setItem("token", response.data.token);
//     onClose();
//     navigate("/login");
//   } catch (error) {
//     console.error(error.response); // Log to inspect the error response
//     setError(
//       error.response?.data?.error || "An error occurred. Please try again."
//     );
//    toast.error(
//      error.response?.data?.error || "An error occurred. Please try again."
//    );

//     setPassword("");
//   } finally {
//     setIsLoading(false);
//   }
//   };
  
 



//     const googleLogin = useGoogleLogin({
//       onSuccess: async (tokenResponse) => {
//         try {
//           // Fetch user info from Google API
//           const { data: userInfo } = await axios.get(
//             "https://www.googleapis.com/oauth2/v3/userinfo",
//             {
//               headers: {
//                 Authorization: `Bearer ${tokenResponse?.access_token}`,
//               },
//             }
//           );

//           console.log(userInfo);

       
//           const { data: response } = await axios.post(
//             `${apiURL}/auth/google-login`,
//             userInfo,
//             { withCredentials: true }
//           );

//           if (response.token) {
//             // Dispatch to Redux store
//             dispatch(setUser({ user: response.user, token: response.token }));
//             toast.success("Google Login Successful!");
//             navigate("/");
//           }
//         } catch (error) {
//           console.error("Google user info fetch failed:", error);
//           toast.error("Failed to fetch user info from Google.");
//         }
//       },
//       onError: (errorResponse) => {
//         console.log("Google Login Error:", errorResponse);
//         toast.error("Google login failed. Please try again.");
//       },
//     });
  
  //   const features = [
  //     {
  //       title: "AI-Powered Development",
  //       description:
  //         "Build and deploy faster with our intelligent code generation and optimization.",
  //       icon: "✨",
  //     },
  //     {
  //       title: "Seamless Collaboration",
  //       description:
  //         "Work together in real-time with integrated tools for communication and version control.",
  //       icon: "🤝",
  //     },
  //     {
  //       title: "One-Click Deployment",
  //       description:
  //         "Deploy your applications instantly with our streamlined infrastructure.",
  //       icon: "🚀",
  //     },
  // ];
//     useEffect(() => {
//       const interval = setInterval(() => {
//         setCurrentFeature((prev) => (prev + 1) % features.length);
//       }, 5000);
//       return () => clearInterval(interval);
//     }, []);

//   const renderIndicators = () => {
//     return (
//       <div className="flex space-x-2 mt-6 justify-center">
//         {features.map((_, index) => (
//           <div
//             key={`indicator-${index}`}
//             className={`h-2 rounded-full transition-all duration-300 ${
//               currentFeature === index ? "w-6 bg-blue-500" : "w-2 bg-gray-700"
//             }`}
//           />
//         ))}
//       </div>
//     );
//   };

//   return (
//     <div className="flex min-h-screen bg-black">
//       <div className="hidden md:flex md:w-1/2 md:flex-col md:justify-center bg-gradient-to-br from-gray-900 via-black to-blue-900 relative overflow-hidden">
//         {/* Abstract background elements */}
//         <div className="absolute inset-0 opacity-20">
//           <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-blue-500 filter blur-3xl"></div>
//           <div className="absolute bottom-20 left-20 w-40 h-40 rounded-full bg-indigo-500 filter blur-3xl"></div>
//           <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-purple-500 filter blur-3xl"></div>
//         </div>

//         {/* Content container */}
//         <div className="relative z-10 flex flex-col items-center justify-center w-full p-12">
//           <motion.div
//             initial={{ y: 20, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             transition={{ duration: 0.6 }}
//             className="text-center "
//           >
//             <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
//               "Build faster. Launch smarter." <br />
//               <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
//                 With Devplex.
//               </span>
//             </h2>
//           </motion.div>

//           {/* Features Carousel */}
//           <div className="max-w-md text-center">
//             <motion.div
//               key={`feature-${currentFeature}`}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               transition={{ duration: 0.5 }}
//               className="mb-6 min-h-40"
//             >
//               <div className="text-5xl mb-4">
//                 {features[currentFeature].icon}
//               </div>
//               <h3 className="text-2xl font-bold text-white mb-3">
//                 {features[currentFeature].title}
//               </h3>
//               <p className="text-gray-300">
//                 {features[currentFeature].description}
//               </p>
//             </motion.div>

//             {renderIndicators()}
//           </div>
//         </div>
//       </div>

//       <div className="w-full md:w-1/2 p-6 md:p-12 lg:p-16 flex flex-col">
//         <div className="max-w-md mx-auto w-full">
//           <motion.div
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.5 }}
//             className="mb-4 "
//           >
//             <img
//               src="/assets/logo.png"
//               alt="Devplex AI Logo"
//               className="h-10 w-auto"
//             />
//           </motion.div>
//           <motion.h1
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//             className="text-white text-3xl font-semibold mb-2"
//           >
//             Sign Up
//           </motion.h1>

//           <motion.p
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.3 }}
//             className="text-gray-400 mb-8"
//           >
//             Already have an account?
//             <span
//               onClick={() => navigate("/login")}
//               className="text-blue-400 hover:text-blue-300 ml-1 cursor-pointer transition-colors"
//             >
//               Sign in
//             </span>
//           </motion.p>

//           {/* <AnimatePresence>
//             {error && (
//               <motion.div
//                 key="error-message"
//                 initial={{ opacity: 0, y: -10, height: 0 }}
//                 animate={{ opacity: 1, y: 0, height: "auto" }}
//                 exit={{ opacity: 0, y: -10, height: 0 }}
//                 transition={{ duration: 0.4, ease: "easeInOut" }}
//                 className="mb-4 p-3 text-sm text-red-400 text-center bg-red-400/10 rounded-lg border border-red-400/20"
//               >
//                 {error}
//               </motion.div>
//             )}
//           </AnimatePresence> */}

//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.4 }}
//             className="space-y-3 mb-6"
//           >
//             <button
//               onClick={handleGitHubLogin}
//               disabled={isSocialLoading}
//               className="flex items-center justify-center w-full py-3 px-4 border border-gray-800 rounded-lg text-white hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md hover:shadow-gray-800/30"
//             >
//               <IoLogoGithub className="mr-2 text-xl" />
//               Sign in with GitHub
//             </button>

//             <button
//               onClick={googleLogin}
//               disabled={isSocialLoading}
//               className="flex items-center justify-center w-full py-3 px-4 border border-gray-800 rounded-lg text-white hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md hover:shadow-gray-800/30"
//             >
//               <FcGoogle className="mr-2 text-xl" />
//               Sign in with Google
//             </button>
//           </motion.div>

//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.5 }}
//             className="flex items-center my-8"
//           >
//             <div className="flex-grow border-t border-gray-800"></div>
//             <span className="mx-4 text-gray-500 text-sm font-medium">OR</span>
//             <div className="flex-grow border-t border-gray-800"></div>
//           </motion.div>

//           <motion.p
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.6 }}
//             className="text-gray-400 text-sm mb-4"
//           >
//             Enter your email and password below to Signup.
//           </motion.p>

//           <motion.form
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.7 }}
//             onSubmit={handleSubmit}
//             className="space-y-5"
//           >
//             <div className="group">
//               <input
//                 type="email"
//                 id="email"
//                 placeholder="name@example.com"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>

//             <div className="group">
//               <input
//                 type="password"
//                 id="password"
//                 placeholder="Password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300"
//                 required
//               />
//             </div>

//             <motion.button
//               whileHover={{ scale: 1.02 }}
//               whileTap={{ scale: 0.98 }}
//               type="submit"
//               disabled={isLoading}
//               className="w-full bg-white text-black py-3 px-4 rounded-lg font-medium hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-white/10"
//             >
//               {isLoading ? (
//                 <div className="flex items-center justify-center">
//                   <svg
//                     className="animate-spin -ml-1 mr-2 h-4 w-4 text-black"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   Signing in...
//                 </div>
//               ) : (
//                 "Sign in"
//               )}
//             </motion.button>
//           </motion.form>

//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.8 }}
//             className="text-center mt-6"
//           >
//             <a
//               href="#"
//               className="text-gray-400 hover:text-gray-300 text-sm transition-colors"
//             >
//               Forgot password?
//             </a>
//           </motion.div>
//         </div>

//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 1 }}
//           className="mt-auto text-center text-gray-500 text-sm py-4"
//         >
//           Made with
//           <span className="mx-1 animate-pulse inline-block">❤️</span>
//           by Devplex
//         </motion.div>
//       </div>
//     </div>
//   );
// };

// export default SignupPage;

import React, { useContext, useState, useEffect } from "react";
import axios from "axios";
import { IoLogoGithub } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import { useGoogleLogin } from "@react-oauth/google";
import { UserDetailContext } from "../context/UserDetailContext";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";
import { FcGoogle } from "react-icons/fc";
import { FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { FaCode, FaUsers, FaRocket } from "react-icons/fa";
import DevplexChatUI from "../components/signUpComponent";

// Replace this with your actual logo import


const SignupPage = ({ onClose = () => {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [activePanel, setActivePanel] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const handleGitHubLogin = () => {
    try {
      setIsSocialLoading(true);
      window.location.href = `${apiURL}/auth/github`;
    } catch (error) {
      console.error("GitHub Login Error:", error);
      setIsSocialLoading(false);
    }
  };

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
      toast.success("Registration successful! Please Login");
      localStorage.setItem("token", response.data.token);
      onClose();
      navigate("/login");
    } catch (error) {
      console.error(error.response);
      setError(
        error.response?.data?.error || "An error occurred. Please try again."
      );
      toast.error(
        error.response?.data?.error || "An error occurred. Please try again."
      );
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
    <div className="min-h-screen bg-gray-950 text-white overflow-hidden relative">
      <div className="relative z-10 flex flex-col md:flex-row min-h-screen">
        {/* Left side - Modern interactive showcase */}
        <div className="hidden md:flex md:w-1/2 p-4">
          <DevplexChatUI />
        </div>

        {/* Right side - Signup form */}
        <div className="w-full md:w-1/2 flex flex-col bg-black items-center justify-center p-6 md:p-6 lg:p-16">
          <div className="w-full max-w-sm">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 text-center"
            >
              {/* Logo at the top */}
              <div className="flex justify-center mb-3">
                <img
                  src="/assets/logo.png"
                  onClick={() => {
                    navigate("/");
                  }}
                  alt="Company Logo"
                  className="h-14 w-auto"
                />
              </div>

              <h1 className="text-xl md:text-3xl font-bold text-white mb-1">
                Create your account
              </h1>
              <p className="text-sm  text-gray-400">
                Join Devplex and unlock powerful development tools
              </p>
            </motion.div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-3 text-sm text-red-400 bg-red-900/20 rounded-lg border border-red-800"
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
                className="flex text-sm cursor-pointer items-center justify-center w-full py-3 px-4 bg-gray-900 hover:bg-gray-800 rounded-lg text-white transition-all duration-300 group border border-gray-800"
              >
                <FcGoogle className="mr-3 text-xl" />
                <span>Continue with Google</span>
                <FiArrowRight className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>

              <button
                onClick={handleGitHubLogin}
                disabled={isSocialLoading}
                className="flex text-sm items-center cursor-pointer justify-center w-full py-3 px-4 bg-gray-900 hover:bg-gray-800 rounded-lg text-white transition-all duration-300 group border border-gray-800"
              >
                <IoLogoGithub className="mr-3 text-xl" />
                <span>Continue with GitHub</span>
                <FiArrowRight className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center my-6"
            >
              <div className="flex-grow border-t border-gray-800"></div>
              <span className="mx-4 text-gray-500 text-sm font-medium">
                OR CONTINUE WITH EMAIL
              </span>
              <div className="flex-grow border-t border-gray-800"></div>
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
                  className="block text-sm font-medium text-gray-400 mb-1"
                >
                  Email address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-900 border text-sm border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 pr-10"
                    required
                  />
                  {validateEmail(email) && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg
                        className="h-5 w-5 text-green-400"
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
                  className="block text-sm font-medium text-gray-400 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-900 border text-sm border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="cursor-pointer absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-300"
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-5 w-5" />
                    ) : (
                      <FiEye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  At least 8 characters with a number and symbol
                </div>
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
              <p className="text-gray-400">
                Already have an account?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="cursor-pointer  text-blue-400 hover:text-blue-300 font-medium transition-colors"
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