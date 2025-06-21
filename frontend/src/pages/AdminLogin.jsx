// import React, { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";
// import axios from "axios";
// import { Lock } from "lucide-react";
// import DevplexChatUI from "../components/signUpComponent";

// const AdminLogin = () => {
//   const [email, setEmail] = useState("");
//   const [otp, setOtp] = useState("");
//   const [otpValues, setOtpValues] = useState(Array(6).fill(""));
//   const [isEmailSent, setIsEmailSent] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [otpResendTime, setOtpResendTime] = useState(0);
//   const navigate = useNavigate();

//   const inputRefs = useRef([]);
//   const apiURL = import.meta.env.VITE_BASE_URL;

//   // Update combined OTP whenever individual digits change
//   useEffect(() => {
//     setOtp(otpValues.join(""));
//   }, [otpValues]);

//   // Countdown timer for OTP resend
//   useEffect(() => {
//     let timer;
//     if (otpResendTime > 0) {
//       timer = setTimeout(() => setOtpResendTime(otpResendTime - 1), 1000);
//     }
//     return () => clearTimeout(timer);
//   }, [otpResendTime]);

//   const handleInput = (e, index) => {
//     const value = e.target.value;

//     // Only allow numeric input
//     if (!/^[0-9]*$/.test(value)) return;

//     // Update the specific OTP digit
//     const newOtpValues = [...otpValues];
//     newOtpValues[index] = value;
//     setOtpValues(newOtpValues);

//     // Auto-focus next input if a digit was entered
//     if (value && index < 5) {
//       inputRefs.current[index + 1].focus();
//     }
//   };

//   const handleKeyDown = (e, index) => {
//     if (e.key === "Backspace" && !otpValues[index] && index > 0) {
//       // Move focus to previous input on backspace if current is empty
//       inputRefs.current[index - 1].focus();
//     }
//   };

//   const handlePaste = (e) => {
//     e.preventDefault();
//     const pasteData = e.clipboardData.getData("text/plain");
//     const pasteDigits = pasteData.replace(/\D/g, "").split("").slice(0, 6);

//     if (pasteDigits.length === 6) {
//       const newOtpValues = [...otpValues];
//       pasteDigits.forEach((digit, i) => {
//         newOtpValues[i] = digit;
//         if (inputRefs.current[i]) {
//           inputRefs.current[i].value = digit;
//         }
//       });
//       setOtpValues(newOtpValues);
//       inputRefs.current[5].focus();
//     }
//   };

//   const handleSendOtp = async (e) => {
//     e.preventDefault();
//     setIsLoading(true);
//     setError("");

//     try {
//       const { data } = await axios.post(
//         `${apiURL}/auth/admin-signin`,
//         { email }
//       );

//       if (data.success) {
//         toast.success("OTP sent to admin email");
//         setIsEmailSent(true);
//         setOtpResendTime(30); // 30 seconds cooldown
//         setOtpValues(Array(6).fill(""));
//         inputRefs.current[0]?.focus();
//       } else {
//         toast.error(data.message || "Failed to send OTP");
//       }
//     } catch (err) {
//       toast.error(err.response?.data?.message || "Error sending OTP");
//       setError(err.response?.data?.message || "Error sending OTP");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleVerifyOtp = async (e) => {
//     e.preventDefault();
//     if (otp.length !== 6) return;

//     setIsLoading(true);
//     setError("");

//     try {
//       const { data } = await axios.post(
//         `${apiURL}/auth/admin-verification`,
//         { email, otp }
//       );

//       if (data.success) {
//         toast.success("Admin login successful");

//         localStorage.setItem("admin_token", data.token);
//         navigate("/admin/dashboard");
//       } else {
//         toast.error(data.message || "OTP verification failed");
//         setError(data.message || "OTP verification failed");
//       }
//     } catch (err) {
//       toast.error(err.response?.data?.message || "Verification error");
//       setError(err.response?.data?.message || "Verification error");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white overflow-hidden relative">
//       <div className="relative z-10 flex flex-col md:flex-row min-h-screen">
//         {/* Left side - Modern interactive showcase */}
//         <div className="hidden md:flex md:w-1/2 p-4">
//           <DevplexChatUI />
//         </div>

