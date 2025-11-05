import axios from "axios";
import {
  PlusCircle,
  Zap,
  Gem,
  Coins,
  Loader2,
  Crown,
  Sparkles,
  Diamond,
  RefreshCw,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const TokenCounter = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [subscriptionDetails, setSubscriptionDetails] = useState(null);
  const popupRef = useRef(null);

  const fetchSubscription = async (isRefresh = false) => {
    try {
      const token = localStorage.getItem("token");

      if (!token || !user?._id) {
        setSubscriptionDetails(null);
        setIsLoading(false);
        return;
      }

      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const response = await axios.get(
        `${apiURL}/api/subscription/my-subscription`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data && response.data.success) {
        setSubscriptionDetails(response.data.data);
      } else {
        setSubscriptionDetails(null);
      }
    } catch (error) {
      console.error("Error fetching subscription details:", error);
      setSubscriptionDetails(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchSubscription();
    } else {
      setIsLoading(false);
    }
  }, [user?._id]);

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

  // Define color schemes based on plan with proper dark mode classes
  const planColors = {
    free: {
      bg: "bg-gradient-to-r from-indigo-100 to-indigo-50 dark:from-indigo-900/50 dark:to-indigo-800/40",
      border: "border-indigo-200 dark:border-indigo-700/60",
      text: "text-indigo-600 dark:text-indigo-400",
      button:
        "bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700",
      progress: "bg-indigo-400 dark:bg-indigo-500",
      iconBg: "bg-indigo-100 dark:bg-indigo-900/40",
      icon: "text-blue-500 dark:text-blue-400",
    },
    starter: {
      bg: "bg-gradient-to-r from-purple-100 to-purple-50 dark:from-purple-900/50 dark:to-purple-800/40",
      border: "border-purple-200 dark:border-purple-700/60",
      text: "text-purple-600 dark:text-purple-400",
      button:
        "bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700",
      progress: "bg-purple-400 dark:bg-purple-500",
      iconBg: "bg-purple-100 dark:bg-purple-900/40",
      icon: "text-purple-500 dark:text-purple-400",
    },
    business: {
      bg: "bg-gradient-to-r from-amber-100 to-amber-50 dark:from-amber-900/50 dark:to-amber-800/40",
      border: "border-amber-200 dark:border-amber-700/60",
      text: "text-amber-600 dark:text-amber-400",
      button:
        "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700",
      progress: "bg-amber-400 dark:bg-amber-500",
      iconBg: "bg-amber-100 dark:bg-amber-900/40",
      icon: "text-amber-500 dark:text-amber-400",
    },
    enterprise: {
      bg: "bg-gradient-to-r from-emerald-100 to-emerald-50 dark:from-emerald-900/50 dark:to-emerald-800/40",
      border: "border-emerald-200 dark:border-emerald-700/60",
      text: "text-emerald-600 dark:text-emerald-400",
      button:
        "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700",
      progress: "bg-emerald-400 dark:bg-emerald-500",
      iconBg: "bg-emerald-100 dark:bg-emerald-900/40",
      icon: "text-emerald-500 dark:text-emerald-400",
    },
  };

  // Normalize plan name and handle common misspellings
  const rawPlan = subscriptionDetails?.plan || "free";
  const planName = rawPlan.toLowerCase();
  // Handle common typos
  const currentPlan =
    planName === "buisness" || planName === "busines" ? "business" : planName;
  const colors = planColors[currentPlan] || planColors.free;

  // Debug: Log plan details to console (remove in production)
  if (process.env.NODE_ENV === "development") {
    console.log("Plan Debug:", {
      rawPlan,
      planName,
      currentPlan,
      hasColors: !!colors,
      hasIcon: currentPlan === "business",
    });
  }

  // Calculate token usage and percentage
  const tokensUsed = subscriptionDetails?.tokensUsed || 0;
  const tokensAllocated =
    subscriptionDetails?.tokensAllocated ||
    (currentPlan === "free" ? 500000 : 0);
  const availableTokens = Math.max(0, tokensAllocated - tokensUsed);
  const usagePercentage =
    tokensAllocated > 0
      ? Math.min(100, (tokensUsed / tokensAllocated) * 100)
      : 0;

  // Format large numbers with K/M suffix
  const formatTokens = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num;
  };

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
        className={`flex items-center gap-2 cursor-pointer ${
          colors.bg
        } px-3 py-1.5 text-sm rounded-full border ${
          colors.border
        } shadow-sm hover:shadow-md transition-all duration-200 group ${
          isLoading ? "opacity-75 cursor-not-allowed" : ""
        }`}
      >
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-full ${colors.iconBg} shadow-sm`}>
            {isLoading ? (
              <Loader2 className={`w-4 h-4 ${colors.icon} animate-spin`} />
            ) : (
              <>
                {currentPlan === "free" && (
                  <Coins className={`w-4 h-4 ${colors.icon}`} />
                )}
                {currentPlan === "starter" && (
                  <Zap className={`w-4 h-4 ${colors.icon}`} />
                )}
                {currentPlan === "business" && (
                  <Diamond className={`w-4 h-4 ${colors.icon}`} />
                )}
                {currentPlan === "enterprise" && (
                  <Crown className={`w-4 h-4 ${colors.icon}`} />
                )}
              </>
            )}
          </div>
          <div className="text-left">
            <p className="text-xs font-medium text-gray-700 dark:text-gray-200">
              {isLoading ? "..." : formatTokens(availableTokens)}
              {!isLoading && (
                <span className="text-[10px] ml-0.5 text-gray-500 dark:text-gray-400">
                  left
                </span>
              )}
            </p>
            <p
              className={`text-[10px] font-semibold capitalize truncate max-w-[60px] ${colors.text}`}
            >
              {isLoading ? "Loading" : currentPlan}
            </p>
          </div>
        </div>
        {!isLoading && (
          <PlusCircle className={`w-4 h-4 ${colors.text} transition-opacity`} />
        )}
      </button>

      {/* Popup */}
      {showPopup && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-zinc-900/80 backdrop-blur-sm rounded-xl shadow-xl border border-gray-200 dark:border-zinc-700 z-50 overflow-hidden">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-md ${colors.iconBg}`}>
                  {currentPlan === "free" && (
                    <Coins className={`w-5 h-5 ${colors.icon}`} />
                  )}
                  {currentPlan === "starter" && (
                    <Zap className={`w-5 h-5 ${colors.icon}`} />
                  )}
                  {currentPlan === "business" && (
                    <Diamond className={`w-5 h-5 ${colors.icon}`} />
                  )}
                  {currentPlan === "enterprise" && (
                    <Crown className={`w-5 h-5 ${colors.icon}`} />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100 capitalize">
                    {currentPlan} Plan
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Token Usage
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    fetchSubscription(true);
                  }}
                  disabled={isRefreshing}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refresh"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-gray-500 dark:text-gray-400 ${
                      isRefreshing ? "animate-spin" : ""
                    }`}
                  />
                </button>
                <button
                  onClick={() => setShowPopup(false)}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <svg
                    className="w-4 h-4 text-gray-500 dark:text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Usage Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span>{formatTokens(tokensUsed)} used</span>
                <span>{formatTokens(tokensAllocated)} total</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${colors.progress} transition-all duration-300`}
                  style={{ width: `${usagePercentage}%` }}
                ></div>
              </div>
              <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 text-center">
                {availableTokens > 0
                  ? `${formatTokens(availableTokens)} remaining`
                  : "No tokens remaining"}
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800/60 rounded-md">
                <span className="text-gray-600 text-sm dark:text-gray-300">
                  Available
                </span>
                <span className="font-medium text-sm text-gray-800 dark:text-gray-200">
                  {formatTokens(availableTokens)}
                </span>
              </div>

              <div className="flex justify-between items-center p-2">
                <span className="text-gray-600 text-sm dark:text-gray-300">
                  Used this month
                </span>
                <span className="font-medium text-sm text-gray-800 dark:text-gray-200">
                  {formatTokens(tokensUsed)}
                </span>
              </div>

              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800/60 rounded-md">
                <span className="text-gray-600 text-sm dark:text-gray-300">
                  Total allocation
                </span>
                <span className="font-medium text-sm text-gray-800 dark:text-gray-200">
                  {formatTokens(tokensAllocated)}
                </span>
              </div>
            </div>

            {currentPlan !== "enterprise" && (
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-start gap-2 mb-3">
                  <Gem className="w-4 h-4 mt-0.5 text-purple-500 dark:text-purple-400 flex-shrink-0" />
                  <p className="text-xs text-gray-600 dark:text-gray-300">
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
                  className={`w-full cursor-pointer text-white py-2 px-4 rounded-md text-xs font-medium transition-all duration-200 flex items-center justify-center gap-2 ${colors.button} shadow-md hover:shadow-lg`}
                >
                  <Zap className="w-4 h-4" />
                  Upgrade Plan
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TokenCounter;
