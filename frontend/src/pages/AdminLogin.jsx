import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { AlertCircle, Mail } from "lucide-react";
import Logo from "../components/globalComponents/Logo";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";
import { Helmet } from "react-helmet";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import Loader from "../components/globalComponents/Loader";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpResendTime, setOtpResendTime] = useState(0);
  const [unauthorized, setUnauthorized] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const navigate = useNavigate();

  const dispatch = useDispatch();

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
      const { data } = await axios.post(`${apiURL}/auth/admin-verification`, {
        email,
        otp,
      });

      if (data.success) {
        toast.success("Admin login successful");
        dispatch(setUser({ user: data.user, token: data.token }));
        setIsCompleting(true);
        navigate("/admin/dashboard");
      } else {
        toast.error(data.error || "OTP verification failed");
        setError(data.error || "OTP verification failed");
      }
    } catch (err) {
      console.error("OTP verification error:", err);
      const errorMessage = err.response?.data?.error || "Verification error";

      if (
        err.response?.status === 401 ||
        errorMessage.toLowerCase().includes("unauthorized")
      ) {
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

  if (isCompleting) {
    return <Loader text="Login Successful!" />;
  }

  return (
    <div className="flex min-h-screen overflow-hidden bg-white dark:bg-black">
      <Helmet>
        <title>Admin Sign In - Devplex</title>
      </Helmet>

      {/* Admin login form */}
      <div className="w-full p-6 md:p-12 lg:p-12 overflow-hidden flex flex-col justify-center">
        <div className="max-w-lg rounded-2xl overflow-hidden bg-black md:backdrop-blur-sm md:px-10 py-4 mx-auto w-full">
          <AnimatePresence>
            {unauthorized && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-6 rounded-lg bg-yellow-100/70 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800"
              >
                <div className="flex flex-col items-center gap-4 text-center">
                  <AlertCircle
                    size={48}
                    strokeWidth={1.5}
                    className="text-yellow-400"
                  />
                  <div>
                    <h3 className="text-xl font-medium text-gray-800 dark:text-gray-100">
                      Oops! Admin Access Only
                    </h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-300 text-sm">
                      This area is just for administrators. <br />
                      If you need access, please reach out to your team admin.
                    </p>
                    <button
                      className="mt-4 px-4 py-2 text-sm bg-blue-100 hover:bg-blue-200 dark:bg-blue-800/50 dark:hover:bg-blue-700/50 text-blue-600 dark:text-blue-300 rounded-full transition-colors cursor-pointer"
                      onClick={() => navigate("/login")}
                    >
                      Back to Login
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!unauthorized && (
            <>
              {!isEmailSent ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8 text-center"
                  >
                    <div
                      onClick={() => navigate("/")}
                      className="flex justify-center mb-3 cursor-pointer"
                    >
                      <Logo />
                    </div>
                    <h1 className="text-xl md:text-3xl text-gray-900 dark:text-white mb-1">
                      Admin Portal Login
                    </h1>
                    <p className="text-xl text-gray-500 dark:text-gray-400">
                      Enter your admin email to receive a verification code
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

                  <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    onSubmit={handleSendOtp}
                    className="space-y-5"
                  >
                    <div className="group">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Mail className="text-gray-400 dark:text-gray-400 h-4 w-4" />
                        </div>
                        <input
                          id="email"
                          type="email"
                          placeholder="admin@yourdomain.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full pl-10 bg-white dark:bg-zinc-900 border text-sm border-gray-300 dark:border-zinc-800 rounded-full py-3 px-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300"
                        />
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading || !email}
                      onMouseEnter={() => setIsHovered(true)}
                      onMouseLeave={() => setIsHovered(false)}
                      className="w-full cursor-pointer bg-indigo-500 text-white py-3 px-4 rounded-full font-medium transition-all duration-300 shadow-lg hover:shadow-blue-500/20 relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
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
                            Sending...
                          </>
                        ) : (
                          <>
                            Send Verification Code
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
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8 text-center"
                  >
                    <h1 className="text-xl md:text-3xl text-gray-900 dark:text-white mb-1">
                      Verify Admin Access
                    </h1>
                    <p className="text-xl text-gray-500 dark:text-gray-400">
                      Enter the 6-digit code sent to {email}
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

                  <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    onSubmit={handleVerifyOtp}
                    className="space-y-5"
                  >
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
                            className="w-12 h-12 text-center text-2xl font-medium border border-gray-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                            autoFocus={index === 0}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                        {otp.length}/6 digits entered
                      </p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading || otp.length !== 6}
                      onMouseEnter={() => setIsHovered(true)}
                      onMouseLeave={() => setIsHovered(false)}
                      className="w-full cursor-pointer bg-indigo-500 text-white py-3 px-4 rounded-full font-medium transition-all duration-300 shadow-lg hover:shadow-blue-500/20 relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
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
                            Verifying...
                          </>
                        ) : (
                          <>
                            Verify & Login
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

                    <div className="flex justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsEmailSent(false);
                          setOtpValues(Array(6).fill(""));
                          setUnauthorized(false);
                        }}
                        className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-colors cursor-pointer"
                      >
                        Use different email
                      </button>
                      <button
                        type="button"
                        onClick={
                          otpResendTime === 0 ? handleSendOtp : undefined
                        }
                        disabled={otpResendTime > 0}
                        className={`text-sm font-medium transition-colors cursor-pointer ${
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
                  </motion.form>
                </>
              )}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-center text-sm mt-6"
              >
                <p className="text-gray-500 dark:text-gray-400">
                  <button
                    onClick={() => navigate("/login")}
                    className="cursor-pointer text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
                  >
                    Back to Login
                  </button>
                </p>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