//         {/* Right side - Admin login form */}
//         <div className="w-full md:w-1/2 flex flex-col bg-white dark:bg-black items-center justify-center p-6 md:p-6 lg:p-16">
//           <div className="w-full max-w-md bg-white dark:bg-black rounded-2xl overflow-hidden">
//             {/* Email Form */}
//             {!isEmailSent ? (
//               <form onSubmit={handleSendOtp} className="p-8 space-y-6">
//                 <div className="text-center">
//                   <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
//                     Admin Portal Login
//                   </h1>
//                   <p className="text-gray-600 dark:text-gray-400 text-sm">
//                     Enter your admin email to receive a verification code
//                   </p>
//                 </div>

//                 <div className="space-y-2">
//                   <label
//                     htmlFor="email"
//                     className="block text-sm font-medium text-gray-700 dark:text-gray-300"
//                   >
//                     Admin Email
//                   </label>
//                   <div className="relative">
//                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Lock className="text-gray-500 h-5 w-5" />
//                     </div>
//                     <input
//                       id="email"
//                       type="email"
//                       placeholder="admin@yourdomain.com"
//                       value={email}
//                       onChange={(e) => setEmail(e.target.value)}
//                       required
//                       className="pl-10 w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
//                     />
//                   </div>
//                 </div>

//                 {error && (
//                   <p className="text-red-600 dark:text-red-400 text-sm text-center">
//                     {error}
//                   </p>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={isLoading || !email}
//                   className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
//                     !isLoading && email
//                       ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md"
//                       : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
//                   }`}
//                 >
//                   {isLoading ? (
//                     <span className="flex items-center justify-center">
//                       <svg
//                         className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                         xmlns="http://www.w3.org/2000/svg"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                       >
//                         <circle
//                           className="opacity-25"
//                           cx="12"
//                           cy="12"
//                           r="10"
//                           stroke="currentColor"
//                           strokeWidth="4"
//                         ></circle>
//                         <path
//                           className="opacity-75"
//                           fill="currentColor"
//                           d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                         ></path>
//                       </svg>
//                       Sending...
//                     </span>
//                   ) : (
//                     "Send Verification Code"
//                   )}
//                 </button>
//               </form>
//             ) : (
//               <form onSubmit={handleVerifyOtp} className="p-8 space-y-6">
//                 <div className="text-center">
//                   <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
//                     Verify Admin Access
//                   </h1>
//                   <p className="text-gray-600 dark:text-gray-400 text-sm">
//                     Enter the 6-digit code sent to {email}
//                   </p>
//                 </div>

//                 <div className="space-y-4">
//                   <div
//                     className="flex justify-center space-x-3"
//                     onPaste={handlePaste}
//                   >
//                     {[...Array(6)].map((_, index) => (
//                       <input
//                         key={index}
//                         type="text"
//                         inputMode="numeric"
//                         pattern="[0-9]*"
//                         maxLength={1}
//                         value={otpValues[index]}
//                         onChange={(e) => handleInput(e, index)}
//                         onKeyDown={(e) => handleKeyDown(e, index)}
//                         ref={(el) => (inputRefs.current[index] = el)}
//                         className="w-12 h-12 text-center text-2xl font-medium border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#2a2a2a] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
//                         autoFocus={index === 0}
//                       />
//                     ))}
//                   </div>
//                   <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
//                     {otp.length}/6 digits entered
//                   </p>
//                 </div>

