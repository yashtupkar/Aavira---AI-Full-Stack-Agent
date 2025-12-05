const express = require("express");
const router = express.Router();
const Subscription = require("../models/Subscription");
const User = require("../models/User");
const Order = require("../models/Order");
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
      amount 
    } = req.body;
    
    const subscription = await Subscription.findById(req.params.subscriptionId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    if (plan) subscription.plan = plan;
    if (tokensAllocated !== undefined) subscription.tokensAllocated = tokensAllocated;
    if (tokensUsed !== undefined) subscription.tokensUsed = tokensUsed;
    if (status) subscription.status = status;
    if (billingCycle) subscription.billingCycle = billingCycle;
    if (subscribedAt) subscription.subscribedAt = subscribedAt;
    if (expiresAt) subscription.expiresAt = expiresAt;
    if (amount !== undefined) subscription.amount = amount;

    // Recalculate remaining tokens if allocated or used changed
    if (tokensAllocated !== undefined || tokensUsed !== undefined) {
      subscription.remainingTokens = subscription.tokensAllocated - subscription.tokensUsed;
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
        tokensAllocated: 500000,
        tokensUsed: 0,
        remainingTokens: 500000,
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
    const subscription = await Subscription.findOne({ userId: userId });
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    subscription.status = "cancelled";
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
        order.planDuration.label || `${order.planDuration.months} Months`,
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
router.get("/user/:userId/payment-history", authMiddleware, async (req, res) => {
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
        order.planDuration?.label || `${order.planDuration?.months || 1} Months`,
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
});

module.exports = router;
