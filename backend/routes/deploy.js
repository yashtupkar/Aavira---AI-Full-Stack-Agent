const express = require("express");
const router = express.Router();
const Project = require("../models/ProjectSchema");
const SubdomainService = require("../services/SubdomainService");
const JSZip = require("jszip");
const axios = require("axios");
const FormData = require("form-data");
const multer = require("multer");
const authMiddleware = require("../middleWares/authMiddleware");
require("dotenv").config();

const baseDomain = process.env.PUBLISH_BASE_DOMAIN || "devplex.in";

const uploadZip = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/zip",
      "application/x-zip-compressed",
      "multipart/x-zip",
    ];
    if (
      allowed.includes(file.mimetype) ||
      (file.originalname || "").toLowerCase().endsWith(".zip")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only ZIP files are allowed"));
    }
  },
});

/**
 * Check subdomain availability
 * GET /api/deploy/check-subdomain/:subdomain
 */
router.get("/check-subdomain/:subdomain", async (req, res) => {
  try {
    const { subdomain } = req.params;
    const { sessionId } = req.query; // Optional: exclude current project

    // Validate format
    const validation = SubdomainService.validateSubdomain(subdomain);
    if (!validation.valid) {
      return res.status(400).json({
        available: false,
        error: validation.error,
      });
    }

    // Check availability
    const availability = await SubdomainService.checkAvailability(
      subdomain.toLowerCase(),
      sessionId || null
    );

    res.json({
      available: availability.available,
      message: availability.message,
      subdomain: subdomain.toLowerCase(),
    });
  } catch (error) {
    console.error("Error checking subdomain:", error);
    res.status(500).json({
      available: false,
      error: "Failed to check subdomain availability",
    });
  }
});

/**
 * Get deployment status
 * GET /api/deploy/status/:sessionId
 */
