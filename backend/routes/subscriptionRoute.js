const express = require("express");
const router = express.Router();
const Subscription = require("../models/Subscription");
const User = require("../models/User");
const authMiddleware = require("../middleWares/authMiddleware");

// Get all subscriptions (Admin only)
router.get("/all", async (req, res) => {
  try {
    // if (req.user.role !== "admin") {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Access denied. Admin only."
    //   });
    // }

    const subscriptions = await Subscription.find().populate("userId", "name email avatar");
    res.json({
      success: true,
      data: subscriptions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update any subscription (Admin only)
router.put("/update/:subscriptionId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only."
      });
    }

    const { plan, tokensAllocated, status } = req.body;
    const subscription = await Subscription.findById(req.params.subscriptionId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found"
      });
    }

    if (plan) subscription.plan = plan;
    if (tokensAllocated) subscription.tokensAllocated = tokensAllocated;
    if (status) subscription.status = status;

    await subscription.save();

    res.json({
      success: true,
      message: "Subscription updated successfully",
      data: subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete subscription (Admin only)
router.delete("/delete/:subscriptionId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only."
      });
    }

    const subscription = await Subscription.findByIdAndDelete(req.params.subscriptionId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found"
      });
    }

    res.json({
      success: true,
      message: "Subscription deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's subscription
router.post("/my-subscription",  async (req, res) => {
  try {
    const { userId } = req.body;
    const subscription = await Subscription.findOne({
      userId: userId,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    res.json({
      success: true,
      data: subscription,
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
    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "Plan is required"
      });
    }

    const validPlans = ["free", "starter", "business", "enterprise"];
    if (!validPlans.includes(plan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan type"
      });
    }

    let subscription = await Subscription.findOne({ userId: req.user._id });
    if (!subscription) {
      subscription = new Subscription({
        userId: req.user._id,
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
      data: subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Cancel subscription
router.post("/cancel", authMiddleware, async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id });
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found"
      });
    }

    subscription.status = "cancelled";
    await subscription.save();

    res.json({
      success: true,
      message: "Subscription cancelled successfully",
      data: subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get token usage
router.get("/token-usage", authMiddleware, async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id });
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found"
      });
    }

    res.json({
      success: true,
      data: {
        tokensUsed: subscription.tokensUsed,
        tokensAllocated: subscription.tokensAllocated,
        usagePercentage: (subscription.tokensUsed / subscription.tokensAllocated) * 100
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;