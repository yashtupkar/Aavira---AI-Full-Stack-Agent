const express = require("express");
const router = express.Router();
const Project = require("../models/ProjectSchema");
const User = require("../models/User");
const JSZip = require("jszip");
const GitHubService = require("../services/GitHubService");
const authMiddleware = require("../middleWares/authMiddleware");

require("dotenv").config();


router.post("/export/:sessionId", async (req, res) => {
  try {
    const project = await Project.findOne({ sessionId: req.params.sessionId });
    if (!project) return res.status(404).json({ error: "Project not found" });

    const zip = new JSZip();
    const projectFolder = zip.folder(project.projectTitle || "project");

    project.files.forEach((file) => {
      const pathParts = file.filename.split("/");
      const fileName = pathParts.pop();
      const filePath = pathParts.join("/");

      const targetFolder = filePath
        ? projectFolder.folder(filePath)
        : projectFolder;

      targetFolder.file(fileName, file.code);
    });

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    const safeTitle = (project.projectTitle || "project").replace(
      /[<>:"/\\|?*]+/g,
      "_"
    );

    res.setHeader("X-Project-Title", safeTitle); // <-- This line is important
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${safeTitle}.zip`
    );
    res.setHeader("Content-Type", "application/zip");

    res.send(zipBuffer);
  } catch (err) {
    console.error("Export error:", err?.response?.data || err.message);
    res.status(500).json({
      error: "Export failed",
      details: err?.response?.data || err.message,
    });
  }
});

// Get user's GitHub repositories
router.get("/github/repos", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user || !user.githubAccessToken) {
      return res.status(401).json({ 
        error: "GitHub account not connected",
        isConnected: false 
      });
    }

    const githubService = new GitHubService(user.githubAccessToken);
    const repos = await githubService.getUserRepositories();

    res.json({ 
      success: true,
      repos,
      isConnected: true 
    });
  } catch (error) {
    console.error("Error fetching GitHub repositories:", error);
    res.status(500).json({ 
      error: "Failed to fetch repositories",
      details: error.message 
    });
  }
});

// Create a new GitHub repository
router.post("/github/create-repo", authMiddleware, async (req, res) => {
  try {
    const { repoName, description, isPrivate } = req.body;

    if (!repoName) {
      return res.status(400).json({ error: "Repository name is required" });
    }

    const user = await User.findById(req.user.id);
    
    if (!user || !user.githubAccessToken) {
      return res.status(401).json({ error: "GitHub account not connected" });
    }

    const githubService = new GitHubService(user.githubAccessToken);
    const repo = await githubService.createRepository(
      repoName,
      description || "",
      isPrivate || false
    );

    res.json({ 
      success: true,
      repository: repo 
    });
  } catch (error) {
    console.error("Error creating GitHub repository:", error);
    res.status(500).json({ 
      error: "Failed to create repository",
      details: error.message 
    });
  }
});

// Export project to GitHub
router.post("/github/export/:sessionId", authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { repoName, repoDescription, isPrivate, existingRepo, branch, commitMessage } = req.body;

    // Validate required fields
    if (!existingRepo && !repoName) {
      return res.status(400).json({ 
        error: "Either existingRepo or repoName is required" 
      });
    }

    // Get project
    const project = await Project.findOne({ sessionId });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Check if user owns the project (optional security check)
    // You may want to add project ownership validation here

    // Get user with GitHub token
    const user = await User.findById(req.user.id);
    if (!user || !user.githubAccessToken) {
      return res.status(401).json({ error: "GitHub account not connected" });
    }

    // Create GitHub service instance
    const githubService = new GitHubService(user.githubAccessToken);

    // Export project to GitHub
    const result = await githubService.exportProject(project.files, {
      repoName,
      repoDescription,
      isPrivate: isPrivate || false,
      existingRepo,
      branch: branch || "main",
      commitMessage: commitMessage || `Export ${project.projectTitle || "project"} from Devplex`,
    });

    res.json({
      success: true,
      message: "Project exported to GitHub successfully",
      ...result,
    });
  } catch (error) {
    console.error("Error exporting to GitHub:", error);
    res.status(500).json({
      error: "Failed to export project to GitHub",
      details: error.message,
    });
  }
});

module.exports = router;
