const Project = require("../models/ProjectSchema");
const ProjectVersion = require("../models/ProjectVersionSchema");

const MAX_AUTO_SNAPSHOTS = 50;

/**
 * Normalize file entries to { filename, code }.
 */
function normalizeFiles(files = []) {
  if (!Array.isArray(files)) return [];
  return files
    .filter((f) => f && typeof f.filename === "string")
    .map((f) => ({
      filename: f.filename,
      code: typeof f.code === "string" ? f.code : "",
    }));
}

/**
 * Compare two normalized file arrays for exact equality.
 */
function filesAreEqual(filesA = [], filesB = []) {
  const a = normalizeFiles(filesA);
  const b = normalizeFiles(filesB);
  if (a.length !== b.length) return false;

  const mapA = new Map(a.map((f) => [f.filename, f.code]));
  for (const file of b) {
    if (!mapA.has(file.filename) || mapA.get(file.filename) !== file.code) {
      return false;
    }
  }
  return true;
}

/**
 * Compute file-level diff summary between previous and next file arrays.
 */
function computeFileDiff(prevFiles = [], nextFiles = []) {
  const prev = normalizeFiles(prevFiles);
  const next = normalizeFiles(nextFiles);

  const prevMap = new Map(prev.map((f) => [f.filename, f.code]));
  const nextMap = new Map(next.map((f) => [f.filename, f.code]));

  const changedFiles = [];
  let added = 0;
  let modified = 0;
  let deleted = 0;

  for (const [filename, code] of nextMap.entries()) {
    if (!prevMap.has(filename)) {
      added += 1;
      changedFiles.push({ filename, status: "added" });
    } else if (prevMap.get(filename) !== code) {
      modified += 1;
      changedFiles.push({ filename, status: "modified" });
    }
  }

  for (const filename of prevMap.keys()) {
    if (!nextMap.has(filename)) {
      deleted += 1;
      changedFiles.push({ filename, status: "deleted" });
    }
  }

  return {
    stats: {
      totalFiles: next.length,
      added,
      modified,
      deleted,
    },
    changedFiles,
  };
}

/**
 * Prune oldest automatic snapshots beyond MAX_AUTO_SNAPSHOTS,
 * always preserving v1, manual checkpoints, and rollback records.
 */
async function pruneAutoSnapshots(sessionId) {
  const autoVersions = await ProjectVersion.find({
    sessionId,
    source: { $in: ["ai_generate", "ai_edit", "manual_save"] },
    versionNumber: { $gt: 1 },
  })
    .sort({ versionNumber: -1 })
    .skip(MAX_AUTO_SNAPSHOTS)
    .select("_id")
    .lean();

  if (autoVersions.length > 0) {
    const idsToDelete = autoVersions.map((v) => v._id);
    await ProjectVersion.deleteMany({ _id: { $in: idsToDelete } });
  }
}

/**
 * Create a new version snapshot for a project.
 */
async function createVersionSnapshot({
  project,
  userId,
  source = "manual_save",
  label = "Project snapshot",
  force = false,
  restoredFromVersion = null,
}) {
  if (!project || !project.sessionId) {
    throw new Error("Valid project document with sessionId is required");
  }

  const normalizedFiles = normalizeFiles(project.files);
  const latestVersion = await ProjectVersion.findOne({
    sessionId: project.sessionId,
  })
    .sort({ versionNumber: -1 })
    .lean();

  const activeVersionNumber = project.currentVersion || latestVersion?.versionNumber;
  const activeVersion =
    activeVersionNumber && latestVersion?.versionNumber !== activeVersionNumber
      ? await ProjectVersion.findOne({
          sessionId: project.sessionId,
          versionNumber: activeVersionNumber,
        }).lean()
      : latestVersion;

  if (!force && activeVersion && filesAreEqual(activeVersion.files, normalizedFiles)) {
    return { created: false, version: activeVersion };
  }

  const nextVersionNumber = (latestVersion?.versionNumber || 0) + 1;
  const { stats } = computeFileDiff(activeVersion?.files || [], normalizedFiles);

  const cleanLabel = String(label || "Project snapshot").trim().slice(0, 140);

  const versionDoc = await ProjectVersion.create({
    projectId: project._id,
    sessionId: project.sessionId,
    versionNumber: nextVersionNumber,
    label: cleanLabel || `Version ${nextVersionNumber}`,
    source,
    createdBy: userId || project.userId,
    files: normalizedFiles,
    templateType: project.templateType || "frontend",
    projectTitle: project.projectTitle || "",
    fileStats: stats,
    restoredFromVersion,
  });

  await Project.updateOne(
    { _id: project._id },
    { $set: { currentVersion: nextVersionNumber } }
  );

  // Best-effort pruning of old auto-snapshots
  pruneAutoSnapshots(project.sessionId).catch((err) => {
    console.error("[VersionControl] Prune error:", err.message);
  });

  return { created: true, version: versionDoc };
}

