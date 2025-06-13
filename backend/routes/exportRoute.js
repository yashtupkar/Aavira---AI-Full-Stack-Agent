const express = require("express");
const router = express.Router();
const Project = require("../models/ProjectSchema");
const JSZip = require("jszip");

require("dotenv").config();


// router.post("/export/:sessionId", async (req, res) => {
//   try {
// const project = await Project.findOne({ sessionId: req.params.sessionId });
//     if (!project) return res.status(404).json({ error: "Project not found" });

//     const zip = new JSZip();
//     const projectFolder = zip.folder(project.projectTitle || "project");

//     project.files.forEach((file) => {
//       const pathParts = file.filename.split("/");
//       const fileName = pathParts.pop();
//       const filePath = pathParts.join("/");

//       const targetFolder = filePath
//         ? projectFolder.folder(filePath)
//         : projectFolder;

//       targetFolder.file(fileName, file.code);
//     });

//     const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=${project.projectTitle || "project"}.zip`
//     );
//       res.setHeader("Content-Type", "application/zip");
//       res.setHeader("X-Project-Title", project.projectTitle || "project");
//     res.send(zipBuffer);
//   } catch (err) {
//     console.error("Export error:", err?.response?.data || err.message);
//     res.status(500).json({
//       error: "Export failed",
//       details: err?.response?.data || err.message,
//     });
//   }
// });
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

module.exports = router;
