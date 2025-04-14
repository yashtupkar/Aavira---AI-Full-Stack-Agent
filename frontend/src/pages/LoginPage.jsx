// import React, { useState } from "react";
// import axios from "axios";
// import { IoLogoGithub } from "react-icons/io";
// import { Link, useNavigate } from "react-router-dom";
// import { toast } from "react-toastify"
// import Navbar from "../components/Navbar";
// import { motion } from "framer-motion";
// import { useGoogleLogin } from "@react-oauth/google";
// import { useDispatch } from "react-redux";
// import { setUser } from "../../redux/authSlice";



// const LoginPage = ({ onClose = () => {} }) => {
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSocialLoading, setIsSocialLoading] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//  const apiURL = import.meta.env.VITE_BASE_URL;
//   const googleLogin = useGoogleLogin({
//     onSuccess: async (tokenResponse) => {
//       try {
//         // Fetch user info from Google API
//         const { data: userInfo } = await axios.get(
//           "https://www.googleapis.com/oauth2/v3/userinfo",
//           {
//             headers: {
//               Authorization: `Bearer ${tokenResponse?.access_token}`,
//             },
//           }
//         );

//         console.log(userInfo);

//         const { data: response } = await axios.post(
//           `${apiURL}/auth/google-login`,
//           userInfo,
//           { withCredentials: true }
//         );

//         if (response.token) {
//           // Dispatch to Redux store
//           dispatch(setUser({ user: response.user, token: response.token }));
//           toast.success("Login Successful!");
//           navigate("/");
//         }
//       } catch (error) {
//         console.error("Google user info fetch failed:", error);
//         toast.error("Something went wrong! Please try again.");
//       }
//     },
//     onError: (errorResponse) => {
//       console.log("Google Login Error:", errorResponse);
//       toast.error("Google login failed. Please try again.");
//     },
//   });

//   const handleGitHubLogin = () => {
//     setIsSocialLoading(true);
//     window.location.href = `${apiURL}/auth/github`;
//   };

//   const validateEmail = (email) => {
//     const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return regex.test(email);
//   };




//   // const handleSubmit = async (e) => {
//   //   e.preventDefault();
//   //   if (!validateEmail(email)) {
//   //     setError("Please enter a valid email address.");
//   //     return;
//   //   }
//   //   setIsLoading(true);
//   //   setError("");

//   //   try {
//   //     const response = await axios.post(`${apiURL}/auth/sign-in`, {
//   //       email,
//   //       password,
//   //     });
//   //     const { token, userId } = response.data;
//   //    toast.success("Login successful!");
//   //    localStorage.setItem("token", token);
//   //    localStorage.setItem("userId", userId);
    
//   //   } catch (error) {
//   //     setError(
//   //       error.response?.data?.message ||
//   //         "Invalid email or password. Please try again."
//   //     );
//   //     setPassword("");
//   //   } finally {
//   //     setIsLoading(false);
//   //   }
//   // };

// const handleSubmit = async (e) => {
//   e.preventDefault();

//   if (!validateEmail(email)) {
//     setError("Please enter a valid email address.");
//     return;
//   }

//   setIsLoading(true);
//   setError("");

//   try {
//     const response = await axios.post(
//       `${apiURL}/auth/sign-in`,
//       { email, password },
//       { withCredentials: true }
//     );

//     console.log("API Response:", response.data); // Debugging line

//     const { token, user } = response.data || {}; // Default to empty object

//     if (!user || !user._id) {
//       setError("Invalid user data received.");
//       return;
//     }

//     dispatch(setUser({ user, token }));
//     navigate("/");
//     toast.success("Login successful!");
//   } catch (error) {
//     console.error("Login error:", error);
//     setError(error.response?.data?.error || "Invalid email or password.");
//     setPassword("");
//   } finally {
//     setIsLoading(false);
//   }
// };

//   return (
//     <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8">
//       <div className="w-full max-w-md sm:max-w-lg md:max-w-xl bg-black p-2 sm:p-8 rounded-2xl z-20 shadow-lg">
//         <div className="flex flex-col items-center text-center mb-8">
//           <img
//             src="/assets/logo.png"
//             alt="Devplex AI Logo"
//             className="h-14 sm:h-16 w-auto mb-2"
//           />
//           <h2 className="text-white text-2xl sm:text-3xl font-bold mb-2">
//             Welcome Back to <br />
//             <span className="text-indigo-500">Devplex</span>
//           </h2>
//           <p className="text-gray-400 text-sm sm:text-base">
//             Continue building, deploying, and collaborating with AI-powered
//             supertools
//           </p>
//         </div>

