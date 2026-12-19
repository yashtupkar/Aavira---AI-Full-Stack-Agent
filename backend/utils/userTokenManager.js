const Subscription = require("../models/Subscription");
const TokenUsageLog = require("../models/TokenUsageLog");
const User = require("../models/User");

const checkUserTokens = async (userId, requiredTokens = 0) => {
  try {
    if (!userId) {
      return { success: true, subscription: null }; // Allow unauthenticated requests
    }

    // Find active subscription
    const subscription = await Subscription.findOne({
      userId: userId,
      status: "active",
    });

    if (!subscription) {
      return {
        success: false,
        error: {
          status: 403,
          message: "No active subscription found",
        },
      };
    }

    // Check if subscription has expired
    if (subscription.expiresAt && new Date() > subscription.expiresAt) {
      return {
        success: false,
        error: {
          status: 403,
          message: "Subscription has expired",
        },
      };
    }

    // Calculate remaining tokens
    const remainingTokens =
      subscription.tokensAllocated - subscription.tokensUsed;

    // Check if user has sufficient tokens for the required operation
    if (remainingTokens <= 0) {
      return {
        success: false,
        error: {
          status: 403,
          message: "Token limit reached. Please upgrade your plan.",
          data: {
            tokensAllocated: subscription.tokensAllocated,
            tokensUsed: subscription.tokensUsed,
            remainingTokens: remainingTokens,
          },
        },
      };
    }

    // Check if user has enough tokens for the specific operation
    if (requiredTokens > 0 && remainingTokens < requiredTokens) {
      return {
        success: false,
        error: {
          status: 403,
          message: `Insufficient tokens. This operation requires ${requiredTokens} tokens, but you only have ${remainingTokens} remaining.`,
          data: {
            requiredTokens,
            remainingTokens,
            tokensAllocated: subscription.tokensAllocated,
            tokensUsed: subscription.tokensUsed,
          },
        },
      };
    }

    return {
      success: true,
      subscription,
      remainingTokens,
    };
  } catch (error) {
    console.error("Token check error:", error);
    return {
      success: false,
      error: {
        status: 500,
        message: "Error checking token availability",
      },
    };
  }
};

const deductUserTokens = async (
  userId,
  subscription,
  tokensUsed,
  usageData = {}
) => {
  try {
    if (!userId || !subscription || !tokensUsed) {
      return { success: true }; // Skip for unauthenticated or invalid requests
    }

    // Update using MongoDB operations to avoid race conditions
    const result = await Subscription.findByIdAndUpdate(
      subscription._id,
      {
        $inc: {
          tokensUsed: tokensUsed,
          remainingTokens: -tokensUsed,
        },
      },
      { new: true } // Return the updated document
    );

    // Create Token Usage Log
    try {
      const modelName = usageData.model || "unknown";
      const actualUsage = usageData.usage || {};
      const requestType = usageData.requestType || "chat"; // Default to chat if not provided

      // Fetch user details for the log
      const user = await User.findById(userId).select("username email");

      await TokenUsageLog.create({
        userId,
        username: user ? user.username : "",
        email: user ? user.email : "",
        model: modelName,
        promptTokens:
          actualUsage.prompt_tokens || actualUsage.promptTokens || 0,
        completionTokens:
          actualUsage.completion_tokens || actualUsage.completionTokens || 0,
        totalTokens: tokensUsed,
        costUSD: (() => {
          const c = actualUsage.cost;
          if (typeof c === "number") return c;
          if (c && typeof c.total_cost === "number") return c.total_cost;
          if (typeof actualUsage.total_cost === "number")
            return actualUsage.total_cost;
          if (typeof actualUsage.costUSD === "number")
            return actualUsage.costUSD;
          return 0;
        })(),
        subscriptionPlan: subscription.plan,
        requestType: requestType,
        sessionId: usageData.sessionId || null,
        metadata: usageData,
      });
    } catch (logError) {
      console.error("❌ Error creating token usage log:", logError);
      // Don't fail the main operation if logging fails
    }

    return { success: true };
  } catch (error) {
    console.error("❌ Error deducting tokens:", error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  checkUserTokens,
  deductUserTokens,
};
