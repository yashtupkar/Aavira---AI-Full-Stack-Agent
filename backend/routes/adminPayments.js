const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const AdminLog = require("../models/AdminLog");
const authMiddleware = require("../middleWares/authMiddleware");

const ensureAdmin = async (req, res, next) => {
  try {
    let role = req.user?.role;
    if (!role) {
      const u = await User.findById(req.user.id || req.user._id);
      role = u?.role;
    }
    if (role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied. Admin only." });
    }
    next();
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

router.get("/payments", authMiddleware, ensureAdmin, async (req, res) => {
  try {
    const {
      status = "COMPLETED",
      page = 1,
      limit = 50,
      startDate,
      endDate,
      plan,
      gateway,
      search,
    } = req.query;

    const q = {};
    if (status) q.status = status;
    if (plan) q.planName = plan;
    if (gateway) q.paymentGateway = gateway;
    if (startDate || endDate) {
      q.completedAt = {};
      if (startDate) q.completedAt.$gte = new Date(startDate);
      if (endDate) q.completedAt.$lte = new Date(endDate);
    }

    if (search) {
      const s = String(search).trim();
      q.$or = [
        { userEmail: { $regex: s, $options: "i" } },
        { merchantOrderId: { $regex: s, $options: "i" } },
        { transactionId: { $regex: s, $options: "i" } },
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = Math.min(parseInt(limit), 200);

    const [items, totalCount] = await Promise.all([
      Order.find(q)
        .sort({ completedAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate("userId", "_id name email avatar"),
      Order.countDocuments(q),
    ]);

    const mapItem = (order) => ({
      id: order._id,
      date: order.completedAt || order.createdAt,
      merchantOrderId: order.merchantOrderId,
      transactionId: order.transactionId,
      userId: order.userId?._id,
      userName: order.userId?.name,
      userEmail: order.userEmail,
      plan: order.planName,
      billingCycle: order.planDuration?.label,
      amount: order.amount,
      gstAmount: order.gstAmount,
      discountAmount: order.discountAmount,
      couponCode: order.couponCode,
      status: order.status,
      paymentGateway: order.paymentGateway,
      // Refund fields
      refundRequestedAt: order.refundRequestedAt,
      refundReason: order.refundReason,
      refundedAt: order.refundedAt,
      refundNotes: order.refundNotes,
    });

    const payments = items.map(mapItem);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);

    const [todayAgg, monthAgg, totalAgg] = await Promise.all([
      Order.aggregate([
        { $match: { status: "COMPLETED", completedAt: { $gte: todayStart } } },
        { $group: { _id: null, sum: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { status: "COMPLETED", completedAt: { $gte: monthStart } } },
        { $group: { _id: null, sum: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { status: "COMPLETED" } },
        { $group: { _id: null, sum: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
    ]);

    const stats = {
      todayAmount: todayAgg[0]?.sum || 0,
      todayCount: todayAgg[0]?.count || 0,
      monthAmount: monthAgg[0]?.sum || 0,
      monthCount: monthAgg[0]?.count || 0,
      totalAmount: totalAgg[0]?.sum || 0,
      totalCount: totalAgg[0]?.count || 0,
      page: pageNum,
      limit: limitNum,
      filteredCount: totalCount,
    };

    res.json({ success: true, data: payments, stats });
  } catch (error) {
    console.error("Admin payments fetch error", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/payments/export", authMiddleware, ensureAdmin, async (req, res) => {
  try {
    const { status = "COMPLETED", startDate, endDate } = req.query;
    const q = { status };
    if (startDate || endDate) {
      q.completedAt = {};
      if (startDate) q.completedAt.$gte = new Date(startDate);
      if (endDate) q.completedAt.$lte = new Date(endDate);
    }

    const items = await Order.find(q).sort({ completedAt: -1 });
    const rows = [
      [
        "Date",
        "Order ID",
        "Transaction ID",
        "User Email",
        "Plan",
        "Billing",
        "Amount(Paise)",
        "GST(Paise)",
        "Discount(Paise)",
        "Gateway",
        "Status",
      ],
      ...items.map((o) => [
        (o.completedAt || o.createdAt)?.toISOString(),
        o.merchantOrderId,
        o.transactionId || "",
        o.userEmail,
        o.planName,
        o.planDuration?.label,
        String(o.amount || 0),
        String(o.gstAmount || 0),
        String(o.discountAmount || 0),
        o.paymentGateway,
        o.status,
      ]),
    ];

    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=payments_export.csv");
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Process refund (Admin only)
router.post("/payments/:orderId/refund", authMiddleware, ensureAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { notes } = req.body;
    const adminId = req.user.id || req.user._id;

    // Find the order
    const order = await Order.findOne({ merchantOrderId: orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if order is in REFUND_REQUESTED status
    if (order.status !== "REFUND_REQUESTED") {
      return res.status(400).json({
        success: false,
        message: `Cannot process refund. Order status is ${order.status}, expected REFUND_REQUESTED`,
      });
    }

    // Update order to REFUNDED
    order.status = "REFUNDED";
    order.refundedAt = new Date();
    order.refundedBy = adminId;
    order.refundNotes = notes || null;
    await order.save();

    // Reset user subscription to free plan
    const subscription = await Subscription.findOne({ userId: order.userId });
    if (subscription) {
      // Restore previous free tokens if available, otherwise use default 500,000
      const restoredTokens = subscription.previousFreeTokens !== null && subscription.previousFreeTokens !== undefined
        ? subscription.previousFreeTokens
        : 500000;
      
      // Calculate tokens used from free plan before upgrade
      const tokensUsedFromFree = 500000 - restoredTokens;
      
      subscription.plan = "free";
      subscription.tokensAllocated = 500000;
      subscription.tokensUsed = tokensUsedFromFree;
      subscription.remainingTokens = restoredTokens;
      subscription.status = "active";
      subscription.billingCycle = "monthly";
      subscription.amount = 0;
      subscription.expiresAt = null;
      subscription.previousFreeTokens = null; // Clear the stored value after use
      await subscription.save();
    }
    // Prepare response with token info
    const restoredTokensInfo = subscription 
      ? (subscription.remainingTokens !== 500000 
          ? `${subscription.remainingTokens.toLocaleString()} tokens restored from previous free plan.`
          : "500,000 tokens (default free plan).")
      : "";

    // Log the refund action
    try {
        await AdminLog.create({
            adminId: adminId,
            action: "PROCESS_REFUND",
            details: `Processed refund for order ${order.merchantOrderId}. Amount: ₹${(order.amount/100).toFixed(2)}. Notes: ${notes || 'None'}`,
            targetId: order._id,
            ip: req.ip
        });
    } catch (err) {
        console.error("Error logging refund action:", err);
    }

    res.json({
      success: true,
      message: `Refund processed successfully. User subscription has been reset to free plan. ${restoredTokensInfo}`,
      data: {
        orderId: order.merchantOrderId,
        status: order.status,
        refundedAt: order.refundedAt,
        subscriptionReset: !!subscription,
        restoredTokens: subscription?.remainingTokens || 500000,
      },
    });
  } catch (error) {
    console.error("Error processing refund:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get refund requests (Admin only)
router.get("/refund-requests", authMiddleware, ensureAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = Math.min(parseInt(limit), 200);

    const [items, totalCount] = await Promise.all([
      Order.find({ status: "REFUND_REQUESTED" })
        .sort({ refundRequestedAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate("userId", "_id name email avatar"),
      Order.countDocuments({ status: "REFUND_REQUESTED" }),
    ]);

    const refundRequests = items.map((order) => ({
      id: order._id,
      merchantOrderId: order.merchantOrderId,
      transactionId: order.transactionId,
      userId: order.userId?._id,
      userName: order.userId?.name,
      userEmail: order.userEmail,
      plan: order.planName,
      billingCycle: order.planDuration?.label,
      amount: order.amount,
      paymentGateway: order.paymentGateway,
      completedAt: order.completedAt,
      refundRequestedAt: order.refundRequestedAt,
      refundReason: order.refundReason,
      tokensUsedAtRefund: order.tokensUsedAtRefund || 0,
    }));

    res.json({
      success: true,
      data: refundRequests,
      totalCount,
      page: pageNum,
      limit: limitNum,
    });
  } catch (error) {
    console.error("Error fetching refund requests:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Deny refund request (Admin only)
router.post("/payments/:orderId/deny-refund", authMiddleware, ensureAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;
    // user ID from auth middleware (admin)
    // const adminId = req.user.id || req.user._id;

    // Find the order
    const order = await Order.findOne({ merchantOrderId: orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if order is in REFUND_REQUESTED status
    if (order.status !== "REFUND_REQUESTED") {
      return res.status(400).json({
        success: false,
        message: `Cannot deny refund. Order status is ${order.status}, expected REFUND_REQUESTED`,
      });
    }

    // Create a history note
    const oldReason = order.refundReason || "No reason provided";
    const historyNote = `Refund denied on ${new Date().toLocaleString()} by Admin. Original Request Reason: "${oldReason}". Denial Reason: "${reason || 'No reason provided'}".`;

    // Update order status back to COMPLETED
    order.status = "COMPLETED";
    order.refundNotes = order.refundNotes ? order.refundNotes + "\n\n" + historyNote : historyNote;
    
    // Clear refund request fields so it's no longer a "request"
    order.refundRequestedAt = null;
    order.refundReason = null;
    order.denialReason = reason || "No reason provided";
    
    await order.save();

    // Restore subscription to active if it was cancelled
    const subscription = await Subscription.findOne({ userId: order.userId });
    if (subscription && subscription.status === "cancelled") {
      subscription.status = "active";
      await subscription.save();
    }

    // Log the denial action
    try {
        await AdminLog.create({
            adminId: req.user.id || req.user._id,
            action: "DENY_REFUND",
            details: `Denied refund for order ${order.merchantOrderId}. Reason: ${reason || 'None'}`,
            targetId: order._id,
            ip: req.ip
        });
    } catch (err) {
        console.error("Error logging refund denial:", err);
    }

    res.json({
      success: true,
      message: "Refund request denied successfully. Subscription reactivated.",
      data: {
        orderId: order.merchantOrderId,
        status: order.status,
      },
    });
  } catch (error) {
    console.error("Error denying refund:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


module.exports = router;
