const express = require("express");
const router = express.Router();
const Subscription = require("../models/Subscription");
const User = require("../models/User");
const Order = require("../models/Order");
const AdminLog = require("../models/AdminLog");
const authMiddleware = require("../middleWares/authMiddleware");

// Get all subscriptions (Admin only)
// router.get("/all", async (req, res) => {
//   try {
//     // if (req.user.role !== "admin") {
//     //   return res.status(403).json({
//     //     success: false,
//     //     message: "Access denied. Admin only."
//     //   });
//     // }

//     const subscriptions = await Subscription.find()
//       .populate("userId", "_id name email")
//       .sort({ subscribedAt: -1 }); // Sort by most recent first

//     // Return empty array if no subscriptions found
//     res.json({
//       success: true,
//       data: subscriptions || [],
//       count: subscriptions?.length || 0,
//     });
//   } catch (error) {
//     console.error("Error fetching subscriptions:", error);
//     res.status(500).json({
//       success: false,
//       message: error.message || "Failed to fetch subscriptions",
//       data: [],
//     });
//   }
// });

router.get("/all", async (req, res) => {
  try {
    // if (req.user.role !== "admin") {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Access denied. Admin only."
    //   });
    // }

    const subscriptions = await Subscription.find()
      .populate("userId", "_id name email avatar")
      .sort({ subscribedAt: -1 });

    res.json({
      success: true,
      data: subscriptions || [],
      count: subscriptions?.length || 0,
    });
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch subscriptions",
      data: [],
    });
  }
});