//         {error && (
//           <div className="mb-4 text-sm text-red-500 text-center">{error}</div>
//         )}

//         <div className="flex items-center my-6">
//           <div className="flex-grow border-t border-gray-600"></div>
//           <span className="mx-4 text-gray-400 text-sm font-medium">
//             Sign in with
//           </span>
//           <div className="flex-grow border-t border-gray-600"></div>
//         </div>

//         <div className="flex flex-row gap-3 mb-6">
//           <button
//             onClick={googleLogin}
//             disabled={isSocialLoading}
//             aria-label="Sign in with Google"
//             className="flex-1 flex gap-2 bg-white hover:bg-gray-100 text-gray-800 font-medium py-2.5 px-4 rounded-xl items-center justify-center transition-all duration-200 shadow-sm hover:shadow disabled:opacity-70"
//           >
//             <img
//               src="/assets/google.png"
//               className="w-5 h-5"
//               alt="Google logo"
//             />
//             Google
//           </button>
//           <button
//             onClick={handleGitHubLogin}
//             disabled={isSocialLoading}
//             aria-label="Sign in with GitHub"
//             className="flex-1 flex gap-2 text-black bg-white font-medium py-2.5 px-4 rounded-xl items-center justify-center transition-all duration-200 shadow-sm hover:shadow disabled:opacity-70"
//           >
//             <IoLogoGithub className="text-2xl" />
//             GitHub
//           </button>
//         </div>

//         <div className="flex items-center my-6">
//           <div className="flex-grow border-t border-gray-600"></div>
//           <span className="mx-4 text-gray-400 text-sm font-medium">
//             or continue with
//           </span>
//           <div className="flex-grow border-t border-gray-600"></div>
//         </div>

//         <form onSubmit={handleSubmit}>
//           <div className="mb-5 relative">
//             <input
//               className="peer w-full px-4 py-3 bg-gray-900 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-transparent border border-gray-600/50"
//               id="email"
//               type="email"
//               placeholder="Email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//             <label
//               htmlFor="email"
//               className="absolute left-4 -top-2.5 text-sm text-gray-400 bg-gray-900 px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-400"
//             >
//               Email
//             </label>
//           </div>

//           <div className="mb-6 relative">
//             <input
//               className="peer w-full px-4 py-3 bg-gray-900 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-transparent border border-gray-600/50"
//               id="password"
//               type="password"
//               placeholder="Password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//             <label
//               htmlFor="password"
//               className="absolute left-4 -top-2.5 text-sm text-gray-400 bg-gray-900 px-1 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-400"
//             >
//               Password
//             </label>
//           </div>

//           <div className="flex items-center justify-between mb-6 text-sm">
//             <label className="flex items-center text-gray-300">
//               <input
//                 id="remember-me"
//                 type="checkbox"
//                 className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 mr-2"
//               />
//               Remember me
//             </label>
//             <a
//               href="#"
//               className="text-blue-400 hover:text-blue-300 transition-colors"
//             >
//               Forgot password?
//             </a>
//           </div>

//           <button
//             type="submit"
//             disabled={isLoading}
//             className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl focus:outline-none focus:shadow-outline transition-all duration-300 flex items-center justify-center disabled:opacity-70"
//           >
//             {isLoading ? (
//               <>
//                 <svg
//                   className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
//                   xmlns="http://www.w3.org/2000/svg"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                 >
//                   <circle
//                     className="opacity-25"
//                     cx="12"
//                     cy="12"
//                     r="10"
//                     stroke="currentColor"
//                     strokeWidth="4"
//                   ></circle>
//                   <path
//                     className="opacity-75"
//                     fill="currentColor"
//                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                   ></path>
//                 </svg>
//                 Signing in...
//               </>
//             ) : (
//               "Sign In"
//             )}
//           </button>
//         </form>

