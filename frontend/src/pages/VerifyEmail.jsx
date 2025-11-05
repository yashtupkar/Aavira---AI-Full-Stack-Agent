import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Helmet } from "react-helmet";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

const VerifyEmail = () => {
  const [otp, setOtp] = useState("");
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [otpResendTime, setOtpResendTime] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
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

    // Only allow numeric input
    if (!/^[0-9]*$/.test(value)) return;

    // Update the specific OTP digit
    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);

    // Auto-focus next input if a digit was entered
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      // Move focus to previous input on backspace if current is empty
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

  const handleResendOtp = async () => {
    if (otpResendTime > 0) return;

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?._id;

    if (!userId) {
      toast.error("User not found. Please login again.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const { data } = await axios.post(`${apiURL}/auth/send-verification-otp`, {
        userId,
      });

      if (data.success) {
        toast.success(data.message);
        setOtpResendTime(30);
        setOtpValues(Array(6).fill(""));
        inputRefs.current[0]?.focus();
      } else {
        toast.error(data.message);
        setError(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      setError(err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?._id;

    if (!userId) {
      toast.error("User not found. Please login again.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const { data } = await axios.post(`${apiURL}/auth/verify-account`, {
        userId,
        otp,
      });

      if (data.success) {
        toast.success(data.message || "Email Verified successfully.");
        setSuccess("Email verified successfully!");
        setTimeout(() => navigate("/"), 2000);
      } else {
        toast.error(data.message);
        setError(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      setError(error.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };
  

return (
  <div className="flex min-h-screen overflow-hidden bg-white dark:bg-black">
    <Helmet>
      <title>Account Verification - Devplex</title>
    </Helmet>
    <div className="w-full p-6 md:p-12 lg:p-12 overflow-hidden flex flex-col justify-center">
        <div className="max-w-lg rounded-2xl overflow-hidden bg-black md:backdrop-blur-sm md:px-10 py-4 mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 text-center"
          >
            <h1 className="text-xl md:text-3xl text-gray-900 dark:text-white mb-1">
              Verify Your Email
            </h1>
            <p className="text-xl text-gray-500 dark:text-gray-400">
              Enter the 6-digit code sent to your email address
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

          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-3 text-sm text-green-600 dark:text-green-400 bg-green-100/70 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800"
              >
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSubmit}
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
                    Verify Account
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

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={otpResendTime === 0 ? handleResendOtp : undefined}
                disabled={otpResendTime > 0 || isLoading}
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  otpResendTime > 0 || isLoading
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
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