// Update any subscription (Admin only)
router.put("/update/:subscriptionId", authMiddleware, async (req, res) => {
  try {
    console.log("Updating subscription:", req.params.subscriptionId, req.body);

    let userRole = req.user.role;
    if (!userRole) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) userRole = user.role;
    }

    if (userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    const {
      plan,
      tokensAllocated,
      tokensUsed,
      status,
      billingCycle,
      subscribedAt,
      expiresAt,
      amount,
    } = req.body;

    const subscription = await Subscription.findById(req.params.subscriptionId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    if (plan) subscription.plan = plan;
    if (tokensAllocated !== undefined)
      subscription.tokensAllocated = tokensAllocated;
    if (tokensUsed !== undefined) subscription.tokensUsed = tokensUsed;
    if (status) subscription.status = status;
    if (billingCycle) subscription.billingCycle = billingCycle;
    if (subscribedAt) subscription.subscribedAt = subscribedAt;
    if (expiresAt) subscription.expiresAt = expiresAt;
    if (amount !== undefined) subscription.amount = amount;

    // Recalculate remaining tokens if allocated or used changed
    if (tokensAllocated !== undefined || tokensUsed !== undefined) {
      subscription.remainingTokens =
        subscription.tokensAllocated - subscription.tokensUsed;
    }

    await subscription.save();

    // Log admin action
    try {
        await AdminLog.create({
            adminId: req.user.id || req.user._id,
            action: "UPDATE_SUBSCRIPTION",
            details: `Updated subscription for user ${subscription.userId}. Plan: ${plan || subscription.plan}, Status: ${status || subscription.status}`,
            targetId: subscription._id,
            ip: req.ip
        });
    } catch (logErr) {
        console.error("Log error", logErr);
    }

    res.json({
      success: true,
      message: "Subscription updated successfully",
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete subscription (Admin only)
router.delete("/delete/:subscriptionId", authMiddleware, async (req, res) => {
  try {
    let userRole = req.user.role;
    if (!userRole) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) userRole = user.role;
    }

    if (userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    const subscription = await Subscription.findByIdAndDelete(
      req.params.subscriptionId
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    res.json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get user's subscription (secured with authMiddleware)
router.get("/my-subscription", authMiddleware, async (req, res) => {
  try {
    // Try multiple possible fields from JWT
    const userId = req.user.id || req.user._id || req.user.userId;

    if (!userId) {
      console.error(
        "User ID not found in token. Available fields:",
        Object.keys(req.user || {})
      );
      return res.status(401).json({
        success: false,
        message: "User ID not found in token",
        debug: {
          userObject: req.user,
          availableFields: Object.keys(req.user || {}),
        },
      });
    }

    let subscription = await Subscription.findOne({
      userId: userId,
    });

    // If no subscription exists, create a default free subscription
    if (!subscription) {
      subscription = new Subscription({
        userId: userId,
        plan: "free",
        tokensAllocated: 10000,
        tokensUsed: 0,
        remainingTokens: 10000,
        status: "active",
        billingCycle: "monthly",
        amount: 0,
        subscribedAt: new Date(),
        expiresAt: null, // Free plan doesn't expire
      });
      await subscription.save();
    }

    // Calculate remaining tokens
    const remainingTokens =
      subscription.tokensAllocated - subscription.tokensUsed;

    res.json({
      success: true,
      data: {
        ...subscription.toObject(),
        remainingTokens: remainingTokens,
      },
    });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update subscription plan
router.post("/update-plan", authMiddleware, async (req, res) => {
  try {
    const { plan } = req.body;
    const userId = req.user.id || req.user._id;

    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "Plan is required",
      });
    }

    const validPlans = ["free", "starter", "business", "enterprise"];
    if (!validPlans.includes(plan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan type",
      });
    }

    let subscription = await Subscription.findOne({ userId: userId });
    if (!subscription) {
      subscription = new Subscription({
        userId: userId,
        plan: plan,
        subscribedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      });
    } else {
      subscription.plan = plan;
      subscription.subscribedAt = new Date();
      subscription.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }

    await subscription.save();
    res.json({
      success: true,
      message: "Subscription updated successfully",
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Cancel subscription
router.post("/cancel", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { reason } = req.body;

    const subscription = await Subscription.findOne({ userId: userId });
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    // Switch to free plan immediately
    subscription.plan = "free";
    subscription.status = "active";
    subscription.expiresAt = null; // Free plan doesn't expire

    // Restore previous free tokens if available
    if (subscription.previousFreeTokens != null) {
      subscription.remainingTokens = subscription.previousFreeTokens;
      // Ensure allocated is enough to cover remaining (at least 10k)
      subscription.tokensAllocated = Math.max(10000, subscription.remainingTokens);
      subscription.tokensUsed = subscription.tokensAllocated - subscription.remainingTokens;
      // Clear stored tokens after restoration
      subscription.previousFreeTokens = null;
    } else {
      // Default fallback if no history
      subscription.tokensAllocated = 10000;
      subscription.remainingTokens = 10000;
      subscription.tokensUsed = 0;
    }

    if (reason) {
      subscription.cancellationReason = reason;
    }
    await subscription.save();

    res.json({
      success: true,
      message: "Subscription cancelled successfully",
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get token usage
router.get("/token-usage", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const subscription = await Subscription.findOne({ userId: userId });
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    res.json({
      success: true,
      data: {
        tokensUsed: subscription.tokensUsed,
        tokensAllocated: subscription.tokensAllocated,
        usagePercentage:
          (subscription.tokensUsed / subscription.tokensAllocated) * 100,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get payment history for authenticated user
router.get("/payment-history", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const limit = parseInt(req.query.limit) || 20;

    // Fetch COMPLETED, REFUND_REQUESTED, and REFUNDED orders for payment history
    const orders = await Order.find({
      userId: userId,
      status: { $in: ["COMPLETED", "REFUND_REQUESTED", "REFUNDED"] },
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select(
        "-paymentRequest -paymentResponse -callbackResponse -ipAddress -userAgent"
      );

    // Map status to user-friendly labels
    const getStatusLabel = (orderStatus) => {
      switch (orderStatus) {
        case "COMPLETED":
          return "Paid";
        case "REFUND_REQUESTED":
          return "Refund Processing";
        case "REFUNDED":
          return "Refunded";
        default:
          return orderStatus;
      }
    };

    // Format orders for frontend (return amount in paise for frontend to format)
    const paymentHistory = orders.map((order) => ({
      id: order._id,
      plan: order.planName,
      date: order.completedAt || order.createdAt,
      amount: order.amount, // Return amount in paise
      status: getStatusLabel(order.status),
      merchantOrderId: order.merchantOrderId,
      transactionId: order.transactionId,
      billingCycle:
        order.planDuration?.label ||
        `${order.planDuration?.months || 1} Months`,
      refundRequestedAt: order.refundRequestedAt,
      refundReason: order.refundReason,
      refundedAt: order.refundedAt,
      denialReason: order.denialReason,
    }));

    res.json({
      success: true,
      data: paymentHistory,
      count: paymentHistory.length,
    });
  } catch (error) {
    console.error("Error fetching payment history:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get payment history for a specific user (Admin only)
router.get(
  "/user/:userId/payment-history",
  authMiddleware,
  async (req, res) => {
    try {
      let userRole = req.user.role;
      if (!userRole) {
        const user = await User.findById(req.user.id || req.user._id);
        if (user) userRole = user.role;
      }

      if (userRole !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Access denied. Admin only.",
        });
      }

      const { userId } = req.params;
      const limit = parseInt(req.query.limit) || 20;

      // Fetch only COMPLETED orders for payment history
      const orders = await Order.find({
        userId: userId,
        status: "COMPLETED",
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select(
          "-paymentRequest -paymentResponse -callbackResponse -ipAddress -userAgent"
        );

      // Format orders for frontend (return amount in paise for frontend to format)
      const paymentHistory = orders.map((order) => ({
        id: order._id,
        plan: order.planName,
        date: order.completedAt || order.createdAt,
        amount: order.amount, // Return amount in paise
        status: "Paid",
        merchantOrderId: order.merchantOrderId,
        transactionId: order.transactionId,
        billingCycle:
          order.planDuration?.label ||
          `${order.planDuration?.months || 1} Months`,
      }));

      res.json({
        success: true,
        data: paymentHistory,
        count: paymentHistory.length,
      });
    } catch (error) {
      console.error("Error fetching user payment history:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Request refund for a PayU subscription (User)
router.post("/request-refund", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { orderId, reason } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    // Find the order
    const order = await Order.findOne({
      merchantOrderId: orderId,
      userId: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if order is completed
    if (order.status !== "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Only completed orders can be refunded",
      });
    }

    // Check if it's a PayU payment
    if (order.paymentGateway !== "PAYU") {
      return res.status(400).json({
        success: false,
        message: "Refunds are currently only available for PayU payments",
      });
    }

    // Check if within 24 hours of payment
    const completedAt = new Date(order.completedAt || order.createdAt);
    const now = new Date();
    const hoursSincePayment = (now - completedAt) / (1000 * 60 * 60);

    if (hoursSincePayment > 24) {
      return res.status(400).json({
        success: false,
        message: "Refund request must be made within 24 hours of payment",
        hoursElapsed: Math.round(hoursSincePayment),
      });
    }

    // Check if refund is already requested or processed
    if (order.status === "REFUND_REQUESTED" || order.status === "REFUNDED") {
      return res.status(400).json({
        success: false,
        message:
          order.status === "REFUND_REQUESTED"
            ? "Refund has already been requested for this order"
            : "This order has already been refunded",
      });
    }

    // Check token usage - deny refund if any tokens have been used
    const subscription = await Subscription.findOne({ userId: userId });
    if (subscription) {
      const tokensAllocated = subscription.tokensAllocated || 0;
      const tokensUsed = subscription.tokensUsed || 0;
      const usagePercentage =
        tokensAllocated > 0 ? (tokensUsed / tokensAllocated) * 100 : 0;

      // Strictly check if tokensUsed is greater than 0
      if (tokensUsed > 0) {
        return res.status(400).json({
          success: false,
          message: `Refund not available. You have used ${tokensUsed.toLocaleString()} tokens. Refunds are only available if no tokens are used.`,
          tokensUsed: tokensUsed,
          tokensAllocated,
          usagePercentage: usagePercentage,
        });
      }
    }

    // Update order to REFUND_REQUESTED
    order.status = "REFUND_REQUESTED";
    order.refundRequestedAt = new Date();
    order.refundReason = reason || "No reason provided";
    // Store tokens used at time of refund for admin reference
    order.tokensUsedAtRefund = subscription?.tokensUsed || 0;
    // Clear any previous denial reason
    order.denialReason = null;
    await order.save();

    // Update subscription to cancelled
    if (subscription) {
      subscription.status = "cancelled";
      await subscription.save();
    }

    res.json({
      success: true,
      message:
        "Refund request submitted successfully. It will be reviewed by our team.",
      data: {
        orderId: order.merchantOrderId,
        status: order.status,
        refundRequestedAt: order.refundRequestedAt,
      },
    });
  } catch (error) {
    console.error("Error requesting refund:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Check refund eligibility for an order (User)
router.get("/refund-eligibility/:orderId", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { orderId } = req.params;

    const order = await Order.findOne({
      merchantOrderId: orderId,
      userId: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const completedAt = new Date(order.completedAt || order.createdAt);
    const now = new Date();
    const hoursSincePayment = (now - completedAt) / (1000 * 60 * 60);
    const hoursRemaining = Math.max(0, 24 - hoursSincePayment);

    // Check token usage
    const subscription = await Subscription.findOne({ userId });
    let tokenUsageInfo = null;
    let tokenUsageExceedsLimit = false;

    if (subscription) {
      const tokensAllocated = subscription.tokensAllocated || 0;
      const tokensUsed = subscription.tokensUsed || 0;
      const usagePercentage =
        tokensAllocated > 0 ? (tokensUsed / tokensAllocated) * 100 : 0;

      tokenUsageInfo = {
        tokensAllocated,
        tokensUsed,
        paidPlanTokensUsed: tokensUsed, // Map tokensUsed to paidPlanTokensUsed for frontend compatibility
        usagePercentage: Math.round(usagePercentage * 10) / 10,
        maxAllowedPercentage: 0,
      };

      tokenUsageExceedsLimit = tokensUsed > 0;
    }

    const timeEligible =
      order.status === "COMPLETED" &&
      order.paymentGateway === "PAYU" &&
      hoursSincePayment <= 24;

    const isEligible = timeEligible && !tokenUsageExceedsLimit;

    let reason = null;
    if (!isEligible) {
      if (order.status !== "COMPLETED") {
        reason = "Order is not completed";
      } else if (order.paymentGateway !== "PAYU") {
        reason = "Refunds only available for PayU payments";
      } else if (hoursSincePayment > 24) {
        reason = "24-hour refund window has expired";
      } else if (tokenUsageExceedsLimit) {
        reason = `Recent API key usage detected. Please wait before requesting a refund.`;
      }
    }

    res.json({
      success: true,
      data: {
        orderId: order.merchantOrderId,
        status: order.status,
        paymentGateway: order.paymentGateway,
        isEligible,
        hoursRemaining: Math.round(hoursRemaining * 10) / 10,
        tokenUsage: tokenUsageInfo,
        reason,
      },
    });
  } catch (error) {
    console.error("Error checking refund eligibility:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Cancel refund request (User)
router.post("/cancel-refund", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const order = await Order.findOne({
      merchantOrderId: orderId,
      userId: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.status !== "REFUND_REQUESTED") {
      return res.status(400).json({
        success: false,
        message: "This order does not have a pending refund request",
      });
    }

    // Revert order status to COMPLETED
    order.status = "COMPLETED";
    order.refundRequestedAt = null;
    order.refundReason = null;
    await order.save();

    // Restore subscription to active
    const subscription = await Subscription.findOne({ userId });
    if (subscription && subscription.status === "cancelled") {
      subscription.status = "active";
      await subscription.save();
    }

    res.json({
      success: true,
      message: "Refund request cancelled successfully",
      data: {
        orderId: order.merchantOrderId,
        status: order.status,
      },
    });
  } catch (error) {
    console.error("Error cancelling refund request:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
