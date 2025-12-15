const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleWares/authMiddleware");
const TokenUsageLog = require("../models/TokenUsageLog");
const User = require("../models/User");
const AdminLog = require("../models/AdminLog");
const mongoose = require("mongoose");

/**
 * Admin middleware - checks if user is admin
 * Verifies role from JWT token and also checks database for extra security
 */
const adminMiddleware = async (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.user || (!req.user.id && !req.user._id)) {
      console.log("Admin middleware: No user in request", {
        hasUser: !!req.user,
        userId: req.user?.id || req.user?._id,
      });
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const userId = req.user.id || req.user._id;
    
    // Check role from JWT token first (fast check)
    if (req.user.role === "admin") {
      return next();
    }

    // If role not in token, verify from database (for backward compatibility)
    const user = await User.findById(userId).select("role");
    if (!user) {
      console.log("Admin middleware: User not found in database", { userId });
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== "admin") {
      console.log("Admin middleware: User is not admin", {
        userId,
        role: user.role,
      });
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
    }

    // Update req.user with role from database
    req.user.role = user.role;
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({
      success: false,
      message: "Error verifying admin access",
    });
  }
};

/**
 * GET /api/admin/token-usage
 * List token usage logs with filters and pagination
 */
router.get("/token-usage", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      userId,
      model,
      requestType,
      page = 1,
      limit = 50,
    } = req.query;

    // Build filter object
    const filter = {};

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // User filter
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      filter.userId = new mongoose.Types.ObjectId(userId);
    }

    // Model filter
    if (model) {
      filter.model = { $regex: model, $options: "i" };
    }

    // Request type filter
    if (requestType) {
      filter.requestType = requestType;
    }

    // Calculate pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get total count
    const totalCount = await TokenUsageLog.countDocuments(filter);

    // Get logs with pagination
    const logs = await TokenUsageLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate("userId", "name email username")
      .populate("projectId", "title")
      .lean();

    // Calculate summary stats for the filtered data
    const stats = await TokenUsageLog.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalTokens: { $sum: "$totalTokens" },
          totalCost: { $sum: "$costUSD" },
          totalRequests: { $sum: 1 },
          avgTokensPerRequest: { $avg: "$totalTokens" },
        },
      },
    ]);

    const summaryStats = stats[0] || {
      totalTokens: 0,
      totalCost: 0,
      totalRequests: 0,
      avgTokensPerRequest: 0,
    };

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: totalCount,
          pages: Math.ceil(totalCount / limitNum),
        },
        summary: {
          totalTokens: summaryStats.totalTokens,
          totalCost: parseFloat(summaryStats.totalCost.toFixed(6)),
          totalRequests: summaryStats.totalRequests,
          avgTokensPerRequest: parseFloat(
            summaryStats.avgTokensPerRequest.toFixed(2)
          ),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching token usage logs:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/token-usage/stats
 * Get aggregated statistics
 */
router.get(
  "/token-usage/stats",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Today stats
      const todayStats = await TokenUsageLog.aggregate([
        { $match: { createdAt: { $gte: today } } },
        {
          $group: {
            _id: null,
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            totalRequests: { $sum: 1 },
          },
        },
      ]);

      // This week stats
      const weekStats = await TokenUsageLog.aggregate([
        { $match: { createdAt: { $gte: weekAgo } } },
        {
          $group: {
            _id: null,
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            totalRequests: { $sum: 1 },
          },
        },
      ]);

      // This month stats
      const monthStats = await TokenUsageLog.aggregate([
        { $match: { createdAt: { $gte: monthAgo } } },
        {
          $group: {
            _id: null,
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            totalRequests: { $sum: 1 },
          },
        },
      ]);

      // Lifetime stats
      const lifetimeStats = await TokenUsageLog.aggregate([
        {
          $group: {
            _id: null,
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            totalRequests: { $sum: 1 },
          },
        },
      ]);

      // Top users by token usage
      const topUsers = await TokenUsageLog.aggregate([
        {
          $group: {
            _id: "$userId",
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $sort: { totalTokens: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            userId: "$_id",
            username: "$user.username",
            email: "$user.email",
            name: "$user.name",
            totalTokens: 1,
            totalCost: 1,
            requests: 1,
          },
        },
      ]);

      // Top models by usage
      const topModels = await TokenUsageLog.aggregate([
        {
          $group: {
            _id: "$model",
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $sort: { totalTokens: -1 } },
      ]);

      // Usage over time (last 7 days)
      const usageOverTime = await TokenUsageLog.aggregate([
        {
          $match: {
            createdAt: { $gte: weekAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      // Top models Today
      const topModelsToday = await TokenUsageLog.aggregate([
        { $match: { createdAt: { $gte: today } } },
        {
          $group: {
            _id: "$model",
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $sort: { totalTokens: -1 } },
      ]);

      // Top models Week
      const topModelsWeek = await TokenUsageLog.aggregate([
        { $match: { createdAt: { $gte: weekAgo } } },
        {
          $group: {
            _id: "$model",
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $sort: { totalTokens: -1 } },
      ]);

      // Top models Month
      const topModelsMonth = await TokenUsageLog.aggregate([
        { $match: { createdAt: { $gte: monthAgo } } },
        {
          $group: {
            _id: "$model",
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $sort: { totalTokens: -1 } },
      ]);

      res.json({
        success: true,
        data: {
          today: todayStats[0] || {
            totalTokens: 0,
            totalCost: 0,
            totalRequests: 0,
          },
          week: weekStats[0] || {
            totalTokens: 0,
            totalCost: 0,
            totalRequests: 0,
          },
          month: monthStats[0] || {
            totalTokens: 0,
            totalCost: 0,
            totalRequests: 0,
          },
          lifetime: lifetimeStats[0] || {
            totalTokens: 0,
            totalCost: 0,
            totalRequests: 0,
          },
          topUsers,
          topModels, // Backward compatibility
          modelUsage: {
            today: topModelsToday,
            week: topModelsWeek,
            month: topModelsMonth,
            lifetime: topModels,
          },
          usageOverTime,
        },
      });
    } catch (error) {
      console.error("Error fetching token usage stats:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/admin/token-usage/export
 * Export token usage data to CSV
 */
router.get(
  "/token-usage/export",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const {
        startDate,
        endDate,
        userId,
        model,
        requestType,
      } = req.query;

      // Build filter object (same as list endpoint)
      const filter = {};

      if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate);
      }

      if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        filter.userId = new mongoose.Types.ObjectId(userId);
      }

      if (model) {
        filter.model = { $regex: model, $options: "i" };
      }

      if (requestType) {
        filter.requestType = requestType;
      }

      // Get all matching logs (no pagination for export)
      const logs = await TokenUsageLog.find(filter)
        .sort({ createdAt: -1 })
        .populate("userId", "name email username")
        .populate("projectId", "title")
        .lean();

      // Generate CSV
      const csvHeaders = [
        "Timestamp",
        "User",
        "Email",
        "Model",
        "Prompt Tokens",
        "Completion Tokens",
        "Total Tokens",
        "Cost (USD)",
        "Request Type",
        "Project",
        "Session ID",
      ];

      const csvRows = logs.map((log) => {
        const user = log.userId
          ? log.userId.username || log.userId.name || log.userId.email || ""
          : log.username || "";
        const email = log.userId
          ? log.userId.email || ""
          : log.email || "";
        const project = log.projectId ? log.projectId.title || "" : "";

        return [
          log.createdAt.toISOString(),
          user,
          email,
          log.model,
          log.promptTokens,
          log.completionTokens,
          log.totalTokens,
          log.costUSD.toFixed(6),
          log.requestType,
          project,
          log.sessionId || "",
        ];
      });

      // Escape CSV values
      const escapeCSV = (value) => {
        if (value === null || value === undefined) return "";
        const stringValue = String(value);
        if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      };

      const csvContent = [
        csvHeaders.map(escapeCSV).join(","),
        ...csvRows.map((row) => row.map(escapeCSV).join(",")),
      ].join("\n");

      // Set response headers for CSV download
      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=token-usage-${new Date().toISOString().split("T")[0]}.csv`
      );

      res.send(csvContent);

      // Log export action
      try {
        await AdminLog.create({
            adminId: req.user.id || req.user._id,
            action: "EXPORT_DATA",
            details: "Exported token usage data",
            ip: req.ip
        });
      } catch (logErr) {
        console.error("Failed to log export action:", logErr);
      }
    } catch (error) {
      console.error("Error exporting token usage:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/admin/token-usage/models
 * Get list of all models used
 */
router.get(
  "/token-usage/models",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const models = await TokenUsageLog.distinct("model");
      res.json({
        success: true,
        data: models.sort(),
      });
    } catch (error) {
      console.error("Error fetching models:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/**
 * GET /api/admin/token-usage/users
 * Get list of all users who have used tokens
 */
router.get(
  "/token-usage/users",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const users = await TokenUsageLog.aggregate([
        {
          $group: {
            _id: "$userId",
            totalTokens: { $sum: "$totalTokens" },
            totalCost: { $sum: "$costUSD" },
            requests: { $sum: 1 },
          },
        },
        { $match: { _id: { $ne: null } } },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            userId: "$_id",
            username: "$user.username",
            email: "$user.email",
            name: "$user.name",
            totalTokens: 1,
            totalCost: 1,
            requests: 1,
          },
        },
        { $sort: { totalTokens: -1 } },
      ]);

      res.json({
        success: true,
        data: users,
      });
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;

