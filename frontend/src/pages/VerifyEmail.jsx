import { Clock, Mail } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import DevplexChatUI from "../components/signUpComponent";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import Logo from "../components/globalComponents/Logo";
import { Helmet } from "react-helmet";

const VerifyEmail = () => {
  const [otp, setOtp] = useState("");
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const [isResendDisabled, setIsResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  const apiURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    setOtp(otpValues.join(""));
  }, [otpValues]);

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

  const handleResendOtp = () => {
    setIsResendDisabled(true);
    let timer = 30;

    const interval = setInterval(() => {
      timer -= 1;
      setCountdown(timer);

      if (timer <= 0) {
        clearInterval(interval);
        setIsResendDisabled(false);
        setCountdown(30);
      }
    }, 1000);

    console.log("Resending OTP...");
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Call this first

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?._id;

    if (!userId) {
      toast.error("User not found. Please login again.");
      return;
    }

    try {
      const { data } = await axios.post(`${apiURL}/auth/verify-account`, {
        userId,
        otp, // Ensure `otp` is defined (probably from useState)
      });

      
        const isNewUser = JSON.parse(localStorage.getItem("isNewUser"));

        if (data.success) {
          toast.success("Email Verified successfully.");
          if (isNewUser) {
            navigate("/profile-setup");
          } else {
            navigate("/");
          }
        }
   
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };
  

return (
  <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white overflow-hidden relative">
    <Helmet>
      <title>Account Verification - Devplex</title>
    </Helmet>
    <div className="relative z-10 flex flex-col md:flex-row min-h-screen">
      {/* Left side - Modern interactive showcase */}
      <div className="hidden md:flex md:w-1/2 p-4">
        <DevplexChatUI />
      </div>

      {/* Right side - Verification form */}
      <div className="w-full md:w-1/2 flex flex-col bg-white dark:bg-black items-center justify-center p-6 md:p-6 lg:p-16">
        <div className="rounded-2xl  overflow-hidden w-full max-w-md ">
          <div className="p-8">
            <div className="text-center mb-8">
              <div className="mx-auto flex items-center justify-center h-12 mb-4">
                <Logo />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                Verify Your Email
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                We've sent a 6-digit OTP to your email address
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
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
                      className="w-12 h-12 text-center text-2xl font-medium bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 dark:text-white"
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                  {otp.length}/6 digits entered
                </p>
              </div>

              <button
                type="submit"
                disabled={otp.length !== 6}
                className={`w-full flex items-center justify-center py-3 px-4 rounded-lg shadow-md transition-all duration-200 ${
                  otp.length === 6
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                }`}
              >
                Verify Account
              </button>

              <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                <p className="flex items-center justify-center gap-1">
                  <Clock className="h-4 w-4" />
                  Didn't receive code?{" "}
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isResendDisabled}
                    className={`font-medium ${
                      isResendDisabled
                        ? "text-gray-400 dark:text-gray-500"
                        : "text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
                    }`}
                  >
                    {isResendDisabled
                      ? `Resend in ${countdown}s`
                      : "Resend OTP"}
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};

export default VerifyEmail;
