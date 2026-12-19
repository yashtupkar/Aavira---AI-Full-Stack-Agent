import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";

const SOURCE_LABELS = {
  ai_generate: "Generated",
  ai_edit: "AI Edit",
  manual_save: "Saved",
  checkpoint: "Checkpoint",
  rollback: "Switched",
};

function formatRelativeTime(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const VersionHistoryPanel = ({
  isOpen,
  onClose,
  sessionId,
  apiURL,
  token,
  onRollbackSuccess,
}) => {
  const [versions, setVersions] = useState([]);
  const [currentVersion, setCurrentVersion] = useState(1);
  const [userRole, setUserRole] = useState("owner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const [checkpointLabel, setCheckpointLabel] = useState("");
  const [savingCheckpoint, setSavingCheckpoint] = useState(false);

  const [confirmSwitchVersion, setConfirmSwitchVersion] = useState(null);
  const [switchingVersion, setSwitchingVersion] = useState(null);

  const [inspectedVersion, setInspectedVersion] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectDetail, setInspectDetail] = useState(null);
  const [previewFilename, setPreviewFilename] = useState(null);

  const canWrite = userRole === "owner" || userRole === "editor";

  const fetchVersions = useCallback(async () => {
    if (!sessionId || !token) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(
        `${apiURL}/api/projects/${sessionId}/versions`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data?.success) {
        setVersions(res.data.versions || []);
        setCurrentVersion(res.data.currentVersion || 1);
        setUserRole(res.data.role || "owner");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load version history."
      );
    } finally {
      setLoading(false);
    }
  }, [apiURL, sessionId, token]);

  useEffect(() => {
    if (isOpen) {
      fetchVersions();
      setConfirmSwitchVersion(null);
      setStatusMessage("");
    }
  }, [isOpen, fetchVersions]);

  const handleCreateCheckpoint = async (e) => {
    e.preventDefault();
    if (!canWrite || savingCheckpoint) return;
    setSavingCheckpoint(true);
    setError("");
    setStatusMessage("");
    try {
      const res = await axios.post(
        `${apiURL}/api/projects/${sessionId}/versions`,
        { label: checkpointLabel.trim() || "Manual checkpoint" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setCheckpointLabel("");
        setStatusMessage(res.data.message || "Checkpoint saved.");
        await fetchVersions();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save checkpoint.");
    } finally {
      setSavingCheckpoint(false);
    }
  };

  const handleInspectVersion = async (versionNumber) => {
    if (inspectedVersion === versionNumber) {
      setInspectedVersion(null);
      setInspectDetail(null);
      setPreviewFilename(null);
      return;
    }

    setInspectedVersion(versionNumber);
    setInspectLoading(true);
    setInspectDetail(null);
    setPreviewFilename(null);
    try {
      const res = await axios.get(
        `${apiURL}/api/projects/${sessionId}/versions/${versionNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setInspectDetail(res.data);
        const firstFile = res.data.version?.files?.[0]?.filename || null;
        setPreviewFilename(firstFile);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load version details."
      );
    } finally {
      setInspectLoading(false);
    }
  };

  const handleSwitchVersion = async (versionNumber) => {
    if (!canWrite || switchingVersion) return;
    setSwitchingVersion(versionNumber);
    setError("");
    setStatusMessage("");
    try {
      const res = await axios.post(
        `${apiURL}/api/projects/${sessionId}/versions/${versionNumber}/rollback`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setConfirmSwitchVersion(null);
        setStatusMessage(res.data.message || `Switched to v${versionNumber}.`);
        await fetchVersions();
        if (onRollbackSuccess) {
          await onRollbackSuccess(res.data);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to switch version.");
    } finally {
      setSwitchingVersion(null);
    }
  };

  const previewFileContent =
    inspectDetail?.version?.files?.find((f) => f.filename === previewFilename)
      ?.code || "";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/35"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-[#161615] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="h-12 px-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Versions
                </h2>
                <span className="px-1.5 py-0.5 rounded text-[11px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                  v{currentVersion}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close version history"
                className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Save Checkpoint */}
            {canWrite && (
              <form
                onSubmit={handleCreateCheckpoint}
                className="p-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={checkpointLabel}
                    onChange={(e) => setCheckpointLabel(e.target.value)}
                    placeholder="Checkpoint name (optional)"
                    maxLength={120}
                    className="flex-1 h-8 px-2.5 rounded-md text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                  />
                  <button
                    type="submit"
                    disabled={savingCheckpoint}
                    className="h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 disabled:opacity-50 text-white dark:text-zinc-900 text-xs font-medium transition-colors cursor-pointer shrink-0"
                  >
                    {savingCheckpoint ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            )}

            {/* Feedback */}
            {error && (
              <div className="mx-3 mt-2.5 px-3 py-2 rounded-md bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 shrink-0">
                {error}
              </div>
            )}
            {statusMessage && (
              <div className="mx-3 mt-2.5 px-3 py-2 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 shrink-0">
                {statusMessage}
              </div>
            )}

            {/* Version List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {loading && versions.length === 0 ? (
                <div className="py-12 flex items-center justify-center text-zinc-500 gap-2 text-xs">
                  <Loader2 size={15} className="animate-spin" />
                  <span>Loading versions...</span>
                </div>
              ) : versions.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  No versions yet.
                </div>
              ) : (
                versions.map((ver) => {
                  const isCurrent = ver.versionNumber === currentVersion;
                  const sourceText =
                    SOURCE_LABELS[ver.source] || SOURCE_LABELS.manual_save;
                  const isInspecting = inspectedVersion === ver.versionNumber;
                  const isConfirming =
                    confirmSwitchVersion === ver.versionNumber;
                  const isSwitching = switchingVersion === ver.versionNumber;

                  return (
                    <div
                      key={ver._id || ver.versionNumber}
                      className={`rounded-lg border p-3 transition-colors ${
                        isCurrent
                          ? "border-zinc-900/30 dark:border-zinc-100/30 bg-zinc-50 dark:bg-zinc-900/80"
                          : "border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/30 hover:border-zinc-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      {/* Row 1: Version, source, active state, timestamp */}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                            v{ver.versionNumber}
                          </span>
                          <span className="text-zinc-400">·</span>
                          <span className="text-zinc-500 dark:text-zinc-400">
                            {sourceText}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                              Active
                            </span>
                          )}
                        </div>

                        <span className="text-zinc-400 shrink-0">
                          {formatRelativeTime(ver.createdAt)}
                        </span>
                      </div>

                      {/* Row 2: Label */}
                      <p className="mt-1.5 text-xs text-zinc-800 dark:text-zinc-200 break-words leading-relaxed">
                        {ver.label || `Version ${ver.versionNumber}`}
                      </p>

                      {/* Row 3: File stats & actions */}
                      <div className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/70 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          <span>{ver.fileStats?.totalFiles || 0} files</span>
                          {ver.fileStats?.added > 0 && (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              +{ver.fileStats.added}
                            </span>
                          )}
                          {ver.fileStats?.modified > 0 && (
                            <span className="text-amber-600 dark:text-amber-400">
                              ~{ver.fileStats.modified}
                            </span>
                          )}
                          {ver.fileStats?.deleted > 0 && (
                            <span className="text-red-600 dark:text-red-400">
                              -{ver.fileStats.deleted}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleInspectVersion(ver.versionNumber)
                            }
                            className="h-6 px-2 rounded text-[11px] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            {isInspecting ? "Hide" : "Files"}
                          </button>

                          {canWrite && !isCurrent && (
                            <>
                              {isConfirming ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={isSwitching}
                                    onClick={() =>
                                      handleSwitchVersion(ver.versionNumber)
                                    }
                                    className="h-6 px-2.5 rounded text-[11px] font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 cursor-pointer disabled:opacity-50"
                                  >
                                    {isSwitching ? "Switching..." : "Confirm"}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSwitching}
                                    onClick={() =>
                                      setConfirmSwitchVersion(null)
                                    }
                                    className="h-6 px-2 rounded text-[11px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmSwitchVersion(ver.versionNumber)
                                  }
                                  className="h-6 px-2.5 rounded text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-900 hover:text-white dark:hover:bg-zinc-100 dark:hover:text-zinc-900 text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
                                >
                                  Switch
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* Expanded File Inspector */}
                      {isInspecting && (
                        <div className="mt-2.5 pt-2.5 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                          {inspectLoading ? (
                            <div className="py-3 flex items-center justify-center gap-2 text-xs text-zinc-500">
                              <Loader2 size={13} className="animate-spin" />
                              Loading files...
                            </div>
                          ) : inspectDetail ? (
                            <>
                              {inspectDetail.diffVsCurrent?.changedFiles
                                ?.length > 0 && (
                                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                  {
                                    inspectDetail.diffVsCurrent.changedFiles
                                      .length
                                  }{" "}
                                  file(s) differ from active version
                                </div>
                              )}

                              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                                {(inspectDetail.version?.files || []).map(
                                  (file) => (
                                    <button
                                      key={file.filename}
                                      type="button"
                                      onClick={() =>
                                        setPreviewFilename(file.filename)
                                      }
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors cursor-pointer ${
                                        previewFilename === file.filename
                                          ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100"
                                          : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400"
                                      }`}
                                    >
                                      {file.filename}
                                    </button>
                                  )
                                )}
                              </div>

                              {previewFilename && (
                                <pre className="p-2.5 rounded-md bg-zinc-950 text-zinc-200 text-[10px] font-mono max-h-44 overflow-auto border border-zinc-800 whitespace-pre-wrap break-all">
                                  {previewFileContent}
                                </pre>
                              )}
                            </>
                          ) : null}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default VersionHistoryPanel;
