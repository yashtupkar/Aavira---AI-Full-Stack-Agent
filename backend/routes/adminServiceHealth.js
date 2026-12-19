const express = require("express");
const router = express.Router();
const ServiceHealthService = require("../services/ServiceHealthService");
const ServiceHealthLog = require("../models/ServiceHealthLog");
const authMiddleware = require("../middleWares/authMiddleware");
const User = require("../models/User");

const adminMiddleware = async (req, res, next) => {
  try {
    if (!req.user || (!req.user.id && !req.user._id)) {
      return res
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }
    const userId = req.user.id || req.user._id;
    if (req.user.role === "admin") return next();

    const user = await User.findById(userId).select("role");
    if (!user || user.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Access denied. Admin only." });
    }
    req.user.role = user.role;
    next();
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error verifying admin access" });
  }
};

// Helper to get latest status for all services
async function getLatestStatus() {
  // Get list of unique services
  const services = [
    "Google Auth",
    "GitHub Auth",
    "OpenRouter API",
    "Brevo API",
    "PayU",
    "PhonePe",
    "Database",
  ];

  const latestStatus = await Promise.all(
    services.map(async (serviceName) => {
      const log = await ServiceHealthLog.findOne({ serviceName }).sort({
        timestamp: -1,
      });
      return (
        log || {
          serviceName,
          status: "unknown",
          responseTime: 0,
          timestamp: null,
        }
      );
    })
  );

  return latestStatus;
}

// Get current status of all services
router.get("/status", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const status = await getLatestStatus();
    res.json({ success: true, data: status });
  } catch (error) {
    console.error("Error fetching service status:", error);
    res.status(500).json({ success: false, message: "Failed to fetch status" });
  }
});

// Trigger a manual health check
router.post("/check", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const results = await ServiceHealthService.checkAllServices(true);
    res.json({ success: true, data: results });
  } catch (error) {
    console.error("Error running manual check:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to run health checks" });
  }
});

// Get historical data for a specific service or all
router.get("/history", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { serviceName, limit = 50 } = req.query;
    const query = {};
    if (serviceName) {
      query.serviceName = serviceName;
    }

    const history = await ServiceHealthLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, data: history });
  } catch (error) {
    console.error("Error fetching history:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch history" });
  }
});

// Get statistics (uptime percentage)
router.get("/stats", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const stats = await ServiceHealthLog.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: "$serviceName",
          totalChecks: { $sum: 1 },
          operationalChecks: {
            $sum: { $cond: [{ $eq: ["$status", "operational"] }, 1, 0] },
          },
          avgResponseTime: { $avg: "$responseTime" },
        },
      },
      {
        $project: {
          serviceName: "$_id",
          uptime: {
            $multiply: [
              { $divide: ["$operationalChecks", "$totalChecks"] },
              100,
            ],
          },
          avgResponseTime: 1,
          _id: 0,
        },
      },
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
});

module.exports = router;
