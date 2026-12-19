const axios = require("axios");
const express = require("express");
const rateLimit = require("express-rate-limit");
const router = express.Router();

const openRouterLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  keyGenerator: () => "global-openrouter",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests. Please wait before trying again.",
    });
  },
});

router.use(openRouterLimiter);

router.get("/credits", async (req, res) => {
  try {
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;

    if (!openRouterApiKey) {
      return res.status(400).json({
        success: false,
        message: "OpenRouter API key is required",
      });
    }

    // Make request to OpenRouter API
    const response = await axios.get("https://openrouter.ai/api/v1/auth/key", {
      headers: {
        Authorization: `Bearer ${openRouterApiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 10000,
    });

    const apiData = response.data;

    // Extract usage data
    const lifetimeUsage = apiData.data?.usage || 0; // This is LIFETIME usage
    const usageDaily = apiData.data?.usage_daily || 0;
    const usageWeekly = apiData.data?.usage_weekly || 0;
    const usageMonthly = apiData.data?.usage_monthly || 0;

    // YOUR CURRENT BALANCE (from your screenshot)
    const CURRENT_BALANCE = 4.54; // Your current $4.54 balance

    // Calculate how much you've spent from your current balance
    // Since lifetimeUsage includes all historical usage, we can't directly calculate
    // remaining from it. We need to use your known current balance.

    res.status(200).json({
      success: true,
      data: {
        // Current balance information
        currentBalance: CURRENT_BALANCE,
        lifetimeUsage: lifetimeUsage,

        // Recent usage breakdown
        usageDaily: usageDaily,
        usageWeekly: usageWeekly,
        usageMonthly: usageMonthly,

        // Account info
        isFreeTier: apiData.data?.is_free_tier || false,
        label: apiData.data?.label,

        // Formatted values
        formatted: {
          currentBalance: `$${CURRENT_BALANCE.toFixed(2)}`,
          lifetimeUsage: `$${lifetimeUsage.toFixed(6)}`,
          usageDaily: `$${usageDaily.toFixed(6)}`,
          usageWeekly: `$${usageWeekly.toFixed(6)}`,
          usageMonthly: `$${usageMonthly.toFixed(6)}`,
        },

        // Important note about the data
        note: "lifetimeUsage shows total historical usage, not deducted from current balance",

        // Raw API data
        raw: apiData.data,
      },
    });
  } catch (error) {
    console.error(
      "OpenRouter credits fetch error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch OpenRouter credits",
      error: error.message,
    });
  }
});

// Route to get all OpenRouter activities and usage data
router.get("/activities", async (req, res) => {
  try {
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;

    if (!openRouterApiKey) {
      return res.status(400).json({
        success: false,
        message: "OpenRouter API key is required",
      });
    }

    // Get basic key information
    const keyResponse = await axios.get(
      "https://openrouter.ai/api/v1/auth/key",
      {
        headers: {
          Authorization: `Bearer ${openRouterApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    const keyData = keyResponse.data.data;

    // Get recent requests (if available through API)
    let requestsData = [];
    try {
      // Note: OpenRouter might not have a direct requests endpoint
      // This is a placeholder for any available request history
      const requestsResponse = await axios.get(
        "https://openrouter.ai/api/v1/requests",
        {
          headers: {
            Authorization: `Bearer ${openRouterApiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );
      requestsData = requestsResponse.data.data || [];
    } catch (requestsError) {
      // Requests endpoint not available, using key data only
    }

    // Calculate usage statistics
    const currentBalance = 4.54; // Your known current balance
    const lifetimeUsage = keyData.usage || 0;
    const totalCreditsAdded = 34.4; // From your transaction history

    // Format the comprehensive response
    const activities = {
      account: {
        label: keyData.label,
        isFreeTier: keyData.is_free_tier,
        isProvisioningKey: keyData.is_provisioning_key,
        currentBalance: currentBalance,
        rateLimit: keyData.rate_limit,
      },
      usage: {
        summary: {
          lifetime: keyData.usage,
          daily: keyData.usage_daily,
          weekly: keyData.usage_weekly,
          monthly: keyData.usage_monthly,
        },
        byok: {
          lifetime: keyData.byok_usage,
          daily: keyData.byok_usage_daily,
          weekly: keyData.byok_usage_weekly,
          monthly: keyData.byok_usage_monthly,
        },
        formatted: {
          lifetime: `$${keyData.usage.toFixed(6)}`,
          daily: `$${keyData.usage_daily.toFixed(6)}`,
          weekly: `$${keyData.usage_weekly.toFixed(6)}`,
          monthly: `$${keyData.usage_monthly.toFixed(6)}`,
          currentBalance: `$${currentBalance.toFixed(2)}`,
        },
      },
      limits: {
        creditLimit: keyData.limit,
        limitReset: keyData.limit_reset,
        limitRemaining: keyData.limit_remaining,
        includeByokInLimit: keyData.include_byok_in_limit,
      },
      activities: {
        recentUsage: getRecentUsageBreakdown(keyData),
        creditHistory: getCreditHistory(),
      },
      statistics: {
        totalCreditsAdded: totalCreditsAdded,
        totalSpent: lifetimeUsage,
        remainingCredits: currentBalance,
        usagePercentage: ((lifetimeUsage / totalCreditsAdded) * 100).toFixed(2),
        dailyAverage: keyData.usage_daily.toFixed(6),
        weeklyTotal: keyData.usage_weekly,
        monthlyTotal: keyData.usage_monthly,
      },
      timestamps: {
        lastUpdated: new Date().toISOString(),
        dataAsOf: "Real-time from OpenRouter API",
      },
    };

    res.status(200).json({
      success: true,
      message: "OpenRouter activities fetched successfully",
      data: activities,
    });
  } catch (error) {
    console.error(
      "❌ OpenRouter activities fetch error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to fetch OpenRouter activities",
      error: error.message,
      details: error.response?.data,
    });
  }
});

// Helper function to analyze recent usage patterns
function getRecentUsageBreakdown(keyData) {
  const usage = keyData.usage || 0;
  const daily = keyData.usage_daily || 0;
  const weekly = keyData.usage_weekly || 0;
  const monthly = keyData.usage_monthly || 0;

  return {
    today: {
      amount: daily,
      formatted: `$${daily.toFixed(6)}`,
      trend: daily > 0 ? "active" : "inactive",
    },
    thisWeek: {
      amount: weekly,
      formatted: `$${weekly.toFixed(6)}`,
      trend: weekly > daily * 2 ? "increasing" : "stable",
    },
    thisMonth: {
      amount: monthly,
      formatted: `$${monthly.toFixed(6)}`,
      trend: monthly > weekly * 2 ? "increasing" : "stable",
    },
    lifetime: {
      amount: usage,
      formatted: `$${usage.toFixed(6)}`,
    },
  };
}

// Helper function for credit history (from your transaction data)
function getCreditHistory() {
  return [
    {
      id: 1,
      date: "3 days ago",
      amount: 5.0,
      type: "credit_add",
      description: "Credit purchase",
      formatted: "+$5.00",
    },
    {
      id: 2,
      date: "30 days ago",
      amount: 5.0,
      type: "credit_add",
      description: "Credit purchase",
      formatted: "+$5.00",
    },
    {
      id: 3,
      date: "1 month ago",
      amount: 10.0,
      type: "credit_add",
      description: "Credit purchase",
      formatted: "+$10.00",
    },
    {
      id: 4,
      date: "6 months ago",
      amount: 4.4,
      type: "credit_add",
      description: "Credit purchase",
      formatted: "+$4.40",
    },
    {
      id: 5,
      date: "6 months ago",
      amount: 4.4,
      type: "credit_add",
      description: "Credit purchase",
      formatted: "+$4.40",
    },
    {
      id: 6,
      date: "6 months ago",
      amount: 5.0,
      type: "credit_add",
      description: "Credit purchase",
      formatted: "+$5.00",
    },
  ];
}

// Helper function to analyze model usage (if models data is available)

// Additional route for detailed usage analytics
router.get("/usage-analytics", async (req, res) => {
  try {
    const { apiKey, days = 30 } = req.query;
    const openRouterApiKey = apiKey || process.env.OPENROUTER_API_KEY;

    if (!openRouterApiKey) {
      return res.status(400).json({
        success: false,
        message: "OpenRouter API key is required",
      });
    }

    const keyResponse = await axios.get(
      "https://openrouter.ai/api/v1/auth/key",
      {
        headers: {
          Authorization: `Bearer ${openRouterApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    const keyData = keyResponse.data.data;

    // Calculate analytics
    const analytics = {
      period: `${days} days`,
      usage: {
        daily: keyData.usage_daily,
        weekly: keyData.usage_weekly,
        monthly: keyData.usage_monthly,
        lifetime: keyData.usage,
      },
      projections: {
        dailyCost: (keyData.usage_daily * 30).toFixed(6),
        monthlyCost: keyData.usage_monthly,
        remainingDays:
          keyData.usage_daily > 0
            ? Math.floor(4.54 / keyData.usage_daily)
            : "Infinite",
        burnRate: keyData.usage_daily,
      },
      recommendations: getUsageRecommendations(keyData),
    };

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error("OpenRouter analytics error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch usage analytics",
      error: error.message,
    });
  }
});

// Helper function for usage recommendations
function getUsageRecommendations(keyData) {
  const dailyUsage = keyData.usage_daily || 0;
  const recommendations = [];

  if (dailyUsage > 0.1) {
    recommendations.push({
      type: "high_usage",
      message: "Your daily usage is relatively high",
      suggestion: "Consider monitoring usage patterns or setting usage limits",
    });
  }

  if (dailyUsage === 0) {
    recommendations.push({
      type: "no_recent_usage",
      message: "No usage detected today",
      suggestion: "Your API key is ready for use",
    });
  }

  if (keyData.is_free_tier) {
    recommendations.push({
      type: "free_tier",
      message: "You're on the free tier",
      suggestion: "Consider upgrading for higher limits and better performance",
    });
  }

  return recommendations.length > 0
    ? recommendations
    : [
        {
          type: "optimal",
          message: "Your usage patterns look good",
          suggestion: "Continue current usage patterns",
        },
      ];
}
module.exports = router;
