import axios from "axios";
import {
  PlusCircle,
  Zap,
  Gem,
  Coins,
  Crown,
  Diamond,
  RefreshCw,
  ChevronRight
} from "lucide-react";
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
  const [fetchedSubscription, setFetchedSubscription] = useState(null);
  const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(true);
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const popupRef = useRef(null);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const fetchSubscriptionDetails = async () => {
    if (!user?._id) return;
    
    try {
      setIsSubscriptionLoading(true);
      const response = await axios.get(`${apiURL}/auth/user/${user._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFetchedSubscription(response.data.subscription || null);
    } catch (error) {
      console.error("Failed to fetch subscription:", error);
    } finally {
      setIsSubscriptionLoading(false);
    }
  };

  // Trigger fetch when user logs in
  useEffect(() => {
    fetchSubscriptionDetails();
  }, [user?._id, token, apiURL]);

  // Loading state
  const isLoading = isSubscriptionLoading;

  // Subscription details
  const subscriptionDetails = useMemo(() => {
    return fetchedSubscription || user?.subscription || null;
  }, [fetchedSubscription, user?.subscription]);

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

  // Enhanced Plan Configuration
  const planConfig = {
    free: {
      icon: Coins,
      color: "text-blue-500 dark:text-blue-400",
      gradient: "from-blue-500 to-cyan-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      progress: "bg-blue-500",
      iconBg: "bg-blue-500/20"
    },
    starter: {
      icon: Zap,
      color: "text-purple-500 dark:text-purple-400",
      gradient: "from-purple-500 to-pink-500",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
      progress: "bg-purple-500",
      iconBg: "bg-purple-500/20"
    },
    business: {
      icon: Diamond,
      color: "text-amber-500 dark:text-amber-400",
      gradient: "from-amber-500 to-orange-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      progress: "bg-amber-500",
      iconBg: "bg-amber-500/20"
    },
    enterprise: {
      icon: Crown,
      color: "text-emerald-500 dark:text-emerald-400",
      gradient: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      progress: "bg-emerald-500",
      iconBg: "bg-emerald-500/20"
    },
  };

  const config = planConfig[currentPlan] || planConfig.free;
  const PlanIcon = config.icon;

  if (!user) return null;

  return (
    <div className="relative z-50" ref={popupRef}>
      {/* Main Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowPopup(!showPopup)}
        disabled={isLoading}
        className={`
            group relative flex items-center gap-2 cursor-pointer outline-none
            pl-2 pr-3 py-1.5 rounded-full
            transition-all duration-300 border
            ${isLoading
            ? "opacity-75 cursor-not-allowed bg-gray-100/50 dark:bg-zinc-800/50 border-gray-200/50 dark:border-zinc-700/50"
            : `bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600`
          }
        `}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Skeleton className="w-5 h-5 rounded-full" />
            <Skeleton className="h-3 w-10" />
          </div>
        ) : (
          <>
            <div className={`
              flex items-center justify-center w-6 h-6 rounded-full 
              ${config.bg} ${config.color}
            `}>
              <PlanIcon size={12} strokeWidth={2.5} />
            </div>

            <div className="flex flex-col items-start leading-none gap-0.5">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 tabular-nums">
                {formatTokens(availableTokens)}
              </span>
            </div>

            <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-700 mx-0.5" />

            <div className="text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-400 transition-colors">
              <PlusCircle size={14} />
            </div>
          </>
        )}
      </motion.button>

      {/* Popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="absolute right-0 mt-2 w-72 rounded-xl shadow-xl shadow-black/10 ring-1 ring-black/5
                       bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-zinc-50/50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${config.bg} ${config.color}`}>
                  <PlanIcon size={14} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-white capitalize flex items-center gap-1.5">
                    {currentPlan}
                    {currentPlan === 'enterprise' && <Crown size={10} className="text-yellow-500" fill="currentColor" />}
                  </h3>
                </div>
              </div>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    setIsRefreshing(true);
                    await fetchSubscriptionDetails();
                  } finally {
                    setIsRefreshing(false);
                  }
                }}
                disabled={isRefreshing}
                className="p-1.5 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                <RefreshCw
                  size={14}
                  className={`${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Usage Section */}
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Monthly Usage</span>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">
                    Resets {subscriptionDetails?.expiresAt ? formatDate(subscriptionDetails.expiresAt) : 'Monthly'}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {formatTokens(tokensUsed)} used
                    </span>
                    <span className="text-zinc-500">
                      {formatTokens(tokensAllocated)} limit
                    </span>
                  </div>

                  <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full bg-gradient-to-r ${config.gradient}`}
                      initial={{ width: "100%" }}
                      animate={{ width: `${remainingPercentage}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="flex p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 items-start gap-2.5">
                  <div className={`p-1 mt-0.5 rounded-full ${config.bg} ${config.color}`}>
                    <PlanIcon size={12} strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      You have <strong className="text-zinc-900 dark:text-white">{formatTokens(availableTokens)}</strong> tokens remaining in your current billing cycle.
                    </p>
                  </div>
                </div>
              </div>

              {/* Upgrade CTA */}
              {currentPlan !== "enterprise" && (
                <div
                  onClick={() => {
                    navigate("/pricing");
                    setShowPopup(false);
                  }}
                  className="group cursor-pointer relative overflow-hidden rounded-lg bg-emerald-500 text-white  py-2.5 px-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5 relative z-10">
                    <Gem size={14} className="text-zinc-300 dark:text-white" />
                    <span className="text-xs font-bold">Upgrade Plan</span>
                  </div>
                  <ChevronRight size={14} className="opacity-60 group-hover:translate-x-0.5 transition-transform relative z-10" />

                  <motion.div
                    className="absolute inset-0 bg-white/10 dark:bg-black/5"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TokenCounter;