//         <p className="text-center mt-8 text-sm text-gray-400">
//           Don’t have an account?{" "}
//           <span
//             onClick={() => navigate("/signup")}
//             className="text-blue-400 cursor-pointer hover:text-blue-300 font-medium transition-colors"
//           >
//             Create account
//           </span>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;
import React, { useState, useEffect } from "react";
import axios from "axios";
import { IoLogoGithub } from "react-icons/io";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { useGoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";

const LoginPage = ({ onClose = () => {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [currentFeature, setCurrentFeature] = useState(0);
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

  const handleGitHubLogin = () => {
    setIsSocialLoading(true);
    window.location.href = `${apiURL}/auth/github`;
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
      navigate("/");
      toast.success("Login successful!");
    } catch (error) {
      console.error("Login error:", error);
      setError(error.response?.data?.error || "Invalid email or password.");
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };

  // Render feature indicators
  const renderIndicators = () => {
    return (
      <div className="flex space-x-2 mt-6 justify-center">
        {features.map((_, index) => (
          <div
            key={`indicator-${index}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              currentFeature === index ? "w-6 bg-blue-500" : "w-2 bg-gray-700"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-black">
      {/* Right side - Branding/Marketing with interactive elements */}
       <div className="hidden md:flex md:w-1/2 md:flex-col md:justify-center bg-gradient-to-br from-gray-900 via-black to-blue-900 relative overflow-hidden">
             {/* Abstract background elements */}
             <div className="absolute inset-0 opacity-20">
               <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-blue-500 filter blur-3xl"></div>
               <div className="absolute bottom-20 left-20 w-40 h-40 rounded-full bg-indigo-500 filter blur-3xl"></div>
               <div className="absolute top-1/2 left-1/3 w-24 h-24 rounded-full bg-purple-500 filter blur-3xl"></div>
             </div>
     
        
     
             {/* Content container */}
             <div className="relative z-10 flex flex-col items-center justify-center w-full p-12">
             
     
               <motion.div
                 initial={{ y: 20, opacity: 0 }}
                 animate={{ y: 0, opacity: 1 }}
                 transition={{ duration: 0.6 }}
                 className="text-center "
               >
                 <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
                   "Build faster. Launch smarter." <br />
                   <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
                     With Devplex.
                   </span>
                 </h2>
               </motion.div>
     
               {/* Features Carousel */}
               <div className="max-w-md text-center">
                 <motion.div
                   key={`feature-${currentFeature}`}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -20 }}
                   transition={{ duration: 0.5 }}
                   className="mb-6 min-h-40"
                 >
                   <div className="text-5xl mb-4">
                     {features[currentFeature].icon}
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-3">
                     {features[currentFeature].title}
                   </h3>
                   <p className="text-gray-300">
                     {features[currentFeature].description}
                   </p>
                 </motion.div>
     
                 {renderIndicators()}
               </div>
     
        
             </div>
           </div>
      {/* Left side - Login form */}
      <div className="w-full md:w-1/2 p-6 md:p-12 lg:p-16 flex flex-col">
        <div className="max-w-md mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4 "
          >
            <img
              src="/assets/logo.png"
              alt="Devplex AI Logo"
              className="h-10 w-auto"
            />
          
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white text-3xl font-semibold mb-2"
          >
            Sign in
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-gray-400 mb-8"
          >
            Don't have an account?
            <span
              onClick={() => navigate("/signup")}
              className="text-blue-400 hover:text-blue-300 ml-1 cursor-pointer transition-colors"
            >
              Create Account
            </span>
          </motion.p>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-4 p-3 text-sm text-red-400 bg-red-400/10 rounded-lg border border-red-400/20"
            >
              {error}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-3 mb-6"
          >
            <button
              onClick={handleGitHubLogin}
              disabled={isSocialLoading}
              className="flex items-center justify-center w-full py-3 px-4 border border-gray-800 rounded-lg text-white hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md hover:shadow-gray-800/30"
            >
              <IoLogoGithub className="mr-2 text-xl" />
              Sign in with GitHub
            </button>

            <button
              onClick={googleLogin}
              disabled={isSocialLoading}
              className="flex items-center justify-center w-full py-3 px-4 border border-gray-800 rounded-lg text-white hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md hover:shadow-gray-800/30"
            >
              <FcGoogle className="mr-2 text-xl" />
              Sign in with Google
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center my-8"
          >
            <div className="flex-grow border-t border-gray-800"></div>
            <span className="mx-4 text-gray-500 text-sm font-medium">OR</span>
            <div className="flex-grow border-t border-gray-800"></div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-400 text-sm mb-4"
          >
            Enter your email and password below to login
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div className="group">
              <input
                type="email"
                id="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            <div className="group">
              <input
                type="password"
                id="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-black py-3 px-4 rounded-lg font-medium hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-white/10"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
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
                  Signing in...
                </div>
              ) : (
                "Sign in"
              )}
            </motion.button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-6"
          >
            <a
              href="#"
              className="text-gray-400 hover:text-gray-300 text-sm transition-colors"
            >
              Forgot password?
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-auto text-center text-gray-500 text-sm py-4"
        >
          Made with
          <span className="mx-1 animate-pulse inline-block">❤️</span>
          by Devplex
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;