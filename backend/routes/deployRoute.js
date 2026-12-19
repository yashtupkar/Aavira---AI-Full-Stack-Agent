const express = require("express");
const axios = require("axios");
const Project = require("../models/ProjectSchema");
const { buildProjectToZip } = require("../services/ProjectBuilderService");

const router = express.Router();

/**
 * Build project from MongoDB files and deploy static dist/ to Netlify
 * POST /api/deploy/netlify/:sessionId
 */
router.post("/netlify/:sessionId", async (req, res) => {
  const { sessionId } = req.params;

  if (!process.env.NETLIFY_TOKEN) {
    return res.status(500).json({
      success: false,
      error: "NETLIFY_TOKEN is not configured on the server.",
    });
  }

  let project;
  try {
    project = await Project.findOne({ sessionId });
    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found for this session.",
      });
    }

    project.deploymentStatus = "deploying";
    await project.save();

    // 1. Build Vite project into dist/ ZIP
    const zipBuffer = await buildProjectToZip(project);

    // 2. Reuse existing Netlify site if already deployed, otherwise create one
    let siteId = project.deploymentMetadata?.netlifySiteId;
    let siteUrl = project.deploymentMetadata?.netlifyUrl || "";

    if (!siteId) {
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
      siteId = siteRes.data.id;
      siteUrl = siteRes.data.ssl_url || siteRes.data.url || "";
    }

    // 3. Upload ZIP deploy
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

    const deployId = deployRes.data?.id;
    let latest = deployRes.data;

    // 4. Poll until ready (up to 30s)
    const start = Date.now();
    while (
      deployId &&
      Date.now() - start < 30000 &&
      latest?.state !== "ready" &&
      latest?.state !== "current" &&
      latest?.state !== "error"
    ) {
      await new Promise((r) => setTimeout(r, 2000));
      const statusRes = await axios.get(
        `https://api.netlify.com/api/v1/deploys/${deployId}`,
        {
          headers: { Authorization: `Bearer ${process.env.NETLIFY_TOKEN}` },
        }
      );
      latest = statusRes.data;
    }

    if (latest?.state === "error") {
      throw new Error(latest?.error_message || "Netlify deploy entered error state");
    }

    const finalUrl = latest?.ssl_url || latest?.deploy_ssl_url || siteUrl;

    project.publishedUrl = finalUrl;
    project.deploymentStatus = "deployed";
    project.deploymentMetadata = {
      ...(project.deploymentMetadata || {}),
      netlifySiteId: siteId,
      netlifyUrl: finalUrl,
      deployedAt: project.deploymentMetadata?.deployedAt || new Date(),
      lastUpdated: new Date(),
    };
    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project built and deployed to Netlify successfully",
      siteUrl: finalUrl,
      siteId,
      deployId,
      readyState: latest?.state || "ready",
    });
  } catch (err) {
    console.error("Netlify deploy error:", err?.response?.data || err.message);
    if (project) {
      project.deploymentStatus = "failed";
      await project.save().catch(() => {});
    }
    return res.status(500).json({
      success: false,
      error: err?.response?.data?.message || err.message || "Deployment failed",
    });
  }
});

/**
 * Get project deployment status
 * GET /api/deploy/status/:sessionId
 */
router.get("/status/:sessionId", async (req, res) => {
  try {
    const project = await Project.findOne({ sessionId: req.params.sessionId })
      .select("publishedUrl deploymentStatus deploymentMetadata projectTitle")
      .lean();
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found" });
    }
    return res.json({
      success: true,
      deploymentStatus: project.deploymentStatus,
      publishedUrl: project.publishedUrl,
      deploymentMetadata: project.deploymentMetadata,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
