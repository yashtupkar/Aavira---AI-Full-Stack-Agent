import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { Users, RefreshCcw, X, AlertCircle, Loader2, CheckCircle, Mail, Trash, Crown } from "lucide-react";
import CustomAvatar from "../globalComponents/CustomAvatar";
import ConfirmDialog from "../modals/ConfirmDialog";

const CollaboratorsPanel = ({ sessionId }) => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const token = useSelector((state) => state.auth.token) || localStorage.getItem("token");
  const userId = useSelector((state) => state.auth.userId) || localStorage.getItem("userId");

  const [owner, setOwner] = useState(null);
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accessError, setAccessError] = useState("");
  const [search, setSearch] = useState("");

  const [invites, setInvites] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const [inviting, setInviting] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "Confirm",
    cancelText: "Cancel",
    onConfirm: null,
    variant: "danger",
  });

  const openConfirm = (config) => setConfirmDialog({ open: true, ...config });
  const closeConfirm = () => setConfirmDialog((prev) => ({ ...prev, open: false }));

  const canManage = useMemo(() => {
    if (!owner || !userId) return false;
    // Owner-only management; collaborators view-only
    return (owner._id || owner.id) === userId;
  }, [owner, userId]);

  const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`,
  }), [token]);

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    setError("");
    setAccessError("");
    try {
      const res = await axios.get(`${apiURL}/api/projects/${sessionId}/collaborators`, { headers });
      if (res.data?.success) {
        setOwner(res.data.owner || null);
        setCollaborators(Array.isArray(res.data.collaborators) ? res.data.collaborators : []);
      } else {
        setError(res.data?.message || "Failed to load collaborators");
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setAccessError("You don\'t have access to view this project\'s collaborators.");
      } else if (err.response?.status === 401) {
        setAccessError("Authentication required. Please log in again.");
      } else {
        setError(err.response?.data?.message || err.message || "Error fetching collaborators");
      }
    } finally {
      setLoading(false);
    }
  }, [apiURL, sessionId, headers]);

  const fetchInvites = useCallback(async () => {
    if (!canManage) return; // owner-only
    try {
      const res = await axios.get(`${apiURL}/api/projects/${sessionId}/invitations`, { headers });
      if (res.data?.success) {
        setInvites(res.data.invites || []);
      }
    } catch (err) {
      // Non-blocking for panel
      // eslint-disable-next-line no-console
      console.warn("Failed to load invitations", err);
    }
  }, [apiURL, sessionId, headers, canManage]);

  const handleRefresh = async () => {
    await fetchTeam();
    await fetchInvites();
  };

  useEffect(() => {
    fetchTeam();
    // fetch invites after owner loaded (canManage derives from owner)
  }, [fetchTeam]);

  useEffect(() => {
    fetchInvites();
  }, [fetchInvites]);

  const filteredCollaborators = useMemo(() => {
    const s = search.trim().toLowerCase();
    // Deduplicate collaborators by userId and exclude owner if present
    const ownerId = owner?._id || owner?.id;
    const uniqueMap = new Map();
    for (const c of collaborators) {
      const uid = c?.userId?._id || c?.userId?.id || c?.userId;
      if (!uid) continue;
      if (ownerId && uid === ownerId) continue;
      if (!uniqueMap.has(uid)) uniqueMap.set(uid, c);
    }

    const uniqueList = Array.from(uniqueMap.values());
    if (!s) return uniqueList;

    return uniqueList.filter((c) => {
      const name = (c.userId?.name || "").toLowerCase();
      const email = (c.userId?.email || "").toLowerCase();
      return name.includes(s) || email.includes(s);
    });
  }, [search, collaborators, owner]);

  const handleRoleChange = async (targetUserId, nextRole) => {
    try {
      await axios.patch(
        `${apiURL}/api/projects/${sessionId}/collaborators/${targetUserId}/role`,
        { role: nextRole },
        { headers }
      );
      await fetchTeam();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update role");
    }
  };

  const handleRemove = async (targetUserId, targetEmail) => {
    openConfirm({
      title: "Remove collaborator",
      message: `Are you sure you want to remove ${targetEmail || "this user"} from this project? They will no longer have access to this project.`,
      confirmText: "Remove",
      cancelText: "Cancel",
      variant: "danger",
      onConfirm: async () => {
        try {
          await axios.delete(
            `${apiURL}/api/projects/${sessionId}/collaborators/${targetUserId}`,
            { headers }
          );
          await fetchTeam();
        } catch (err) {
          setError(
            err.response?.data?.message || err.message || "Failed to remove collaborator"
          );
        } finally {
          closeConfirm();
        }
      },
    });
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return;
    openConfirm({
      title: "Send invitation",
      message: `Send invite to ${inviteEmail} as ${inviteRole}?`,
      confirmText: "Send",
      cancelText: "Cancel",
      variant: "info",
      onConfirm: async () => {
        setInviting(true);
        try {
          const res = await axios.post(
            `${apiURL}/api/projects/${sessionId}/collaborators/invite`,
            { email: inviteEmail, role: inviteRole },
            { headers }
          );
          if (res.data?.success) {
            setInviteEmail("");
            setInviteRole("viewer");
            await fetchInvites();
          } else {
            setError(res.data?.message || "Failed to send invite");
          }
        } catch (err) {
          setError(
            err.response?.data?.message || err.message || "Failed to send invite"
          );
        } finally {
          setInviting(false);
          closeConfirm();
        }
      },
    });
  };

  const handleResendInvite = async (inviteId, targetEmail) => {
    openConfirm({
      title: "Resend invitation",
      message: `Resend the invitation email to ${targetEmail || "this email"}?`,
      confirmText: "Resend",
      cancelText: "Cancel",
      variant: "primary",
      onConfirm: async () => {
        try {
          await axios.post(
            `${apiURL}/api/projects/${sessionId}/invitations/${inviteId}/resend`,
            {},
            { headers }
          );
          await fetchInvites();
        } catch (err) {
          setError(
            err.response?.data?.message || err.message || "Failed to resend invite"
          );
        } finally {
          closeConfirm();
        }
      },
    });
  };

  const handleRevokeInvite = async (inviteId, targetEmail) => {
    openConfirm({
      title: "Revoke invitation",
      message: `Are you sure you want to revoke this invitation for ${targetEmail || "this email"}?`,
      confirmText: "Revoke",
      cancelText: "Cancel",
      variant: "danger",
      onConfirm: async () => {
        try {
          await axios.delete(
            `${apiURL}/api/projects/${sessionId}/invitations/${inviteId}`,
            { headers }
          );
          await fetchInvites();
        } catch (err) {
          setError(
            err.response?.data?.message || err.message || "Failed to revoke invite"
          );
        } finally {
          closeConfirm();
        }
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0a0a0a] dark:to-[#111111] rounded-xl overflow-hidden shadow-lg">
      <div className="relative px-6 py-3 bg-white/80 dark:bg-zinc-700 backdrop-blur-sm border-b border-gray-200/50 dark:border-white/10">
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-zinc-900">
              <Users size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Collaborators
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Team Access
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {canManage ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-900/50 border border-green-700 text-green-500">
                <CheckCircle size={12} /> Owner
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25">
                <AlertCircle size={12} /> View Only
              </span>
            )}
            {canManage && (
              <button
                onClick={handleRefresh}
                className="px-3 py-1.5 text-[12px] font-medium rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-900 dark:text-white transition-colors inline-flex items-center gap-1.5"
              >
                <RefreshCcw size={14} /> Refresh
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {loading && (
          <div className="flex items-center gap-2 p-3 bg-white dark:bg-zinc-900 border border-gray-200/50 dark:border-white/10 rounded-xl">
            <Loader2 className="w-4 h-4 animate-spin text-zinc-500 dark:text-zinc-400" />
            <span className="text-[12px] text-gray-700 dark:text-zinc-300">
              Loading collaborators...
            </span>
          </div>
        )}

        {accessError && (
          <div className="flex items-center gap-1.5 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 rounded-xl">
            <AlertCircle size={14} className="text-red-600 dark:text-red-400" />
            <p className="text-[12px] text-red-700 dark:text-red-400">
              {accessError}
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="flex items-center gap-1.5 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/40 rounded-xl">
            <AlertCircle
              size={14}
              className="text-amber-600 dark:text-amber-400"
            />
            <p className="text-[12px] text-amber-700 dark:text-amber-400">
              {error}
            </p>
          </div>
        )}

        {canManage && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm">
              <div className="mb-3">
                <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                  <Mail size={16} /> Invite collaborator
                </label>
              </div>
              <form
                onSubmit={handleInvite}
                className="flex flex-col md:flex-row gap-3 md:items-center"
              >
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="flex-1 px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  required
                />
                <select
                  className="px-3 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-5 py-2.5 text-[13px] font-medium rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all inline-flex items-center gap-2"
                >
                  {inviting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Invite</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {loading && !owner && (
          <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-gray-200/50 dark:border-white/10 animate-pulse">
            <div className="h-4 w-28 bg-gray-200 dark:bg-zinc-700 rounded" aria-hidden="true"></div>
            <div className="flex mt-4 items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-zinc-700" aria-hidden="true"></div>
              <div className="space-y-2">
                <div className="h-3 w-32 bg-gray-200 dark:bg-zinc-700 rounded" aria-hidden="true"></div>
                <div className="h-3 w-24 bg-gray-200 dark:bg-zinc-700 rounded" aria-hidden="true"></div>
              </div>
            </div>
          </div>
        )}

        {owner && (
          <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-gray-200/50 dark:border-white/10">
            <h1 className="text-xs font-bold flex items-center gap-2"><Crown size={16}/> Project owner</h1>
            <div className="flex mt-4 items-center justify-between">
              <div className="flex items-center gap-3">
                <CustomAvatar user={owner?.email} size="xs"/>
                <div>
                  <div className="text-[13px] font-semibold text-gray-900 dark:text-white">
                    {owner?.name || owner?.email || "Owner"}
                  </div>
                  {owner?.email && (
                    <div className="text-[12px] text-zinc-500">
                      {owner.email}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="w-full px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />

          <div className="space-y-2">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm">
              <div className="mb-2 flex items-center gap-1 text-[13px] font-semibold text-gray-900 dark:text-white">
                <Users size={16} /> Collaborators
              </div>
              {loading && (
                Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={`skeleton-${idx}`}
                    className="p-3 rounded-xl border mb-2 border-gray-200/50 dark:border-white/10 bg-white dark:bg-zinc-900 animate-pulse"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-zinc-700" aria-hidden="true"></div>
                        <div className="space-y-2">
                          <div className="h-3 w-32 bg-gray-200 dark:bg-zinc-700 rounded" aria-hidden="true"></div>
                          <div className="h-3 w-24 bg-gray-200 dark:bg-zinc-700 rounded" aria-hidden="true"></div>
                        </div>
                        <div className="h-6 w-16 rounded-full bg-gray-200 dark:bg-zinc-700" aria-hidden="true"></div>
                      </div>
                      {canManage && (
                        <div className="flex items-center gap-2">
                          <div className="h-9 w-28 rounded-xl bg-gray-200 dark:bg-zinc-700" aria-hidden="true"></div>
                          <div className="h-9 w-20 rounded-lg bg-gray-200 dark:bg-zinc-700" aria-hidden="true"></div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              {!loading && filteredCollaborators.map((c) => {
                const uid = c.userId?._id || c.userId?.id || c.userId;
                const displayName =
                  c.userId?.name || c.userId?.email || "Unknown";
                const displayEmail = c.userId?.email || "";
                const roleChipClasses =
                  c.role === "editor"
                    ? "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-indigo-900/40 border border-indigo-700 text-indigo-300"
                    : "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-zinc-700";

                return (
                  <div
                    key={uid}
                    className="p-3 rounded-xl border mb-2 border-gray-200/50 dark:border-white/10 bg-white dark:bg-zinc-900"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CustomAvatar user={displayEmail} size="xs" />
                        <div>
                          <div className="text-[13px] font-semibold text-gray-900 dark:text-white">
                            {displayName}
                          </div>
                          {displayEmail && (
                            <div className="text-[12px] text-zinc-500">
                              {displayEmail}
                            </div>
                          )}
                        </div>
                        <span className={roleChipClasses}>
                          {c.role === "editor" ? "Editor" : "Viewer"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {canManage && (
                          <>
                            <select
                              className="px-3 py-2 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                              value={c.role}
                              onChange={(e) =>
                                handleRoleChange(uid, e.target.value)
                              }
                            >
                              <option value="viewer">Viewer</option>
                              <option value="editor">Editor</option>
                            </select>
                            <button
                              onClick={() => handleRemove(uid, c?.userId?.email)}
                              className="px-3 py-2 text-[12px]  font-medium rounded-lg bg-rose-100 dark:bg-red-700 text-white hover:bg-rose-200 dark:hover:bg-red-800 cursor-pointer inline-flex items-center gap-1.5"
                              title="Remove collaborator"
                            >
                              <Trash size={14} /> Remove
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {!loading && filteredCollaborators.length === 0 && (
                <div className="text-[12px] text-zinc-500">
                  No collaborators found.
                </div>
              )}
            </div>
          </div>
        </div>

        {canManage && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm">
              <div className="mb-2 flex items-center gap-1 text-[13px] font-semibold text-gray-900 dark:text-white">
                <Mail size={16} /> Pending invitations
              </div>
              <div className="space-y-2">
                {invites && invites.length > 0 ? (
                  invites.map((inv) => (
                    <div
                      key={inv._id}
                      className="p-3 rounded-xl border border-gray-200/50 dark:border-white/10 bg-white dark:bg-zinc-900"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CustomAvatar user={inv.email} size="xs" />

                          <div>
                            <div className="text-[13px] font-semibold text-gray-900 dark:text-white">
                              {inv.email}
                            </div>
                            <div className="text-[12px] text-zinc-500">
                              Role: {inv.role} • Status: {inv.status}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {inv.status === "pending" && (
                            <button
                              onClick={() => handleResendInvite(inv._id, inv.email)}
                              className="px-3 py-2 text-[12px] font-medium rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-900 dark:text-white transition-colors"
                            >
                              Resend
                            </button>
                          )}
                          <button
                            onClick={() => handleRevokeInvite(inv._id, inv.email)}
                            className="px-3 py-2 text-[12px]  font-medium rounded-lg bg-rose-100 dark:bg-red-700 text-white hover:bg-rose-200 dark:hover:bg-red-800 cursor-pointer inline-flex items-center gap-1.5"
                          >
                            Revoke
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-[12px] text-zinc-500">
                    No invitations yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmDialog.open}
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText={confirmDialog.confirmText}
          cancelText={confirmDialog.cancelText}
          variant={confirmDialog.variant}
          onCancel={closeConfirm}
          onConfirm={() => {
            if (typeof confirmDialog.onConfirm === "function") {
              confirmDialog.onConfirm();
            }
          }}
        />

      </div>
    </div>
  );
};

export default CollaboratorsPanel;