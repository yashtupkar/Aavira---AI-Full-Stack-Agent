import { RefreshCw, ChevronRight } from "lucide-react";
import { FaCirclePlus } from "react-icons/fa6";
import { useEffect, useRef, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userData } from "../../context/UserDetailContext";
import { AnimatePresence, motion } from "framer-motion";
import { formatDate } from "../../utils/formatters";

// Skeleton component for loading state
const Skeleton = ({ className }) => (
  <div
    className={`animate-pulse bg-gray-200/50 dark:bg-zinc-800/50 rounded ${className}`}
  />
);

const TokenCounter = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { userDetails, refetchUser } = userData();
  const popupRef = useRef(null);

  // Trigger fetch when user logs in
  useEffect(() => {
    if (!user?._id) {
      return;
    }
    
    // If we have user but no userDetails, trigger refetch
    if (!userDetails && refetchUser) {
      refetchUser();
    }
  }, [user?._id]);

  // Loading state
  const isLoading = !!user && !userDetails;

  // Subscription details
  const subscriptionDetails = useMemo(() => {
    return userDetails?.subscription || user?.subscription || null;
  }, [userDetails?.subscription, user?.subscription]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowPopup(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [popupRef]);

  // Plan logic
  const rawPlan = subscriptionDetails?.plan || "free";
  const planName = rawPlan.toLowerCase();
  const currentPlan =
    planName === "buisness" || planName === "busines" ? "business" : planName;

  // Token calculations
  const tokensUsed = subscriptionDetails?.tokensUsed || 0;
  const tokensAllocated = subscriptionDetails?.tokensAllocated || 500000;
  const remainingTokens =
    subscriptionDetails?.remainingTokens ?? tokensAllocated - tokensUsed;
  const availableTokens = Math.max(0, remainingTokens);

  const remainingPercentage =
    tokensAllocated > 0
      ? Math.min(100, (availableTokens / tokensAllocated) * 100)
      : 0;

  const formatTokens = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num?.toString() || "0";
  };

  // Minimal Plan Configuration (no icons)
  const planConfig = {
    free: { dot: "bg-zinc-400", progress: "bg-white" },
    starter: { dot: "bg-blue-400", progress: "bg-blue-400" },
    business: { dot: "bg-amber-400", progress: "bg-amber-400" },
    enterprise: { dot: "bg-emerald-400", progress: "bg-emerald-400" },
  };

  const config = planConfig[currentPlan] || planConfig.free;

  if (!user) return null;

  return (
    <div
      className="relative z-50"
      ref={popupRef}
      onMouseEnter={() => {
        if (typeof window !== "undefined" && window.innerWidth >= 768) {
          setShowPopup(true);
        }
      }}
      onMouseLeave={() => {
        if (typeof window !== "undefined" && window.innerWidth >= 768) {
          setShowPopup(false);
        }
      }}
    >
      {/* Main Trigger Pill */}
      <button
        type="button"
        onClick={() => setShowPopup((prev) => !prev)}
        disabled={isLoading}
        className={`group relative flex items-center gap-2 h-8 pl-2.5 pr-2 rounded-full border transition-colors cursor-pointer outline-none ${
          isLoading
            ? "opacity-60 cursor-not-allowed bg-[#1d1d1c] border-white/10"
            : "bg-[#1d1d1c] hover:bg-[#272726] border-white/10 hover:border-white/20"
        }`}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Skeleton className="w-2 h-2 rounded-full" />
            <Skeleton className="h-3 w-10" />
          </div>
        ) : (
          <>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot} shrink-0`} />
            <span className="text-xs font-medium text-zinc-100 tabular-nums">
              {formatTokens(availableTokens)}
            </span>
            <FaCirclePlus
              size={14}
              className="text-zinc-300 group-hover:text-white transition-colors shrink-0"
            />
          </>
        )}
      </button>

      {/* Popup (pt-2 hover bridge prevents flicker when moving cursor into popover) */}
      <AnimatePresence>
        {showPopup && (
          <div className="absolute right-0 top-full pt-2">
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="w-72 rounded-2xl shadow-2xl bg-[#1d1d1c]/95 backdrop-blur-xl border border-white/10 overflow-hidden"
            >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                <span className="text-xs font-semibold text-white capitalize">
                  {currentPlan} Plan
                </span>
              </div>
              <button
                type="button"
                onClick={async (e) => {
                  e.stopPropagation();
                  if (!refetchUser) return;
                  try {
                    setIsRefreshing(true);
                    await refetchUser();
                  } finally {
                    setIsRefreshing(false);
                  }
                }}
                disabled={isRefreshing}
                aria-label="Refresh credits"
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-zinc-400 hover:text-white cursor-pointer"
              >
                <RefreshCw
                  size={13}
                  className={isRefreshing ? "animate-spin" : ""}
                />
              </button>
            </div>

            <div className="p-4 space-y-3.5">
              {/* Usage Section */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-medium text-zinc-300">
                    Monthly Usage
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Resets{" "}
                    {subscriptionDetails?.expiresAt
                      ? formatDate(subscriptionDetails.expiresAt)
                      : "Monthly"}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="font-medium text-white">
                      {formatTokens(tokensUsed)} used
                    </span>
                    <span className="text-zinc-400">
                      {formatTokens(tokensAllocated)} limit
                    </span>
                  </div>

                  <div className="h-1.5 bg-[#272726] rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${config.progress}`}
                      initial={{ width: "100%" }}
                      animate={{ width: `${remainingPercentage}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="px-3 py-2.5 rounded-xl bg-[#272726] border border-white/10">
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    You have{" "}
                    <strong className="text-white font-medium">
                      {formatTokens(availableTokens)}
                    </strong>{" "}
                    credits remaining in your current billing cycle.
                  </p>
                </div>
              </div>

              {/* Upgrade CTA */}
              {currentPlan !== "enterprise" && (
                <button
                  type="button"
                  onClick={() => {
                    navigate("/pricing");
                    setShowPopup(false);
                  }}
                  className="w-full cursor-pointer rounded-full bg-white hover:bg-zinc-200 text-zinc-950 py-2 px-4 flex items-center justify-between transition-colors"
                >
                  <span className="text-xs font-medium">Upgrade Plan</span>
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TokenCounter;
