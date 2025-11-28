import {
  PlusCircle,
  Zap,
  Gem,
  Coins,
  Crown,
  Diamond,
  RefreshCw,
  Sparkles,
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userData } from "../../context/UserDetailContext";
import { AnimatePresence, motion } from "framer-motion";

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
  const hasRequestedRef = useRef(false);

  // Trigger immediate fetch if userDetails is not yet loaded
  useEffect(() => {
    if (!user?._id || !refetchUser || userDetails || hasRequestedRef.current) {
      return;
    }
    hasRequestedRef.current = true;
    refetchUser();
  }, [user?._id, userDetails, refetchUser]);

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

  // Enhanced Plan Configuration
  const planConfig = {
    free: {
      icon: Coins,
      color: "text-blue-500 dark:text-blue-400",
      gradient: "from-blue-500 to-cyan-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      glow: "shadow-blue-500/20",
      iconBg: "bg-blue-500/20"
    },
    starter: {
      icon: Zap,
      color: "text-purple-500 dark:text-purple-400",
      gradient: "from-purple-500 to-pink-500",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
      glow: "shadow-purple-500/20",
      iconBg: "bg-purple-500/20"
    },
    business: {
      icon: Diamond,
      color: "text-amber-500 dark:text-amber-400",
      gradient: "from-amber-500 to-orange-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      glow: "shadow-amber-500/20",
      iconBg: "bg-amber-500/20"
    },
    enterprise: {
      icon: Crown,
      color: "text-emerald-500 dark:text-emerald-400",
      gradient: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      glow: "shadow-emerald-500/20",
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
            pl-2 pr-3.5 py-1.5 rounded-full backdrop-blur-md
            transition-all duration-300 border
            ${isLoading 
              ? "opacity-75 cursor-not-allowed bg-gray-100/50 dark:bg-zinc-800/50 border-gray-200/50 dark:border-zinc-700/50" 
              : `bg-white/80 dark:bg-zinc-900/80 ${config.border} hover:border-opacity-50 hover:shadow-lg ${config.glow}`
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
            <div className={`
              flex items-center justify-center w-7 h-7 rounded-full 
              ${config.iconBg} ${config.color}
              transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12
            `}>
              <PlanIcon size={14} strokeWidth={2.5} />
            </div>
            
            <div className="flex flex-col items-start leading-none gap-0.5">
           
              <span className={`text-sm font-bold ${config.color} tabular-nums`}>
                {formatTokens(availableTokens)}
              </span>
            </div>

            <div className={`w-px h-6 bg-gray-200 dark:bg-zinc-700 mx-1`} />

            <div className={`
              w-6 h-6 rounded-full flex items-center justify-center
              bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400
              group-hover:bg-gray-200 dark:group-hover:bg-zinc-700
              transition-colors duration-200
            `}>
              <PlusCircle size={14} />
            </div>
          </>
        )}
      </motion.button>

      {/* Popup */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(10px)" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="absolute right-0 mt-4 w-[320px] rounded-3xl shadow-2xl shadow-black/20 
                       border border-white/20 dark:border-white/10 
                       bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl overflow-hidden"
          >
            {/* Decorative Background Gradient */}
            <div className={`absolute top-0 left-0 right-0 h-32 bg-gradient-to-b ${config.gradient} opacity-10`} />
            
            <div className="relative p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`
                    p-2.5 rounded-2xl ${config.bg} border ${config.border}
                    ${config.color} shadow-sm
                  `}>
                    <PlanIcon size={20} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-gray-900 dark:text-white capitalize flex items-center gap-1.5">
                      {currentPlan}
                      {currentPlan === 'enterprise' && <Crown size={12} className="text-yellow-500" fill="currentColor" />}
                    </h3>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Current Plan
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
                  className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <RefreshCw
                    size={16}
                    className={`${isRefreshing ? "animate-spin" : ""}`}
                  />
                </button>
              </div>

              {/* Usage Card */}
              <div className="bg-white/50 dark:bg-black/20 rounded-2xl p-4 border border-gray-100 dark:border-white/5 mb-5 relative overflow-hidden group">
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-1">
                      <Sparkles size={12} className={config.color} />
                      Available Tokens
                    </span>
                    <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                      {formatTokens(availableTokens)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                      Used
                    </span>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      {Math.round(100 - remainingPercentage)}%
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden p-[2px]">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${config.gradient} relative overflow-hidden`}
                    initial={{ width: 0 }}
                    animate={{ width: `${remainingPercentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  >
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      initial={{ x: "-100%" }}
                      animate={{ x: "100%" }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    />
                  </motion.div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="p-3 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-2 mb-1.5">
                    <TrendingUp size={14} className="text-gray-400" />
                    <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Used
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatTokens(tokensUsed)}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Crown size={14} className="text-gray-400" />
                    <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Total
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatTokens(tokensAllocated)}
                  </span>
                </div>
              </div>

              {/* Upgrade CTA */}
              {currentPlan !== "enterprise" && (
                <div className="relative group cursor-pointer" onClick={() => {
                    navigate("/pricing");
                    setShowPopup(false);
                  }}>
                  <div className={`absolute -inset-0.5 bg-gradient-to-r ${config.gradient} rounded-xl opacity-20 group-hover:opacity-40 blur transition duration-500`} />
                  <div
                    className="relative w-full flex items-center justify-between p-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black overflow-hidden"
                  >
                    <div className="flex items-center gap-3 z-10">
                      <div className="w-8 h-8 rounded-lg bg-white/20 dark:bg-black/10 flex items-center justify-center backdrop-blur-sm">
                        <Gem size={16} className="text-white dark:text-black" />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-medium opacity-80">Unlock more power</p>
                        <p className="text-sm font-bold">Upgrade Plan</p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="opacity-60 group-hover:translate-x-1 transition-transform" />
                    
                    {/* Shine Effect */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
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
