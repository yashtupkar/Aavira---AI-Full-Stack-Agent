const express = require("express");
const router = express.Router();
const Api = require("../models/ApiSchema");

// CREATE - POST /api
router.post("/add-api", async (req, res) => {
  try {
    const newApi = new Api(req.body);
    const savedApi = await newApi.save();
    res.status(201).json(savedApi);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// READ ALL - GET /api
router.get("/all-apis", async (req, res) => {
  try {
    const apis = await Api.find();
    res.json(apis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ ONE - GET /api/:id
router.get("/get-api/:id", async (req, res) => {
  try {
    const api = await Api.findOne({ id: req.params.id });
    if (!api) return res.status(404).json({ error: "API not found" });
    res.json(api);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE - PUT /api/:id
router.put("/update-api/:id", async (req, res) => {
  try {
    const updatedApi = await Api.findOneAndUpdate(
      { _id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedApi) return res.status(404).json({ error: "API not found" });
    res.json(updatedApi);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE - DELETE /api/:id
router.delete("/delete-api/:id", async (req, res) => {
  try {
    const deletedApi = await Api.findOneAndDelete({ _id: req.params.id });
    if (!deletedApi) return res.status(404).json({ error: "API not found" });
    res.json({ message: "API deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//Bulk Update
router.post("/bulk-apis-update", async (req, res) => {
  try {
    const { ids, enabled } = req.body;

    if (!Array.isArray(ids) || typeof enabled !== "boolean") {
      return res.status(400).json({ message: "Invalid request data" });
    }

    const result = await Api.updateMany(
      { _id: { $in: ids } },
      { $set: { enabled: enabled } }
    );

    res.json({
      message: `${result.modifiedCount || result.nModified} APIs updated`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


//Bulk Delete
router.post("/bulk-apis-delete", async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids)) {
      return res.status(400).json({ message: "Invalid request data" });
    }

    const result = await Api.deleteMany({ _id: { $in: ids } });

    res.json({
      message: `${result.deletedCount} APIs deleted`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
