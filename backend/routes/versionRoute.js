const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleWares/authMiddleware");
const Project = require("../models/ProjectSchema");
const VersionControlService = require("../services/VersionControlService");

/**
 * Check if the authenticated user can read or write the project.
 */
function checkProjectAccess(project, userId, requireWrite = false) {
  if (!project) return { allowed: false, status: 404, message: "Project not found" };

  const uid = String(userId || "");
  const ownerId = String(project.userId?._id || project.userId || "");

  if (ownerId && ownerId === uid) {
    return { allowed: true, role: "owner" };
  }

  const collab = (project.collaborators || []).find(
    (c) => String(c.userId?._id || c.userId || "") === uid
  );

  if (collab) {
    if (requireWrite && collab.role !== "editor") {
      return {
        allowed: false,
        status: 403,
        message: "Only project owners and editors can modify versions",
      };
    }
    return { allowed: true, role: collab.role };
  }

  if (!requireWrite && project.visibility === "public") {
    return { allowed: true, role: "viewer" };
  }

  return {
    allowed: false,
    status: 403,
    message: "You do not have access to this project",
  };
}

// GET /api/projects/:sessionId/versions - List version history
router.get("/projects/:sessionId/versions", authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { limit, page } = req.query;

    const project = await Project.findOne({ sessionId }).lean();
    const access = checkProjectAccess(project, req.user._id || req.user.id, false);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.message });
    }

    const result = await VersionControlService.listVersions(sessionId, { limit, page });
    return res.status(200).json({
      success: true,
      role: access.role,
      ...result,
    });
  } catch (error) {
    console.error("[VersionRoute] List error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch project versions",
      error: error.message,
    });
  }
});

// GET /api/projects/:sessionId/versions/:versionNumber - Get version detail & diff
router.get(
  "/projects/:sessionId/versions/:versionNumber",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId, versionNumber } = req.params;
      const project = await Project.findOne({ sessionId }).lean();
      const access = checkProjectAccess(project, req.user._id || req.user.id, false);
      if (!access.allowed) {
        return res.status(access.status).json({ success: false, message: access.message });
      }

      const detail = await VersionControlService.getVersionDetail(sessionId, versionNumber);
      if (!detail) {
        return res.status(404).json({
          success: false,
          message: `Version v${versionNumber} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        ...detail,
      });
    } catch (error) {
      console.error("[VersionRoute] Detail error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch version details",
        error: error.message,
      });
    }
  }
);

// POST /api/projects/:sessionId/versions - Create manual named checkpoint
router.post("/projects/:sessionId/versions", authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { label } = req.body || {};

    const project = await Project.findOne({ sessionId });
    const access = checkProjectAccess(project, req.user._id || req.user.id, true);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.message });
    }

    const { created, version } = await VersionControlService.createVersionSnapshot({
      project,
      userId: req.user._id || req.user.id,
      source: "checkpoint",
      label: label?.trim() || "Manual checkpoint",
      force: true,
    });

    return res.status(201).json({
      success: true,
      created,
      message: `Saved checkpoint v${version.versionNumber}`,
      version,
    });
  } catch (error) {
    console.error("[VersionRoute] Create checkpoint error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create checkpoint",
      error: error.message,
    });
  }
});

// POST /api/projects/:sessionId/versions/:versionNumber/rollback - Rollback to version
router.post(
  "/projects/:sessionId/versions/:versionNumber/rollback",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId, versionNumber } = req.params;
      const project = await Project.findOne({ sessionId });
      const access = checkProjectAccess(project, req.user._id || req.user.id, true);
      if (!access.allowed) {
        return res.status(access.status).json({ success: false, message: access.message });
      }

      const result = await VersionControlService.rollbackToVersion({
        sessionId,
        versionNumber,
        userId: req.user._id || req.user.id,
      });

      return res.status(200).json({
        success: true,
        message: `Switched to v${result.switchedToVersion}`,
        switchedToVersion: result.switchedToVersion,
        currentVersion: result.currentVersion,
        files: result.project.files,
      });
    } catch (error) {
      console.error("[VersionRoute] Rollback error:", error);
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Failed to rollback project version",
      });
    }
  }
);

module.exports = router;
