const express = require("express");

const LogSchema = require("../models/LogSchema");

const router = express.Router();



//get all routes
router.get("/logs", async (req, res) => {
    try {
        const logs = await LogSchema.find();
      res.json(logs);
  } catch (error) {
      console.error("Error fetching logs:", error.message);
      res.status(500).json({ error: "Internal Server Error", details: error.message });
    }
});

module.exports = router;
