const express = require("express");
const router = express.Router();
const Project = require("../models/ProjectSchema");
const JSZip = require("jszip");
const axios = require("axios");
const FormData = require("form-data");
require("dotenv").config();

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

    // Prepare form-data
    const formData = new FormData();
    formData.append("file", zipBuffer, {
      filename: "site.zip",
      contentType: "application/zip",
    });

    
    const netlifyRes = await axios.post(
      "https://api.netlify.com/api/v1/sites",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
        },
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

router.post("/netlify/:sessionId", async (req, res) => {
  try {
    const baseDomain = process.env.PUBLISH_BASE_DOMAIN || "devplex.in";
    const project = await Project.findOne({ sessionId: req.params.sessionId });
    if (!project) return res.status(404).json({ error: "Project not found" });

    const slugInput = (req.body && req.body.slug) || project.projectTitle || "site";
    const slug = (slugInput || "site")
      .toLowerCase()
      .replace(/[^a-z0-9\-\s]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .substring(0, 63);

    const zip = new JSZip();
    project.files.forEach((file) => {
      zip.file(file.filename, file.code);
    });
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    const formData = new FormData();
    formData.append("file", zipBuffer, {
      filename: "site.zip",
      contentType: "application/zip",
    });

    const siteRes = await axios.post(
      "https://api.netlify.com/api/v1/sites",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${process.env.NETLIFY_TOKEN}`,
        },
      }
    );

    const siteId = siteRes.data.id;
    const netlifyUrl = siteRes.data.url;

    const customDomain = `${slug}.${baseDomain}`;

    let domainRes = null;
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
      console.error("Domain alias error:", domainErr?.response?.data || domainErr.message);
    }

    project.publishedUrl = customDomain;
    await project.save();

    res.status(200).json({
      message: "Deployed successfully!",
      siteUrl: `https://${customDomain}`,
      fallbackUrl: netlifyUrl,
      domainStatus: domainRes?.status || null,
    });
  } catch (err) {
    console.error("Netlify deploy error:", err?.response?.data || err.message);
    res.status(500).json({
      error: "Deployment failed",
      details: err?.response?.data || err.message,
    });
  }
});

module.exports = router;
