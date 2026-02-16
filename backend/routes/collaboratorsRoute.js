const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const mongoose = require("mongoose");
const authMiddleware = require("../middleWares/authMiddleware");
const Project = require("../models/ProjectSchema");
const ProjectInvite = require("../models/ProjectInvite");
const User = require("../models/User");
const { sendEmail } = require("../config/emailSender");
const { createNotification } = require("../services/notificationService");
const { COLLAB_INVITE_TEMPLATE } = require("../config/emailTampletes");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function buildAcceptUrl(token) {
  const base = process.env.FRONTEND_URL || "http://localhost:5174";
  return `${base}/invite/accept?token=${token}`;
}

function isOwner(req, project) {
  const uid = (req.user.id || req.user._id || "").toString();
  const ownerId = (project.userId?._id || project.userId || "").toString();
  return ownerId === uid;
}

function isCollaborator(req, project) {
  const uid = (req.user.id || req.user._id || "").toString();
  if (!uid) return false;
  return (project.collaborators || []).some((c) => {
    const cid = (c.userId?._id || c.userId || "").toString();
    return cid === uid;
  });
}

// Invite collaborator by email
router.post(
  "/projects/:sessionId/collaborators/invite",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { email, role = "viewer" } = req.body;
      if (!email) {
        return res
          .status(400)
          .json({ success: false, message: "Email is required" });
      }
      if (!["viewer", "editor"].includes(role)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid role" });
      }

      const recipient = await User.findOne({ email: email.toLowerCase() });
    

      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project)) {
        return res
          .status(403)
          .json({
            success: false,
            message: "Only owner can invite collaborators",
          });
      }

      const expiresDays = parseInt(process.env.INVITE_EXPIRY_DAYS || "7", 10);
      const expiresAt = new Date(
        Date.now() + expiresDays * 24 * 60 * 60 * 1000
      );

      const token = generateToken();
      const tokenHash = hashToken(token);

      const invite = await ProjectInvite.create({
        projectId: project._id,
        email: email.toLowerCase(),
        role,
        tokenHash,
        invitedBy: req.user.id || req.user._id,
        expiresAt,
      });

      const acceptUrl = buildAcceptUrl(token);
      const inviterName =
        req.user.name || req.user.username || "A Devplex user";
      const html = COLLAB_INVITE_TEMPLATE.replace(
        /{{projectTitle}}/g,
        project.projectTitle || "Untitled Project"
      )
        .replace(/{{inviterName}}/g, inviterName)
        .replace(/{{role}}/g, role)
        .replace(/{{acceptUrl}}/g, acceptUrl)
        .replace(/{{expiresIn}}/g, `${expiresDays} days`)
        .replace(/{{inviteeEmail}}/g, email);

      try {
        await sendEmail(
          email,
          `Devplex: Invitation to collaborate on ${
            project.projectTitle || "a project"
          }`,
          html
        );
      } catch (e) {
        // If email fails, still keep invite so link can be copied
      }

      // Create Notification if user exists
      if (recipient) {
         await createNotification({
            recipient: recipient._id,
            title: "Collaboration Invite",
            description: `${inviterName} invited you to join '${project.projectTitle || "Untitled Project"}' as ${role}.`,
            type: "invite",
            data: {
                projectId: project._id,
                actionUrl: acceptUrl,
                actionLabel: "Join Project"
            }
         });
      }

      return res.json({
        success: true,
        inviteId: invite._id,
        shareUrl: acceptUrl,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Accept invitation
router.post("/invitations/accept", authMiddleware, async (req, res) => {
  try {
    const { token } = req.body;
    if (!token)
      return res
        .status(400)
        .json({ success: false, message: "Token is required" });
    const tokenHash = hashToken(token);

    const invite = await ProjectInvite.findOne({
      tokenHash,
      status: "pending",
    });
    if (!invite)
      return res
        .status(404)
        .json({
          success: false,
          message: "Invitation not found or already processed",
        });
    if (invite.expiresAt < new Date()) {
      invite.status = "expired";
      await invite.save();
      return res
        .status(410)
        .json({ success: false, message: "Invitation expired" });
    }

    const userId = req.user.id || req.user._id;
    // Need githubId to detect placeholder emails
    const user = await User.findById(userId).select("email projects githubId");
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "User not found" });

    const normalizedUserEmail = (user.email || "").toLowerCase();
    const normalizedInviteEmail = invite.email.toLowerCase();

    if (normalizedUserEmail !== normalizedInviteEmail) {
      const isGithubPlaceholder =
        !!user.githubId && normalizedUserEmail.endsWith("@github.local");
      if (isGithubPlaceholder) {
        // Attempt to update the user's email to the invited email if not taken
        const existingWithInviteEmail = await User.findOne({
          email: normalizedInviteEmail,
        });
        if (
          existingWithInviteEmail &&
          existingWithInviteEmail._id.toString() !== userId.toString()
        ) {
          return res.status(403).json({
            success: false,
            message:
              "This invite's email belongs to a different account. Please login with that email to accept.",
          });
        }
        user.email = normalizedInviteEmail;
        // Mark verified since the invite email was clicked by the logged-in user
        user.isAccountVerified = true;
        await user.save();
      } else {
        return res
          .status(403)
          .json({
            success: false,
            message: "Login with the email that received the invite",
          });
      }
    }

    const projectId = invite.projectId;
    const projectExists = await Project.exists({ _id: projectId });
    if (!projectExists)
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });

    // Concurrency-safe update: always remove any existing collaborator entry, then push latest role
    await Project.updateOne(
      { _id: projectId },
      {
        $pull: {
          collaborators: { userId: new mongoose.Types.ObjectId(userId) },
        },
      }
    );
    await Project.updateOne(
      { _id: projectId },
      {
        $push: {
          collaborators: {
            userId: new mongoose.Types.ObjectId(userId),
            role: invite.role,
          },
        },
      }
    );

    // Add project to user's list if not present
    await User.updateOne(
      { _id: userId },
      { $addToSet: { projects: projectId } }
    );

    invite.status = "accepted";
    await invite.save();

    const proj = await Project.findById(projectId).select("sessionId");
    res.json({
      success: true,
      message: "Invitation accepted",
      data: {
        projectId: projectId,
        sessionId: proj?.sessionId,
        role: invite.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// Get collaborators and owner
// Owner can manage; collaborators can view-only
router.get(
  "/projects/:sessionId/collaborators",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const project = await Project.findOne({ sessionId })
        .populate("collaborators.userId", "name email avatar")
        .populate("userId", "name email avatar");
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });

      const owner = project.userId;

      // Allow if owner or collaborator
      if (!isOwner(req, project) && !isCollaborator(req, project)) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }

      res.json({ success: true, owner, collaborators: project.collaborators });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Update collaborator role (owner only)
router.patch(
  "/projects/:sessionId/collaborators/:userId/role",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId, userId } = req.params;
      const { role } = req.body;
      if (!["viewer", "editor"].includes(role)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid role" });
      }
      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project))
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });

      const collab = project.collaborators.find((c) => {
        const cid = (c.userId?._id || c.userId || "").toString();
        return cid === userId.toString();
      });
      if (!collab)
        return res
          .status(404)
          .json({ success: false, message: "Collaborator not found" });
      collab.role = role;
      await project.save();
      res.json({ success: true, message: "Role updated" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Remove collaborator (owner only)
router.delete(
  "/projects/:sessionId/collaborators/:userId",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId, userId } = req.params;
      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project))
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });

      const before = project.collaborators.length;
      project.collaborators = project.collaborators.filter((c) => {
        const cid = (c.userId?._id || c.userId || "").toString();
        return cid !== userId.toString();
      });
      await project.save();

      // Also remove project from user's list
      await User.findByIdAndUpdate(userId, {
        $pull: { projects: project._id },
      });

      res.json({
        success: true,
        removed: before !== project.collaborators.length,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// List invitations (owner only)
router.get(
  "/projects/:sessionId/invitations",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project))
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      const invites = await ProjectInvite.find({ projectId: project._id }).sort(
        { createdAt: -1 }
      );
      res.json({ success: true, invites });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Resend invitation (owner only)
router.post(
  "/projects/:sessionId/invitations/:inviteId/resend",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId, inviteId } = req.params;
      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project))
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      const invite = await ProjectInvite.findById(inviteId);
      if (!invite || invite.status !== "pending") {
        return res
          .status(404)
          .json({ success: false, message: "Pending invite not found" });
      }
      const token = generateToken();
      invite.tokenHash = hashToken(token);
      const expiresDays = parseInt(process.env.INVITE_EXPIRY_DAYS || "7", 10);
      invite.expiresAt = new Date(
        Date.now() + expiresDays * 24 * 60 * 60 * 1000
      );
      await invite.save();

      const acceptUrl = buildAcceptUrl(token);
      const inviterName =
        req.user.name || req.user.username || "A Devplex user";
      const html = COLLAB_INVITE_TEMPLATE.replace(
        /{{projectTitle}}/g,
        project.projectTitle || "Untitled Project"
      )
        .replace(/{{inviterName}}/g, inviterName)
        .replace(/{{role}}/g, invite.role)
        .replace(/{{acceptUrl}}/g, acceptUrl)
        .replace(/{{expiresIn}}/g, `${expiresDays} days`)
        .replace(/{{inviteeEmail}}/g, invite.email);
      try {
        await sendEmail(
          invite.email,
          `Devplex: Invitation to collaborate on ${
            project.projectTitle || "a project"
          }`,
          html
        );
      } catch (e) {
        // console.error("Failed to resend invite email:", e.message);
      }

      res.json({ success: true, shareUrl: acceptUrl });
    } catch (error) {
      // console.error("Resend invitation error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Revoke invitation (owner only)
router.delete(
  "/projects/:sessionId/invitations/:inviteId",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId, inviteId } = req.params;
      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project))
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      const invite = await ProjectInvite.findById(inviteId);
      if (!invite)
        return res
          .status(404)
          .json({ success: false, message: "Invite not found" });
      invite.status = "revoked";
      await invite.save();
      res.json({ success: true, message: "Invitation revoked" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Update visibility (owner only)
router.patch(
  "/projects/:sessionId/visibility",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { visibility } = req.body;
      if (!["private", "public"].includes(visibility)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid visibility" });
      }
      const project = await Project.findOne({ sessionId });
      if (!project)
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      if (!isOwner(req, project))
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      project.visibility = visibility;
      await project.save();
      res.json({ success: true, visibility });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

// Get current user's role for a project
router.get(
  "/projects/:sessionId/my-role",
  authMiddleware,
  async (req, res) => {
    try {
      const { sessionId } = req.params;
      const project = await Project.findOne({ sessionId })
        .populate("collaborators.userId", "name email avatar")
        .populate("userId", "name email avatar");
      
      if (!project) {
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      }

      const uid = (req.user.id || req.user._id || "").toString();
      const ownerId = (project.userId?._id || project.userId || "").toString();
      
      // Check if user is owner
      if (ownerId === uid) {
        return res.json({
          success: true,
          role: "owner",
          canEdit: true,
          canManage: true,
          userInfo: {
            userId: req.user.id || req.user._id,
            name: req.user.name,
            email: req.user.email,
            avatar: req.user.avatar,
          }
        });
      }

      // Check if user is a collaborator
      const collaborator = (project.collaborators || []).find((c) => {
        const cid = (c.userId?._id || c.userId || "").toString();
        return cid === uid;
      });

      if (collaborator) {
        const role = collaborator.role || "viewer";
        return res.json({
          success: true,
          role,
          canEdit: role === "editor",
          canManage: false,
          userInfo: {
            userId: req.user.id || req.user._id,
            name: req.user.name,
            email: req.user.email,
            avatar: req.user.avatar,
          }
        });
      }

      // If public project, user can view but not edit
      if (project.visibility === "public") {
        return res.json({
          success: true,
          role: "viewer",
          canEdit: false,
          canManage: false,
          isPublicAccess: true,
          userInfo: {
            userId: req.user.id || req.user._id,
            name: req.user.name,
            email: req.user.email,
            avatar: req.user.avatar,
          }
        });
      }

      // No access
      return res
        .status(403)
        .json({ success: false, message: "Access denied" });
    } catch (error) {
      console.error("Error getting user role:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
);

module.exports = router;
