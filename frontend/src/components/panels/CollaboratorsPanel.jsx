import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { Users, RefreshCcw, X, AlertCircle, Loader2, CheckCircle, Mail, Trash, Crown, ChevronDown, Check, Link } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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

  // UI States
  const [activeDropdownId, setActiveDropdownId] = useState(null); // For handling multiple dropdowns in list
  const [isInviteRoleDropdownOpen, setIsInviteRoleDropdownOpen] = useState(false);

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

  // Handle global click to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('[data-dropdown-trigger]')) {
        setActiveDropdownId(null);
        setIsInviteRoleDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950 rounded-xl overflow-hidden shadow-2xl border border-zinc-900">
      
      {/* Header */}
      <div className="flex-none px-6 py-4 bg-zinc-900/50 backdrop-blur-md border-b border-zinc-800/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700/50 shadow-inner">
              <Users size={18} className="text-zinc-100" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-100 tracking-wide">
                Collaborators
              </h2>
              <p className="text-[11px] text-zinc-400 font-medium">
                Manage team access & permissions
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {canManage && (
              <button
                onClick={handleRefresh}
                className="p-2 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all border border-transparent hover:border-zinc-700"
                title="Refresh list"
              >
                <RefreshCcw size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-6 space-y-6">
          
          {/* Messages */}
          <AnimatePresence>
            {accessError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
              >
                <AlertCircle size={16} className="text-red-400 mt-0.5" />
                <p className="text-xs text-red-200 leading-relaxed">{accessError}</p>
              </motion.div>
            )}

            {error && !loading && (
              <motion.div
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} 
                className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl"
              >
                <AlertCircle size={16} className="text-amber-400 mt-0.5" />
                <p className="text-xs text-amber-200 leading-relaxed">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Invite Section */}
          {canManage && (
            <div className="bg-gradient-to-b from-zinc-900 to-zinc-900/50 rounded-xl p-1 border border-zinc-800 shadow-sm">
               <div className="p-4 bg-zinc-950/30 rounded-lg space-y-3">
                 <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  <Mail size={14} className="text-zinc-500" /> 
                  Invite New Member
                 </div>
                 
                 <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all"
                    required
                  />
                  
                  <div className="relative" data-dropdown-trigger>
                    <button
                      type="button"
                      onClick={() => setIsInviteRoleDropdownOpen(!isInviteRoleDropdownOpen)}
                      className="w-full sm:w-28 pl-3 pr-2 py-2 flex items-center justify-between text-sm bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 hover:border-zinc-700 transition-colors"
                    >
                      <span className="capitalize">{inviteRole}</span>
                      <ChevronDown size={14} className="text-zinc-500" />
                    </button>
                    
                    <AnimatePresence>
                      {isInviteRoleDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 4, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="absolute top-full right-0 mt-2 w-32 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden z-20 py-1"
                        >
                          {['viewer', 'editor'].map((role) => (
                            <button
                              key={role}
                              type="button"
                              onClick={() => {
                                setInviteRole(role);
                                setIsInviteRoleDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between capitalize ${
                                inviteRole === role ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                              }`}
                            >
                              {role}
                              {inviteRole === role && <Check size={12} />}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    type="submit"
                    disabled={inviting || !inviteEmail}
                    className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-900 text-sm font-semibold rounded-lg shadow disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 whitespace-nowrap"
                  >
                    {inviting ? <Loader2 size={16} className="animate-spin" /> : "Send Invite"}
                  </button>
                 </form>
               </div>
            </div>
          )}

          {/* Owner Project Card */}
          {owner && (
            <div className="group p-4 bg-zinc-900/30 rounded-xl border border-dashed border-zinc-800 hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                     <CustomAvatar user={owner} size="sm" />
                     <div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full p-0.5 border-2 border-zinc-950">
                       <Crown size={8} className="text-black fill-current" />
                     </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-zinc-200 leading-none mb-1">
                      {owner?.name || owner?.email?.split('@')[0] || "Owner"}
                    </div>
                    <div className="text-[11px] text-zinc-500 font-mono">
                      {owner?.email}
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] uppercase font-bold tracking-wider">
                  Owner
                </span>
              </div>
            </div>
          )}

          {/* Search */}
          <div className="relative">
             <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search collaborators..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-4 pr-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-all"
             />
          </div>

          {/* Lists Container */}
          <div className="space-y-6">
            
            {/* Active Collaborators */}
            <div>
              <h3 className="text-xs font-semibold text-zinc-500 mb-3 uppercase tracking-wider pl-1">
                Active Members ({filteredCollaborators.length})
              </h3>
              
              <div className="space-y-2">
                {loading ? (
                   <div className="flex items-center justify-center p-8 text-zinc-600 gap-2">
                      <Loader2 size={16} className="animate-spin" /> Loading team...
                   </div>
                ) : filteredCollaborators.length > 0 ? (
                  filteredCollaborators.map((c) => {
                    const uid = c.userId?._id || c.userId?.id || c.userId;
                    const displayName = c.userId?.name || c.userId?.email?.split('@')[0] || "Unknown";
                    const displayEmail = c.userId?.email || "";
                    const isDropdownOpen = activeDropdownId === uid;
                    
                    return (
                      <div key={uid} className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700 transition-all group">
                        <div className="flex items-center gap-3 min-w-0">
                          <CustomAvatar user={c.userId} size="sm" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-zinc-200 truncate">
                              {displayName}
                            </div>
                            <div className="text-xs text-zinc-500 truncate font-mono">
                              {displayEmail}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0" data-dropdown-trigger>
                          {canManage ? (
                            <>
                              <div className="relative">
                                <button
                                  onClick={() => setActiveDropdownId(isDropdownOpen ? null : uid)}
                                  className={`h-8 pl-3 pr-2 flex items-center gap-2 rounded-lg text-xs font-medium border transition-all ${isDropdownOpen ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'}`}
                                >
                                  <span className="capitalize">{c.role}</span>
                                  <ChevronDown size={12} />
                                </button>
                                
                                <AnimatePresence>
                                  {isDropdownOpen && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 4, scale: 0.95 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.95 }}
                                      className="absolute top-full right-0 mt-1 w-32 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden z-20 py-1"
                                    >
                                      {['viewer', 'editor'].map((role) => (
                                        <button
                                          key={role}
                                          onClick={() => {
                                            handleRoleChange(uid, role);
                                            setActiveDropdownId(null);
                                          }}
                                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between capitalize ${
                                            c.role === role ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                                          }`}
                                        >
                                          {role}
                                          {c.role === role && <Check size={12} />}
                                        </button>
                                      ))}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>

                              <button
                                onClick={() => handleRemove(uid, displayEmail)}
                                className="h-8 w-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                                title="Remove member"
                              >
                                <Trash size={14} />
                              </button>
                            </>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400 text-[10px] uppercase font-bold tracking-wider border border-zinc-700">
                              {c.role}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6 text-zinc-500 text-xs italic">
                     No active members found matching your search.
                  </div>
                )}
              </div>
            </div>

            {/* Pending Invites */}
            {canManage && (
              <div>
                  <h3 className="text-xs font-semibold text-zinc-500 mb-3 uppercase tracking-wider pl-1">
                    Pending Invites ({invites.length})
                  </h3>
                  <div className="space-y-2">
                    {invites.length > 0 ? (
                      invites.map((inv) => (
                        <div key={inv._id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/30 border border-dashed border-zinc-800 hover:border-zinc-700 transition-all">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0">
                               <Mail size={14} className="text-zinc-500" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-zinc-300 truncate">
                                {inv.email}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-zinc-500">
                                <span className="capitalize">{inv.role}</span> • <span className="opacity-75">Pending</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                             <button
                               onClick={() => handleResendInvite(inv._id, inv.email)}
                               className="h-7 px-2 text-[10px] font-medium rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                             >
                               Resend
                             </button>
                             <button
                               onClick={() => handleRevokeInvite(inv._id, inv.email)}
                               className="h-7 w-7 flex items-center justify-center rounded bg-zinc-800 hover:bg-red-500/20 text-zinc-500 hover:text-red-500 transition-colors"
                               title="Revoke invite"
                             >
                               <X size={12} />
                             </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-zinc-600 text-xs">
                        No pending invitations.
                      </div>
                    )}
                  </div>
              </div>
            )}

          </div>
        </div>
      </div>
      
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
  );
};

export default CollaboratorsPanel;