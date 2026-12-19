const express = require("express");
const router = express.Router();
const Coupon = require("../models/Coupon");
const User = require("../models/User");
const authMiddleware = require("../middleWares/authMiddleware");

// Middleware to check if user is admin
const adminCheck = async (req, res, next) => {
  try {
    if (!req.user || (!req.user.id && !req.user._id)) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const userId = req.user.id || req.user._id;
    if (req.user.role === "admin") return next();
    
    const user = await User.findById(userId).select("role");
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admin only." });
    }
    req.user.role = user.role;
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({ error: "Error verifying admin access" });
  }
};

// GET all coupons
router.get("/", authMiddleware, adminCheck, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (error) {
    console.error("Error fetching coupons:", error);
    res.status(500).json({ error: "Failed to fetch coupons" });
  }
});

// POST create coupon
router.post("/", authMiddleware, adminCheck, async (req, res) => {
  try {
    const { code, discount, type, description, minAmount, maxUses, expiresAt, isActive } = req.body;

    if (!code || !discount || !type) {
      return res.status(400).json({ error: "Code, discount, and type are required" });
    }

    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({ error: "Coupon code already exists" });
    }

    const newCoupon = new Coupon({
      code: code.toUpperCase(),
      discount,
      type,
      description,
      minAmount: minAmount || 0,
      maxUses: maxUses || null,
      expiresAt: expiresAt || null,
      isActive: isActive !== undefined ? isActive : true,
    });

    await newCoupon.save();
    res.status(201).json(newCoupon);
  } catch (error) {
    console.error("Error creating coupon:", error);
    res.status(500).json({ error: "Failed to create coupon" });
  }
});

// PUT update coupon
router.put("/:id", authMiddleware, adminCheck, async (req, res) => {
  try {
    const { code, discount, type, description, minAmount, maxUses, expiresAt, isActive } = req.body;

    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found" });
    }

    if (code && code.toUpperCase() !== coupon.code) {
      const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
      if (existingCoupon) {
        return res.status(400).json({ error: "Coupon code already exists" });
      }
      coupon.code = code.toUpperCase();
    }

    if (discount !== undefined) coupon.discount = discount;
    if (type) coupon.type = type;
    if (description !== undefined) coupon.description = description;
    if (minAmount !== undefined) coupon.minAmount = minAmount;
    if (maxUses !== undefined) coupon.maxUses = maxUses;
    if (expiresAt !== undefined) coupon.expiresAt = expiresAt;
    if (isActive !== undefined) coupon.isActive = isActive;

    await coupon.save();
    res.json(coupon);
  } catch (error) {
    console.error("Error updating coupon:", error);
    res.status(500).json({ error: "Failed to update coupon" });
  }
});

// DELETE coupon
router.delete("/:id", authMiddleware, adminCheck, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found" });
    }
    res.json({ message: "Coupon deleted successfully" });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    res.status(500).json({ error: "Failed to delete coupon" });
  }
});

// PATCH toggle active status
router.patch("/:id/toggle-status", authMiddleware, adminCheck, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found" });
    }

    coupon.isActive = !coupon.isActive;
    await coupon.save();
    res.json(coupon);
  } catch (error) {
    console.error("Error toggling coupon status:", error);
    res.status(500).json({ error: "Failed to toggle coupon status" });
  }
});

module.exports = router;
