import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, Link, Loader } from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import CustomAvatar from "../globalComponents/CustomAvatar";

const CollaboratorPopup = ({
  isOpen,
  onClose,
  projectData,
  user,
  onOpenPanel,
  token,
  apiURL,
  sessionId,
  fetchProject,
}) => {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const [inviteStatus, setInviteStatus] = useState(null);
  const [isInviteRoleDropdownOpen, setIsInviteRoleDropdownOpen] =
    useState(false);
  const inviteRoleDropdownRef = useRef(null);
  const popupRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        inviteRoleDropdownRef.current &&
        !inviteRoleDropdownRef.current.contains(e.target)
      ) {
        setIsInviteRoleDropdownOpen(false);
      }
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, isInviteRoleDropdownOpen]);

  const handleInviteCollaborator = async () => {
    if (!inviteEmail) return;
    setInviteStatus({ type: "loading", message: "Sending invite..." });
    try {
      const res = await axios.post(
        `${apiURL}/api/projects/${sessionId}/collaborators/invite`,
        { email: inviteEmail, role: inviteRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const shareUrl = res.data?.shareUrl;
      setInviteStatus({ type: "success", message: "Invitation sent" });
      setInviteEmail("");
      if (fetchProject) fetchProject(); // Refresh project data to show new invitation
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to send invite";
      setInviteStatus({ type: "error", message: msg });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={popupRef}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full right-0 mt-3 w-[360px] bg-[#121212] border border-zinc-800 rounded-xl shadow-2xl p-4 z-[100] flex flex-col gap-4"
        >
          {/* Check if current user is owner */}
          {(() => {
            const owner = projectData?.userId;
            const ownerId = owner?._id || owner?.id;
            const isOwner = ownerId === user?._id;

            return (
              <>
                {/* Header */}
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-white font-bold text-sm tracking-tight">
                    {isOwner ? "Invite & Manage Access" : "Team Members"}
                  </h3>
                  <p className="text-zinc-500 text-[11px]">
                    {isOwner
                      ? "Invite teammates to this project."
                      : "View teammates collaborating here."}
                  </p>
                </div>

                {/* Invite Form - Owner only */}
                {isOwner && (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Email address"
                      className="flex-1 min-w-0 bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-700 transition-colors"
                    />
                    <div
                      className="relative flex-shrink-0"
                      ref={inviteRoleDropdownRef}
                    >
                      <button
                        onClick={() =>
                          setIsInviteRoleDropdownOpen(!isInviteRoleDropdownOpen)
                        }
                        className="w-20 flex items-center justify-between bg-zinc-900/50 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white hover:border-zinc-700 transition-colors"
                      >
                        <span className="capitalize font-medium truncate">
                          {inviteRole}
                        </span>
                        <ChevronDown size={12} className="text-zinc-500 ml-1" />
                      </button>

                      <AnimatePresence>
                        {isInviteRoleDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.95 }}
                            transition={{ duration: 0.1 }}
                            className="absolute top-full right-0 mt-1 w-24 bg-[#18181b] border border-zinc-800 rounded-lg shadow-xl overflow-hidden z-50 p-1 flex flex-col gap-0.5"
                          >
                            {["viewer", "editor"].map((role) => (
                              <button
                                key={role}
                                onClick={() => {
                                  setInviteRole(role);
                                  setIsInviteRoleDropdownOpen(false);
                                }}
                                className={`w-full text-left px-2 py-1.5 text-[11px] rounded-md flex items-center justify-between transition-all ${
                                  inviteRole === role
                                    ? "bg-zinc-800 text-white font-medium"
                                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                                }`}
                              >
                                <span className="capitalize">{role}</span>
                                {inviteRole === role && (
                                  <Check size={10} className="text-white" />
                                )}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <button
                      onClick={handleInviteCollaborator}
                      disabled={inviteStatus?.type === "loading"}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      {inviteStatus?.type === "loading" ? <Loader className="w-3 h-3 animate-spin"/> : "Invite"}
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <div className="flex items-center w-full justify-between text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                    <span>Team Members</span>
                    <button
                      onClick={() => {
                        onClose();
                        if (onOpenPanel) onOpenPanel();
                      }}
                      className="text-blue-500 hover:text-blue-400 transition-colors"
                    >
                      {isOwner ? "Manage" : "View All"}
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                    {/* Project Owner */}
                    {(() => {
                      const ownerData = projectData?.userId;
                      const ownerName = ownerData?.name || ownerData?.email?.split("@")[0] || "Owner";
                      const ownerEmail = ownerData?.email || "";
                      const ownerDataId = ownerData?._id || ownerData?.id;
                      const isCurrentUserOwner = ownerDataId === user?._id;

                      return (
                        <div className="flex items-center justify-between p-1.5 rounded-lg hover:bg-zinc-900/50 transition-colors group">
                          <div className="flex items-center gap-2.5">
                            <CustomAvatar user={ownerData} size="xs" />
                            <div className="flex flex-col">
                              <span className="text-white text-[12px] font-semibold flex items-center gap-1">
                                {ownerName}
                                {isCurrentUserOwner && (
                                  <span className="text-zinc-600 text-[10px] font-normal">(you)</span>
                                )}
                              </span>
                              <span className="text-zinc-500 text-[10px] truncate max-w-[140px]">
                                {ownerEmail}
                              </span>
                            </div>
                          </div>
                          <span className="text-zinc-500 text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 font-medium">
                            Owner
                          </span>
                        </div>
                      );
                    })()}

                    {/* Invitations */}
                    {isOwner &&
                      projectData?.invitations?.map((invitation) => (
                        <div
                          key={invitation._id || invitation.email}
                          className="flex items-center justify-between p-1.5 rounded-lg opacity-70"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center">
                              <span className="text-[10px] font-bold text-zinc-500">
                                {invitation.email[0].toUpperCase()}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-zinc-300 text-[12px] font-medium truncate max-w-[140px]">
                                {invitation.email}
                              </span>
                              <span className="text-zinc-600 text-[10px]">
                                Pending • {invitation.role}
                              </span>
                            </div>
                          </div>
                          <span className="text-zinc-600 text-[10px] bg-zinc-900/50 px-1.5 py-0.5 rounded border border-zinc-800/50">
                            Invited
                          </span>
                        </div>
                      ))}

                    {/* Collaborators */}
                    {projectData?.collaborators
                      ?.filter((c, index, self) => {
                        const cId = c.userId?._id || c.userId?.id;
                        const ownerId = projectData?.userId?._id || projectData?.userId?.id;
                        return cId && cId !== ownerId && index === self.findIndex((t) => (t.userId?._id || t.userId?.id) === cId);
                      })
                      ?.map((collab) => {
                        const cUser = collab.userId || {};
                        const cUserId = cUser._id || cUser.id;
                        const cName = cUser.name || cUser.email?.split("@")[0] || "Unknown";
                        const cEmail = cUser.email || "";
                        const isCurrentUser = cUserId === user?._id;

                        return (
                          <div
                            key={collab._id}
                            className="flex items-center justify-between p-1.5 rounded-lg hover:bg-zinc-900/50 transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <CustomAvatar user={cUser} size="xs" />
                              <div className="flex flex-col">
                                <span className="text-white text-[12px] font-semibold flex items-center gap-1">
                                  {cName}
                                  {isCurrentUser && (
                                    <span className="text-zinc-600 text-[10px] font-normal">(you)</span>
                                  )}
                                </span>
                                {cEmail && (
                                  <span className="text-zinc-500 text-[10px] truncate max-w-[140px]">
                                    {cEmail}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="text-zinc-400 text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 capitalize">
                              {collab.role}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Create invite link - Owner only */}
                {isOwner && (
                  <div className="pt-3 border-t border-zinc-800/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-zinc-900 rounded-lg border border-zinc-800">
                        <Link size={12} className="text-zinc-400" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-white text-[11px] font-bold">Invite link</span>
                        <span className="text-zinc-600 text-[10px]">Anyone with link can join</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        handleInviteCollaborator();
                        toast.success("Link copied to clipboard");
                      }}
                      className="text-zinc-300 hover:text-white text-[10px] font-bold border border-zinc-800 hover:border-zinc-700 bg-zinc-900 px-2.5 py-1 rounded-md transition-all active:scale-95"
                    >
                      Copy
                    </button>
                  </div>
                )}
              </>
            );
          })()}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CollaboratorPopup;