//                 {error && (
//                   <p className="text-red-600 dark:text-red-400 text-sm text-center">
//                     {error}
//                   </p>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={isLoading || otp.length !== 6}
//                   className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
//                     !isLoading && otp.length === 6
//                       ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md"
//                       : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
//                   }`}
//                 >
//                   {isLoading ? (
//                     <span className="flex items-center justify-center">
//                       <svg
//                         className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                         xmlns="http://www.w3.org/2000/svg"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                       >
//                         <circle
//                           className="opacity-25"
//                           cx="12"
//                           cy="12"
//                           r="10"
//                           stroke="currentColor"
//                           strokeWidth="4"
//                         ></circle>
//                         <path
//                           className="opacity-75"
//                           fill="currentColor"
//                           d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                         ></path>
//                       </svg>
//                       Verifying...
//                     </span>
//                   ) : (
//                     "Verify & Login"
//                   )}
//                 </button>

//                 <div className="flex justify-between pt-2">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setIsEmailSent(false);
//                       setOtpValues(Array(6).fill(""));
//                     }}
//                     className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-colors"
//                   >
//                     Use different email
//                   </button>
//                   <button
//                     type="button"
//                     onClick={otpResendTime === 0 ? handleSendOtp : undefined}
//                     disabled={otpResendTime > 0}
//                     className={`text-sm font-medium transition-colors ${
//                       otpResendTime > 0
//                         ? "text-gray-400 dark:text-gray-500 cursor-not-allowed"
//                         : "text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
//                     }`}
//                   >
//                     {otpResendTime > 0
//                       ? `Resend code in ${otpResendTime}s`
//                       : "Resend code"}
//                   </button>
//                 </div>
//               </form>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminLogin;

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { AlertCircle, HelpCircle, Lock } from "lucide-react";
import DevplexChatUI from "../components/signUpComponent";
import Logo from "../components/globalComponents/Logo";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpResendTime, setOtpResendTime] = useState(0);
  const [unauthorized, setUnauthorized] = useState(false);
  const navigate = useNavigate();

  const inputRefs = useRef([]);
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Update combined OTP whenever individual digits change
  useEffect(() => {
    setOtp(otpValues.join(""));
  }, [otpValues]);

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer;
    if (otpResendTime > 0) {
      timer = setTimeout(() => setOtpResendTime(otpResendTime - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpResendTime]);

  const handleInput = (e, index) => {
    const value = e.target.value;
    if (!/^[0-9]*$/.test(value)) return;

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);

    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text/plain");
    const pasteDigits = pasteData.replace(/\D/g, "").split("").slice(0, 6);

    if (pasteDigits.length === 6) {
      const newOtpValues = [...otpValues];
      pasteDigits.forEach((digit, i) => {
        newOtpValues[i] = digit;
        if (inputRefs.current[i]) {
          inputRefs.current[i].value = digit;
        }
      });
      setOtpValues(newOtpValues);
      inputRefs.current[5].focus();
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setUnauthorized(false);

    try {
      const { data, status } = await axios.post(
        `${apiURL}/auth/admin-signin`,
        { email },
        { validateStatus: (s) => s < 500 } // Don't throw for 4xx errors
      );

      if (status === 200 && data.success) {
        toast.success("OTP sent to admin email");
        setIsEmailSent(true);
        setOtpResendTime(30);
        setOtpValues(Array(6).fill(""));
        inputRefs.current[0]?.focus();
      } else if (status === 404) {
        setUnauthorized(true);
        toast.error("You are not authorized to access the admin panel");
      } else {
        toast.error(data.error || "Failed to send OTP");
        setError(data.error || "Failed to send OTP");
      }
    } catch (err) {
      console.error("OTP send error:", err);
      toast.error("Error sending OTP");
      setError("Error sending OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    setIsLoading(true);
    setError("");
    setUnauthorized(false);

    try {
      const { data } = await axios.post(
        `${apiURL}/auth/admin-verification`,
        { email, otp }
      );

      if (data.success) {
        toast.success("Admin login successful");
        localStorage.setItem("admin_token", data.token);
        navigate("/admin/dashboard");
      } else {
        toast.error(data.error || "OTP verification failed");
        setError(data.error || "OTP verification failed");
      }
    } catch (err) {
      console.error("OTP verification error:", err);
      const errorMessage = err.response?.data?.error || "Verification error";
      
      if (err.response?.status === 401 || errorMessage.toLowerCase().includes("unauthorized")) {
        setUnauthorized(true);
        toast.error("You are not authorized to access the admin panel");
      } else {
        toast.error(errorMessage);
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white overflow-hidden relative">
      <div className="relative z-10 flex flex-col md:flex-row min-h-screen">
        {/* Left side - Modern interactive showcase */}
        <div className="hidden md:flex md:w-1/2 p-4">
          <DevplexChatUI />
        </div>

        {/* Right side - Admin login form */}
        <div className="w-full md:w-1/2 flex flex-col bg-white dark:bg-black items-center justify-center p-6 md:p-6 lg:p-16">
          <div className="w-full max-w-md bg-white dark:bg-black rounded-2xl overflow-hidden">
            {/* Unauthorized access message */}
{unauthorized && (
  <div className="p-6 mb-6 rounded-lg ">
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="p-2 text-gray-500 dark:text-gray-400">
        <AlertCircle size={48} strokeWidth={1.5} className="text-yellow-400" />
      </div>
      <div>
        <h3 className="text-xl font-medium text-gray-800 dark:text-gray-100">
          Oops! Admin Access Only
        </h3>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          This area is just for administrators. <br />
          If you need access, please reach out to your team admin.
        </p>
        <button 
          className="mt-4 px-4 py-2 text-sm bg-blue-100 hover:bg-blue-200 dark:bg-blue-800/50 dark:hover:bg-blue-700/50 text-blue-600 dark:text-blue-300 rounded-md transition-colors"
          onClick={() => navigate("/login")}
        >
           Back to Login
        </button>
      </div>
    </div>
  </div>
)}

            {!unauthorized && <> {!isEmailSent  ? (
              <form onSubmit={handleSendOtp} className="p-8 space-y-6">
                <div className="text-center">
                       <div onClick={() => {
                  navigate("/");
                }} className="flex justify-center mb-4">
          <Logo/>
            </div>
                  <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    Admin Portal Login
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Enter your admin email to receive a verification code
                  </p>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="text-gray-500 h-5 w-5" />
                    </div>
                    <input
                      id="email"
                      type="email"
                      placeholder="admin@yourdomain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-10 w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {error && !unauthorized && (
                  <p className="text-red-600 dark:text-red-400 text-sm text-center">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                    !isLoading && email
                      ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                      Sending...
                    </span>
                  ) : (
                    "Send Verification Code"
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="p-8 space-y-6">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    Verify Admin Access
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Enter the 6-digit code sent to {email}
                  </p>
                </div>

                <div className="space-y-4">
                  <div
                    className="flex justify-center space-x-3"
                    onPaste={handlePaste}
                  >
                    {[...Array(6)].map((_, index) => (
                      <input
                        key={index}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={otpValues[index]}
                        onChange={(e) => handleInput(e, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        ref={(el) => (inputRefs.current[index] = el)}
                        className="w-12 h-12 text-center text-2xl font-medium border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#2a2a2a] text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        autoFocus={index === 0}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                    {otp.length}/6 digits entered
                  </p>
                </div>

                {error && !unauthorized && (
                  <p className="text-red-600 dark:text-red-400 text-sm text-center">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                    !isLoading && otp.length === 6
                      ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                      Verifying...
                    </span>
                  ) : (
                    "Verify & Login"
                  )}
                </button>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEmailSent(false);
                      setOtpValues(Array(6).fill(""));
                      setUnauthorized(false);
                    }}
                    className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-colors"
                  >
                    Use different email
                  </button>
                  <button
                    type="button"
                    onClick={otpResendTime === 0 ? handleSendOtp : undefined}
                    disabled={otpResendTime > 0}
                    className={`text-sm font-medium transition-colors ${
                      otpResendTime > 0
                        ? "text-gray-400 dark:text-gray-500 cursor-not-allowed"
                        : "text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    }`}
                  >
                    {otpResendTime > 0
                      ? `Resend code in ${otpResendTime}s`
                      : "Resend code"}
                  </button>
                </div>
              </form>
            )}</>}
           
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;