/**
 * Ensure legacy projects without any ProjectVersion entry get an initial v1 snapshot.
 */
async function ensureInitialVersion(project) {
  if (!project || !project.sessionId) return null;

  const existingCount = await ProjectVersion.countDocuments({
    sessionId: project.sessionId,
  });

  if (existingCount === 0 && Array.isArray(project.files) && project.files.length > 0) {
    const { version } = await createVersionSnapshot({
      project,
      userId: project.userId,
      source: "ai_generate",
      label: "Initial project version",
      force: true,
    });
    return version;
  }
  return null;
}

/**
 * List version metadata (without heavy file code payloads) for a session.
 */
async function listVersions(sessionId, { limit = 50, page = 1 } = {}) {
  const project = await Project.findOne({ sessionId }).lean();
  if (!project) {
    return null;
  }

  await ensureInitialVersion(project);

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [versions, total, refreshedProject] = await Promise.all([
    ProjectVersion.find({ sessionId })
      .sort({ versionNumber: -1 })
      .skip(skip)
      .limit(safeLimit)
      .select("-files")
      .populate("createdBy", "name email avatar")
      .lean(),
    ProjectVersion.countDocuments({ sessionId }),
    Project.findOne({ sessionId }).select("currentVersion projectTitle").lean(),
  ]);

  return {
    sessionId,
    projectTitle: refreshedProject?.projectTitle || project.projectTitle || "",
    currentVersion: refreshedProject?.currentVersion || 1,
    total,
    page: safePage,
    limit: safeLimit,
    versions,
  };
}

/**
 * Get full details and diff vs current live project for a specific version.
 */
async function getVersionDetail(sessionId, versionNumber) {
  const [project, version] = await Promise.all([
    Project.findOne({ sessionId }).lean(),
    ProjectVersion.findOne({
      sessionId,
      versionNumber: Number(versionNumber),
    })
      .populate("createdBy", "name email avatar")
      .lean(),
  ]);

  if (!project || !version) {
    return null;
  }

  const diffVsCurrent = computeFileDiff(project.files, version.files);

  return {
    version,
    currentVersion: project.currentVersion || 1,
    diffVsCurrent,
  };
}

/**
 * Switch the active project version pointer to target versionNumber
 * without creating a new version entry.
 * If the live project has un-snapshotted changes compared to the current active
 * version, those changes are backed up first so nothing is lost.
 */
async function rollbackToVersion({ sessionId, versionNumber, userId }) {
  const project = await Project.findOne({ sessionId });
  if (!project) {
    const err = new Error("Project not found");
    err.statusCode = 404;
    throw err;
  }

  const targetNum = Number(versionNumber);
  const targetVersion = await ProjectVersion.findOne({
    sessionId,
    versionNumber: targetNum,
  }).lean();

  if (!targetVersion) {
    const err = new Error(`Version v${targetNum} not found`);
    err.statusCode = 404;
    throw err;
  }

  // Backup live files only if they differ from the currently active version
  const activeVersionNum = project.currentVersion || 1;
  const activeVersion = await ProjectVersion.findOne({
    sessionId,
    versionNumber: activeVersionNum,
  }).lean();

  if (activeVersion && !filesAreEqual(activeVersion.files, project.files)) {
    await createVersionSnapshot({
      project,
      userId,
      source: "manual_save",
      label: `Unsaved changes from v${activeVersionNum}`,
      force: true,
    });
  }

  const restoredFiles = normalizeFiles(targetVersion.files);

  project.files = restoredFiles;
  project.currentVersion = targetNum;
  if (targetVersion.templateType) {
    project.templateType = targetVersion.templateType;
  }

  await project.save();

  return {
    project,
    switchedToVersion: targetNum,
    currentVersion: targetNum,
  };
}

module.exports = {
  normalizeFiles,
  filesAreEqual,
  computeFileDiff,
  createVersionSnapshot,
  ensureInitialVersion,
  listVersions,
  getVersionDetail,
  rollbackToVersion,
};
