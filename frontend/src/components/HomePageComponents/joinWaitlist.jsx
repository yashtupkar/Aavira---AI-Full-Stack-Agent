import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, X, Mail } from "lucide-react";
import axios from "axios";
import BRAND from "../../config/brand";

const JoinWaitlist = () => {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [alreadyExists, setAlreadyExists] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const apiURL = import.meta.env.VITE_BASE_URL;

  const isValidEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setAlreadyExists(false);

    if (!email) {
      setError("Please enter your email address");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(
        `${apiURL}/api/join-waiting-list/add-new`,
        { email },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        if (response.data.alreadyExists) {
          setAlreadyExists(true);
        } else {
          setIsSubmitted(true);
          setShowPopup(true);
          setTimeout(() => {
            setIsSubmitted(false);
            setShowPopup(false);
            setEmail("");
            setAlreadyExists(false);
          }, 4000);
        }
      }
    } catch (err) {
      console.error("Error joining waitlist:", err);

      if (err.response?.status === 400) {
        setError(
          err.response.data.message || "This email is already on our waitlist"
        );
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.code === "ERR_NETWORK") {
        setError("Network error. Please check your connection and try again.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    setTimeout(() => setIsSubmitted(false), 300);
  };

  return (
    <section
      id="waitlist"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-zinc-950 border-t border-zinc-800/70 overflow-hidden"
    >
      {/* Confirmation Modal */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              className="relative bg-[#18181a] border border-white/10 rounded-[26px] p-7 sm:p-8 max-w-md w-full shadow-2xl"
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              transition={{ type: "spring", damping: 22, stiffness: 260 }}
            >
              <button
                type="button"
                onClick={closePopup}
                className="absolute cursor-pointer top-5 right-5 h-8 w-8 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X size={15} />
              </button>

              <div className="text-center mb-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 size={22} />
                </div>
                <h3
                  style={{ fontFamily: "'Syne', sans-serif" }}
                  className="text-xl sm:text-2xl font-semibold text-white mb-2 tracking-[-0.02em]"
                >
                  You&apos;re on the {BRAND.name} waitlist
                </h3>
                <p className="text-sm text-zinc-400">
                  We&apos;ll notify you as soon as early access opens for your account.
                </p>
              </div>

              <div className="flex items-center rounded-xl gap-2.5 mb-6 px-3.5 py-2.5 bg-[#0c0c0e] border border-zinc-800 text-zinc-200 text-sm">
                <Mail size={16} className="text-zinc-400 shrink-0" />
                <p className="truncate">{email}</p>
              </div>

              <button
                type="button"
                onClick={closePopup}
                className="w-full bg-white cursor-pointer text-zinc-950 font-medium py-2.5 rounded-full hover:bg-zinc-200 transition-colors text-sm"
              >
                Continue Exploring
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="p-5 sm:p-10 md:p-12 rounded-2xl sm:rounded-[26px] bg-[#18181a] border border-white/10 shadow-2xl text-center"
        >
          <div
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="w-fit max-w-full mx-auto px-3 sm:px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center justify-center gap-2 text-[11px] sm:text-xs text-zinc-300 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span className="truncate">Early Access • 100+ founders building with {BRAND.name}</span>
          </div>

          <h2
            style={{ fontFamily: "'Syne', sans-serif" }}
            className="text-2xl sm:text-3xl md:text-[38px] font-semibold tracking-[-0.03em] leading-tight text-white mb-3"
          >
            Join the {BRAND.name} waitlist.
          </h2>

          <p className="text-sm sm:text-base text-zinc-400 mb-8 max-w-xl mx-auto leading-relaxed">
            Get priority access to new workspace capabilities, multi-model workflows, and curated templates as they roll out.
          </p>

          {/* Hero-matched Input Pill Bar */}
          <form onSubmit={handleSubmit} className="max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl sm:rounded-full bg-[#272726] border border-white/10 shadow-lg">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setAlreadyExists(false);
                }}
                placeholder="you@company.com"
                className="flex-1 min-w-0 text-sm px-4 py-2.5 bg-transparent text-white placeholder:text-zinc-400 focus:outline-none"
              />

              <button
                type="submit"
                disabled={isSubmitted || isLoading}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl sm:rounded-full bg-white text-zinc-950 hover:bg-zinc-200 text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
              >
                <span>
                  {isLoading
                    ? "Joining..."
                    : isSubmitted
                    ? "Added"
                    : "Join Waitlist"}
                </span>
                {!isSubmitted && !isLoading && <ArrowRight size={14} />}
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 px-4 py-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs sm:text-sm"
              >
                {error}
              </motion.div>
            )}

            {alreadyExists && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs sm:text-sm"
              >
                You&apos;re already on the {BRAND.name} waitlist.
              </motion.div>
            )}

            {isSubmitted && !showPopup && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs sm:text-sm"
              >
                Thank you for joining! We&apos;ll notify you when {BRAND.name} opens access.
              </motion.div>
            )}
          </form>
        </motion.div>
      </div>
    </section>
  );
};

export default JoinWaitlist;
