import {
  PlusCircle,
  Zap,
  Gem,
  Coins,
  Crown,
  Diamond,
  RefreshCw,
  Sparkles,
  ChevronRight
} from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userData } from "../../context/UserDetailContext";
import { AnimatePresence, motion } from "framer-motion";

// Skeleton component for loading state
const Skeleton = ({ className }) => (
  <div
    className={`animate-pulse bg-gray-200 dark:bg-zinc-800 rounded ${className}`}
  />
);

const TokenCounter = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { userDetails, refetchUser } = userData();
  const popupRef = useRef(null);
  const hasRequestedRef = useRef(false);

  // Trigger immediate fetch if userDetails is not yet loaded
  useEffect(() => {
    if (!user?._id || !refetchUser || userDetails || hasRequestedRef.current) {
      return;
    }
    hasRequestedRef.current = true;
    refetchUser();
  }, [user?._id, userDetails, refetchUser]);

  // Loading state: only while user is present but userDetails not yet loaded
  const isLoading = !!user && !userDetails;

  // Use memoized subscription from user context to avoid re-renders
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

  // Normalize plan name and handle common misspellings
  const rawPlan = subscriptionDetails?.plan || "free";
  const planName = rawPlan.toLowerCase();
  const currentPlan =
    planName === "buisness" || planName === "busines" ? "business" : planName;

  // Calculate token usage and percentage
  const tokensUsed = subscriptionDetails?.tokensUsed || 0;
  const tokensAllocated = subscriptionDetails?.tokensAllocated || 500000;
  const remainingTokens =
    subscriptionDetails?.remainingTokens ?? tokensAllocated - tokensUsed;
  const availableTokens = Math.max(0, remainingTokens);
  
  // Calculate remaining percentage (starts at 100% and decreases)
  const remainingPercentage =
    tokensAllocated > 0
      ? Math.min(100, (availableTokens / tokensAllocated) * 100)
      : 0;

  // Format large numbers with K/M suffix
  const formatTokens = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num?.toString() || "0";
  };
  
  // ... (planConfig remains same) ...

  // ... (render) ...



  // Plan configuration for icons and subtle accents
  const planConfig = {
    free: {
      icon: Coins,
      color: "text-blue-600 dark:text-blue-400",
      gradient: "from-blue-500 to-indigo-500",
      bg: "bg-blue-50 dark:bg-blue-900/50",
      border: "border-blue-200 dark:border-blue-800/50",
      hover: "hover:bg-blue-100 dark:hover:bg-blue-900/30",
      separator: "bg-blue-200 dark:bg-blue-800/50",
      iconBg: "bg-white dark:bg-blue-900/40"
    },
    starter: {
      icon: Zap,
      color: "text-purple-600 dark:text-purple-400",
      gradient: "from-purple-500 to-pink-500",
      bg: "bg-purple-50 dark:bg-purple-900/50",
      border: "border-purple-200 dark:border-purple-800/50",
      hover: "hover:bg-purple-100 dark:hover:bg-purple-900/30",
      separator: "bg-purple-200 dark:bg-purple-800/50",
      iconBg: "bg-white dark:bg-purple-900/40"
    },
    business: {
      icon: Diamond,
      color: "text-amber-600 dark:text-amber-400",
      gradient: "from-amber-500 to-orange-500",
      bg: "bg-amber-50 dark:bg-amber-900/50",
      border: "border-amber-200 dark:border-amber-800/50",
      hover: "hover:bg-amber-100 dark:hover:bg-amber-900/30",
      separator: "bg-amber-200 dark:bg-amber-800/50",
      iconBg: "bg-white dark:bg-amber-900/40"
    },
    enterprise: {
      icon: Crown,
      color: "text-emerald-600 dark:text-emerald-400",
      gradient: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-50 dark:bg-emerald-900/50",
      border: "border-emerald-200 dark:border-emerald-800/50",
      hover: "hover:bg-emerald-100 dark:hover:bg-emerald-900/30",
      separator: "bg-emerald-200 dark:bg-emerald-800/50",
      iconBg: "bg-white dark:bg-emerald-900/40"
    },
  };

  const config = planConfig[currentPlan] || planConfig.free;
  const PlanIcon = config.icon;

  // Don't render if no user
  if (!user) {
    return null;
  }

  return (
    <div className="relative" ref={popupRef}>
      {/* Token Counter Button */}
      <button
        onClick={() => setShowPopup(!showPopup)}
        disabled={isLoading}
        className={`
            group relative flex items-center gap-2 cursor-pointer outline-none
            pl-1.5 pr-3 py-1.5 rounded-full
            transition-all duration-200
            ${isLoading 
              ? "opacity-75 cursor-not-allowed bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800" 
              : `${config.bg} ${config.border} border ${config.hover} hover:shadow-sm`
            }
        `}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="h-4 w-12" />
          </div>
        ) : (
          <>
            <div className={`flex items-center justify-center w-6 h-6 rounded-full ${config.iconBg} transition-colors shadow-sm`}>
                <PlanIcon className={`w-3.5 h-3.5 ${config.color}`} />
            </div>
            
            <span className={`text-sm font-medium ${config.color} transition-colors tabular-nums`}>
                {formatTokens(availableTokens)}
            </span>

            <div className={`w-px h-3 ${config.separator} mx-0.5`} />

            <PlusCircle className={`w-3.5 h-3.5 ${config.color} opacity-70 group-hover:opacity-100 transition-opacity`} />
          </>
        )}
      </button>

      {/* Popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="absolute right-0 mt-3 w-80 rounded-2xl shadow-2xl shadow-black/20 z-50 origin-top-right
                       border border-gray-200/50 dark:border-white/10 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl overflow-hidden"
          >
            <div className="p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5`}>
                    <PlanIcon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white capitalize">
                      {currentPlan} Plan
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Token Usage
                    </p>
                  </div>
                </div>
                <button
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
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  title="Refresh"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                </button>
              </div>

              {/* Usage Progress Bar */}
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 border border-gray-100 dark:border-white/5 mb-4">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                    <Sparkles size={12} className={config.color} />
                    Available
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {formatTokens(availableTokens)}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${config.gradient}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${remainingPercentage}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-[10px] text-gray-400 dark:text-gray-500 font-medium">
                  <span>{formatTokens(tokensUsed)} used</span>
                  <span>{formatTokens(tokensAllocated)} total</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium block mb-0.5">
                    Used this month
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatTokens(tokensUsed)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium block mb-0.5">
                    Total allocation
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatTokens(tokensAllocated)}
                  </span>
                </div>
              </div>

              {/* Upgrade CTA */}
              {currentPlan !== "enterprise" && (
                <div className="pt-3 border-t border-gray-100 dark:border-white/5">
                  <div className="flex items-start gap-2 mb-3 px-1">
                    <Gem className="w-3.5 h-3.5 mt-0.5 text-indigo-500 shrink-0" />
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      {currentPlan === "free"
                        ? "Upgrade to Starter for more tokens and premium features!"
                        : `Upgrade to ${
                            currentPlan === "starter" ? "Business" : "Enterprise"
                          } for even more benefits!`}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      navigate("/pricing");
                      setShowPopup(false);
                    }}
                    className="w-full group relative overflow-hidden rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black py-2.5 px-4 text-sm font-medium transition-all hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98]"
                  >
                    <div className="relative z-10 flex items-center justify-center gap-2">
                      <Zap className="w-4 h-4" />
                      Upgrade Plan
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300" style={{ mixBlendMode: 'overlay' }} />
                  </button>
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