router.get("/status/:sessionId", async (req, res) => {
  try {
    const project = await Project.findOne({ sessionId: req.params.sessionId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json({
      deploymentStatus: project.deploymentStatus || "not_deployed",
      publishedUrl: project.publishedUrl || "",
      deploymentMetadata: project.deploymentMetadata || {},
      hasDeployment: project.deploymentStatus === "deployed",
    });
  } catch (error) {
    console.error("Error fetching deployment status:", error);
    res.status(500).json({ error: "Failed to fetch deployment status" });
  }
});

/**
 * Enhanced Netlify deployment with subdomain support
 * POST /api/deploy/netlify/:sessionId
 */
router.post("/netlify/:sessionId", async (req, res) => {
  let project = null;
  try {
    const { sessionId } = req.params;
    const { subdomain, force = false } = req.body;

    // Find project
    project = await Project.findOne({ sessionId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Validate project has files
    if (!project.files || project.files.length === 0) {
      return res.status(400).json({
        error: "Project has no files to deploy",
      });
    }

    // Determine subdomain
    let finalSubdomain = null;
    if (subdomain) {
      // Validate custom subdomain
      const validation = SubdomainService.validateSubdomain(subdomain);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      // Check availability (unless force is true)
      if (!force) {
        const availability = await SubdomainService.checkAvailability(
          subdomain.toLowerCase(),
          sessionId
        );
        if (!availability.available) {
          const suggestions = await SubdomainService.suggestAlternatives(
            subdomain.toLowerCase()
          );
          return res.status(409).json({
            error: availability.message,
            suggestions,
          });
        }
      }

      finalSubdomain = subdomain.toLowerCase();
    } else {
      // Auto-generate subdomain
      finalSubdomain = await SubdomainService.generateUniqueSubdomain(
        project.projectTitle,
        sessionId
      );
    }

    // Update deployment status to 'deploying'
    project.deploymentStatus = "deploying";
    await project.save();

    // Build ZIP file
    const zip = new JSZip();
    project.files.forEach((file) => {
      zip.file(file.filename, file.code);
    });
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    // Prepare form-data for Netlify
    // Deploy to Netlify
    let siteRes;
    try {
      siteRes = await axios.post(
        "https://api.netlify.com/api/v1/sites",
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
    } catch (netlifyError) {
      project.deploymentStatus = "failed";
      await project.save();

      const errorMessage =
        netlifyError?.response?.data?.message ||
        netlifyError?.message ||
        "Netlify deployment failed";

      return res.status(500).json({
        error: "Deployment failed",
        details: errorMessage,
        netlifyError: netlifyError?.response?.data,
      });
    }

    const siteId = siteRes.data.id;
    const netlifyUrl = siteRes.data.url;
    const customDomain = `${finalSubdomain}.${baseDomain}`;

    // Add custom domain to Netlify site
    let domainRes = null;
    let domainError = null;
    try {
      domainRes = await axios.post(
        `https://api.netlify.com/api/v1/sites/${siteId}/domains`,
        { name: customDomain },
        {
          headers: {
            Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      );
    } catch (domainErr) {
      console.error(
        "Domain alias error:",
        domainErr?.response?.data || domainErr.message
      );
      domainError = domainErr?.response?.data?.message || domainErr.message;
      // Continue even if domain addition fails - site is still deployed
    }

    // Update project with deployment info
    project.deploymentStatus = "deployed";
    project.publishedUrl = `https://${customDomain}`;
    project.deploymentMetadata = {
      netlifySiteId: siteId,
      netlifyUrl: netlifyUrl,
      customSubdomain: finalSubdomain,
      deployedAt: new Date(),
      lastUpdated: new Date(),
    };
    await project.save();

    res.status(200).json({
      success: true,
      message: "Deployed successfully!",
      siteUrl: `https://${customDomain}`,
      fallbackUrl: netlifyUrl,
      subdomain: finalSubdomain,
      domainStatus: domainRes?.status || null,
      domainWarning: domainError
        ? `Domain configuration may take a few minutes to propagate. ${domainError}`
        : null,
    });
  } catch (err) {
    console.error("Netlify deploy error:", err?.response?.data || err.message);

    // Update project status to failed if we have the project
    if (project) {
      try {
        project.deploymentStatus = "failed";
        await project.save();
      } catch (saveError) {
        console.error("Error updating project status:", saveError);
      }
    }

    res.status(500).json({
      error: "Deployment failed",
      details: err?.response?.data || err.message,
    });
  }
});

router.post("/netlify/upload", uploadZip.single("file"), async (req, res) => {
  try {
    if (!process.env.NETLIFY_TOKEN) {
      return res.status(400).json({ error: "NETLIFY_TOKEN is not configured" });
    }
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: "ZIP file is required" });
    }
    const siteRes = await axios.post(
      "https://api.netlify.com/api/v1/sites",
      req.file.buffer,
      {
        headers: {
          Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
          "Content-Type": "application/zip",
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );
    return res.status(200).json({
      success: true,
      message: "Deployed successfully",
      siteUrl: siteRes.data.url,
      netlifySiteId: siteRes.data.id,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Deployment failed",
      details: err?.response?.data || err.message,
    });
  }
});

/**
 * Update/re-deploy existing project
 * PUT /api/deploy/update/:sessionId
 */
router.put("/update/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { subdomain } = req.body;

    const project = await Project.findOne({ sessionId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // If subdomain provided, validate it
    if (subdomain) {
      const validation = SubdomainService.validateSubdomain(subdomain);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const availability = await SubdomainService.checkAvailability(
        subdomain.toLowerCase(),
        sessionId
      );
      if (!availability.available) {
        return res.status(409).json({
          error: availability.message,
        });
      }
    }

    // Use existing subdomain or new one
    const finalSubdomain = subdomain
      ? subdomain.toLowerCase()
      : project.deploymentMetadata?.customSubdomain ||
        (await SubdomainService.generateUniqueSubdomain(
          project.projectTitle,
          sessionId
        ));

    // Update deployment status
    project.deploymentStatus = "deploying";
    await project.save();

    // Build ZIP
    const zip = new JSZip();
    project.files.forEach((file) => {
      zip.file(file.filename, file.code);
    });
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    // Check if we have existing Netlify site ID
    const existingSiteId = project.deploymentMetadata?.netlifySiteId;

    let siteId;
    let netlifyUrl;

    if (existingSiteId) {
      // Update existing site
      try {
        const updateRes = await axios.post(
          `https://api.netlify.com/api/v1/sites/${existingSiteId}/deploys`,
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

        siteId = existingSiteId;
        netlifyUrl = project.deploymentMetadata.netlifyUrl;
      } catch (updateError) {
        // If update fails, create new site
        const newSiteRes = await axios.post(
          "https://api.netlify.com/api/v1/sites",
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

        siteId = newSiteRes.data.id;
        netlifyUrl = newSiteRes.data.url;
      }
    } else {
      // Create new site
      const siteRes = await axios.post(
        "https://api.netlify.com/api/v1/sites",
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

      siteId = siteRes.data.id;
      netlifyUrl = siteRes.data.url;
    }

    const customDomain = `${finalSubdomain}.${baseDomain}`;

    // Update domain
    try {
      await axios.post(
        `https://api.netlify.com/api/v1/sites/${siteId}/domains`,
        { name: customDomain },
        {
          headers: {
            Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      );
    } catch (domainErr) {
      console.error(
        "Domain update error:",
        domainErr?.response?.data || domainErr.message
      );
    }

    // Update project
    project.deploymentStatus = "deployed";
    project.publishedUrl = `https://${customDomain}`;
    project.deploymentMetadata = {
      ...project.deploymentMetadata,
      netlifySiteId: siteId,
      netlifyUrl: netlifyUrl,
      customSubdomain: finalSubdomain,
      lastUpdated: new Date(),
    };
    await project.save();

    res.json({
      success: true,
      message: "Project updated successfully!",
      siteUrl: `https://${customDomain}`,
      fallbackUrl: netlifyUrl,
      subdomain: finalSubdomain,
    });
  } catch (error) {
    console.error("Update deployment error:", error);
    res.status(500).json({
      error: "Failed to update deployment",
      details: error?.response?.data || error.message,
    });
  }
});

/**
 * Delete/unpublish deployment
 * DELETE /api/deploy/:sessionId
 */
router.delete("/:sessionId", async (req, res) => {
  try {
    const project = await Project.findOne({ sessionId: req.params.sessionId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const siteId = project.deploymentMetadata?.netlifySiteId;

    if (siteId) {
      try {
        // Delete site from Netlify
        await axios.delete(`https://api.netlify.com/api/v1/sites/${siteId}`, {
          headers: {
            Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
          },
        });
      } catch (deleteError) {
        console.error(
          "Error deleting Netlify site:",
          deleteError?.response?.data || deleteError.message
        );
        // Continue even if Netlify deletion fails
      }
    }

    // Update project
    project.deploymentStatus = "not_deployed";
    project.publishedUrl = "";
    project.deploymentMetadata = {
      netlifySiteId: "",
      netlifyUrl: "",
      customSubdomain: "",
      deployedAt: null,
      lastUpdated: null,
    };
    await project.save();

    res.json({
      success: true,
      message: "Deployment removed successfully",
    });
  } catch (error) {
    console.error("Delete deployment error:", error);
    res.status(500).json({
      error: "Failed to remove deployment",
      details: error?.response?.data || error.message,
    });
  }
});

/**
 * Legacy endpoint - kept for backward compatibility
 * POST /api/deploy/deploy/:sessionId
 */
router.post("/deploy/:sessionId", async (req, res) => {
  try {
    const project = await Project.findOne({ sessionId: req.params.sessionId });
    if (!project) return res.status(404).json({ error: "Project not found" });

    // Build ZIP
    const zip = new JSZip();
    project.files.forEach((file) => {
      zip.file(file.filename, file.code);
    });
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    const netlifyRes = await axios.post(
      "https://api.netlify.com/api/v1/sites",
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

    res.status(200).json({
      message: "Deployed successfully!",
      siteUrl: netlifyRes.data.url,
    });
  } catch (err) {
    console.error("Deploy error:", err?.response?.data || err.message);
    res.status(500).json({
      error: "Deployment failed",
      details: err?.response?.data || err.message,
    });
  }
});

module.exports = router;
