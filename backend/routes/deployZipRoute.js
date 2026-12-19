const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const JSZip = require("jszip");
require("dotenv").config();

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
});

router.post("/netlify", upload.single("file"), async (req, res) => {
  try {
    if (!process.env.NETLIFY_TOKEN) {
      return res.status(500).json({ error: "NETLIFY_TOKEN not configured" });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: "No ZIP file provided" });
    }

    let zipBuffer = req.file.buffer;

    // Normalize ZIP structure: ensure index.html is at the root
    try {
      const originalZip = await JSZip.loadAsync(zipBuffer);
      const allEntries = Object.keys(originalZip.files);
      const filesOnly = allEntries.filter((e) => !originalZip.files[e].dir);

      const hasRootIndex = filesOnly.some(
        (e) =>
          e.toLowerCase() === "index.html" ||
          e.toLowerCase() === "./index.html"
      );

      if (!hasRootIndex) {
        const topLevelSegments = new Set(
          filesOnly.map((e) => e.split("/")[0]).filter((s) => s.length)
        );

        if (topLevelSegments.size === 1) {
          const prefix = [...topLevelSegments][0];
          // Check if the single top level segment is not index.html itself (though it shouldn't be based on split)
          if (prefix.toLowerCase() !== "index.html") {
            const flattened = new JSZip();
            let flattenedAny = false;
            await Promise.all(
              filesOnly.map(async (path) => {
                const data = await originalZip.file(path).async("nodebuffer");
                const withoutPrefix = path.startsWith(prefix + "/")
                  ? path.slice(prefix.length + 1)
                  : path;
                if (withoutPrefix) {
                  flattened.file(withoutPrefix, data);
                  flattenedAny = true;
                }
              })
            );
            if (flattenedAny) {
              zipBuffer = await flattened.generateAsync({ type: "nodebuffer" });
            }
          }
        }
      }
    } catch (zipErr) {
      console.error("ZIP normalization error:", zipErr);
      // If parsing fails, proceed with original buffer
    }

    const siteRes = await axios.post(
      "https://api.netlify.com/api/v1/sites",
      {},
      {
        headers: {
          Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    const siteId = siteRes.data.id;
    const siteUrl = siteRes.data.url;

    const deployRes = await axios.post(
      `https://api.netlify.com/api/v1/sites/${siteId}/deploys`,
      zipBuffer,
      {
        headers: {
          Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
          "Content-Type": "application/zip",
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    const deployId = deployRes?.data?.id || null;
    const initialState = deployRes?.data?.state || null;

    if (req.query.wait === "1" || req.query.wait === "true") {
      const start = Date.now();
      let last = deployRes.data;
      while (Date.now() - start < 30000) {
        if (last?.state === "ready" || last?.state === "current") break;
        await new Promise((r) => setTimeout(r, 2000));
        const status = await axios.get(
          `https://api.netlify.com/api/v1/deploys/${deployId}`,
          { headers: { Authorization: `Bearer ${process.env.NETLIFY_TOKEN}` } }
        );
        last = status.data;
      }
      return res.status(200).json({
        success: true,
        message: "Deployed successfully",
        siteUrl: last?.ssl_url || siteUrl || null,
        siteId,
        deployId,
        readyState: last?.state || initialState,
      });
    } else {
      return res.status(200).json({
        success: true,
        message: "Deployed successfully",
        siteUrl: deployRes?.data?.ssl_url || siteUrl || null,
        siteId,
        deployId,
        readyState: initialState,
      });
    }
  } catch (err) {
    const details = err?.response?.data || err.message;
    return res.status(500).json({ error: "Deployment failed", details });
  }
});

module.exports = router;

/**
 * Optional: check deploy status
 * GET /api/deploy-zip/status/:deployId
 */
router.get("/status/:deployId", async (req, res) => {
  try {
    const { deployId } = req.params;
    const statusRes = await axios.get(
      `https://api.netlify.com/api/v1/deploys/${deployId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
        },
      }
    );
    return res.json({
      success: true,
      state: statusRes.data.state,
      siteUrl: statusRes.data.ssl_url || statusRes.data.url || null,
      siteId: statusRes.data.site_id || null,
    });
  } catch (err) {
    const details = err?.response?.data || err.message;
    return res.status(500).json({ error: "Status check failed", details });
  }
});
