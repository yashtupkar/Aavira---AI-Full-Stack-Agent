const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleWares/authMiddleware");
const User = require("../models/User");
const Project = require("../models/ProjectSchema"); // Make sure this is the correct path/model export
const Order = require("../models/Order");

const TokenUsageLog = require("../models/TokenUsageLog");
const Subscription = require("../models/Subscription");
const AdminLog = require("../models/AdminLog");
const mongoose = require("mongoose");

// Helper admin middleware (duplicated from adminTokenUsage.js for now, better to extract to common file later)
const adminMiddleware = async (req, res, next) => {
  try {
    if (!req.user || (!req.user.id && !req.user._id)) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }
    const userId = req.user.id || req.user._id;
    if (req.user.role === "admin") return next();
    
    const user = await User.findById(userId).select("role");
    if (!user || user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied. Admin only." });
    }
    req.user.role = user.role;
    next();
  } catch (error) {
    // console.error("Admin middleware error:", error);
    res.status(500).json({ success: false, message: "Error verifying admin access" });
  }
};

/**
 * GET /api/admin/dashboard/stats
 * Aggregated stats for top cards and charts
 */
router.get("/dashboard/stats", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // 1. Total Users & Growth
    const totalUsers = await User.countDocuments({});
    const newUsersLastMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth }
    });
    
    // 2. Projects Stats
    const totalProjects = await Project.countDocuments({});
    const newProjectsLastMonth = await Project.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    // 3. AI Credits / Tokens Usage Today
    // (We leverage TokenUsageLog for this)
    const today = new Date(now.setHours(0,0,0,0));
    const tokenStatsToday = await TokenUsageLog.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: "$totalTokens" } } }
    ]);
    const tokensToday = tokenStatsToday[0]?.total || 0;

    // 4. Revenue (Total & Monthly)
    const totalRevenueAgg = await Order.aggregate([
      { $match: { status: "COMPLETED" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0; // in paise

    const monthlyRevenueAgg = await Order.aggregate([
        { $match: { status: "COMPLETED", createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const monthlyRevenue = monthlyRevenueAgg[0]?.total || 0; // in paise

    // 5. Active Users (Users who made a request in last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activeUsersAgg = await TokenUsageLog.distinct("userId", {
      createdAt: { $gte: weekAgo }
    });
    const activeUsersCount = activeUsersAgg.length;

    // 6. Traffic Data (New Users Registration trend for last 6 months)
    // We'll use 6 months for the chart
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { 
            month: { $month: "$createdAt" }, 
            year: { $year: "$createdAt" } 
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Fill in missing months
    const trafficLabels = [];
    const trafficDataPoints = [];
    let current = new Date(sixMonthsAgo);
    while (current <= new Date()) {
        const monthName = current.toLocaleString('default', { month: 'short' });
        trafficLabels.push(monthName);
        
        const found = userGrowth.find(g => g._id.month === current.getMonth() + 1 && g._id.year === current.getFullYear());
        trafficDataPoints.push(found ? found.count : 0);
        
        current.setMonth(current.getMonth() + 1);
    }

    // 6b. Revenue Trend (Last 6 months)
    const revenueGrowth = await Order.aggregate([
        { $match: { status: "COMPLETED", createdAt: { $gte: sixMonthsAgo } } },
        {
            $group: {
                _id: { 
                    month: { $month: "$createdAt" }, 
                    year: { $year: "$createdAt" } 
                },
                total: { $sum: "$amount" }
            }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const revenueLabels = [];
    const revenueDataPoints = [];
    let currentRev = new Date(sixMonthsAgo);
    while (currentRev <= new Date()) {
        const monthName = currentRev.toLocaleString('default', { month: 'short' });
        revenueLabels.push(monthName);
        
        const found = revenueGrowth.find(g => g._id.month === currentRev.getMonth() + 1 && g._id.year === currentRev.getFullYear());
        // Convert to Rupees
        revenueDataPoints.push(found ? (found.total / 100).toFixed(2) : 0);
        
        currentRev.setMonth(currentRev.getMonth() + 1);
    }


    // 7. Project Status Distribution
    const projectStatusAgg = await Project.aggregate([
      {
        $group: {
          _id: "$deploymentStatus",
          count: { $sum: 1 }
        }
      }
    ]);
    
    const projectStatusMap = {
      deployed: 0,
      deploying: 0,
      not_deployed: 0,
      failed: 0
    };
    
    projectStatusAgg.forEach(p => {
      if (p._id in projectStatusMap) projectStatusMap[p._id] = p.count;
      else projectStatusMap.not_deployed += p.count; // Default fallback
    });


    // 8. User Devices (From Orders userAgent)
    // This is an approximation as we only have userAgent on Orders
    const deviceAgg = await Order.aggregate([
      { $match: { userAgent: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: "$userAgent",
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Simple classification
    let devices = { Desktop: 0, Mobile: 0, Tablet: 0, Other: 0 };
    deviceAgg.forEach(d => {
      const ua = d._id.toLowerCase();
      if (ua.includes("mobile")) devices.Mobile += d.count;
      else if (ua.includes("tablet") || ua.includes("ipad")) devices.Tablet += d.count;
      else if (ua.includes("windows") || ua.includes("macintosh") || ua.includes("linux")) devices.Desktop += d.count;
      else devices.Other += d.count;
    });

    // 9. Admin Activities (Logged Admin Actions)
    const adminId = req.user.id || req.user._id;

    // Fetch recent admin logs
    const recentAdminLogs = await AdminLog.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("adminId", "name email");

    const activities = recentAdminLogs.map(log => ({
        type: "admin_action",
        title: log.action.replace(/_/g, ' '), // e.g. "VIEW DASHBOARD"
        description: `${log.adminId?.name || 'Admin'}: ${log.details}`,
        time: log.createdAt,
        color: "orange"
    }));

    // 10. Pending Actions (Refund Requests)
    const pendingRefunds = await Order.find({ status: "REFUND_REQUESTED" }).countDocuments();
    const failedDeployments = await Project.find({ deploymentStatus: "failed" }).countDocuments();

    // 11. Subscription Stats
    const totalSubscriptions = await Subscription.countDocuments({ status: "active" });
    const subscriptionDistributionAgg = await Subscription.aggregate([
        { $match: { status: "active" } },
        {
            $group: {
                _id: "$plan",
                count: { $sum: 1 }
            }
        }
    ]);
    
    // Map to clean object
    const subDist = { free: 0, starter: 0, business: 0, enterprise: 0 };
    subscriptionDistributionAgg.forEach(s => {
        if(s._id) subDist[s._id] = s.count;
    });

    res.json({
      success: true,
      data: {
        cards: {
            totalUsers: { value: totalUsers, change: newUsersLastMonth },
            totalProjects: { value: totalProjects, change: newProjectsLastMonth },
            tokensUsedToday: { value: tokensToday },
            activeUsers: { value: activeUsersCount },
            pendingRefunds: { value: pendingRefunds },
            failedDeployments: { value: failedDeployments },
            revenue: { total: totalRevenue, monthly: monthlyRevenue },
            subscriptions: { total: totalSubscriptions }
        },
        charts: {
            traffic: {
                labels: trafficLabels,
                data: trafficDataPoints
            },
            revenue: {
                labels: revenueLabels,
                data: revenueDataPoints
            },
            projectStatus: projectStatusMap,
            devices: devices,
            subscriptions: subDist
        },
        recentActivities: activities,
      }
    });

  } catch (error) {
    // console.error("Error fetching admin dashboard stats:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
