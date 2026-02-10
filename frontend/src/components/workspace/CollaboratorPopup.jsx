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
          className="absolute top-full right-0 mt-3 w--[400px] bg-zinc-900 border border-zinc-800/50 rounded-xl shadow-2xl p-5 z-[100] flex flex-col gap-5"
        >
          {/* Check if current user is owner */}
          {(() => {
            const owner = projectData?.userId;
            const ownerId = owner?._id || owner?.id;
            const isOwner = ownerId === user?._id;

            return (
              <>
                {/* Header - different for owner vs collaborator */}
                <div className="flex flex-col gap-1">
                  <h3 className="text-white font-bold text-sm ">
                    {isOwner ? "Invite & Manage Access" : "Team Members"}
                  </h3>
                  <p className="text-zinc-500 text-xs">
                    {isOwner
                      ? "Invite teammates to collaborate on this project."
                      : "View teammates collaborating on this project."}
                  </p>
                </div>

                {/* Invite Form - Owner only */}
                {isOwner && (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Invite by email"
                      className="flex-1 min-w-0 bg-zinc-950/50 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
                    />
                    <div
                      className="relative flex-shrink-0"
                      ref={inviteRoleDropdownRef}
                    >
                      <button
                        onClick={() =>
                          setIsInviteRoleDropdownOpen(!isInviteRoleDropdownOpen)
                        }
                        className="w-24 flex items-center justify-between bg-zinc-950/50 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500 transition-colors"
                      >
                        <span className="capitalize font-medium">
                          {inviteRole}
                        </span>
                        <ChevronDown size={14} className="text-zinc-500" />
                      </button>

                      <AnimatePresence>
                        {isInviteRoleDropdownOpen && (
                          <motion.div
                            initial={{
                              opacity: 0,
                              y: 5,
                              scale: 0.95,
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              scale: 1,
                            }}
                            exit={{
                              opacity: 0,
                              y: 5,
                              scale: 0.95,
                            }}
                            transition={{ duration: 0.1 }}
                            className="absolute top-full right-0 mt-2 w-full bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden z-50 p-1 flex flex-col gap-0.5"
                          >
                            {["viewer", "editor"].map((role) => (
                              <button
                                key={role}
                                onClick={() => {
                                  setInviteRole(role);
                                  setIsInviteRoleDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center justify-between transition-all ${
                                  inviteRole === role
                                    ? "bg-zinc-800 text-white font-medium"
                                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                                }`}
                              >
                                <span className="capitalize">{role}</span>
                                {inviteRole === role && (
                                  <Check size={14} className="text-white" />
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
                      className="bg-zinc-200 hover:bg-white text-black font-semibold px-2 py-2 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      {inviteStatus?.type === "loading" ? <Loader className=""/> : "Invite"}
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <div className="flex items-center w-full justify-between text-zinc-400 text-xs font-semibold">
                    <span>Team Members</span>
                    <button
                      onClick={() => {
                        onClose();
                        if (onOpenPanel) {
                          onOpenPanel();
                        }
                      }}
                      className="text-blue-400 hover:text-blue-300 transition-colors hover:underline"
                    >
                      {isOwner ? "Manage Collaborators" : "View All"}
                    </button>
                  </div>

                  <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                    {/* Project Owner */}
                    {(() => {
                      const ownerData = projectData?.userId;
                      const ownerName =
                        ownerData?.name ||
                        ownerData?.email?.split("@")[0] ||
                        "Owner";
                      const ownerEmail = ownerData?.email || "";
                      const ownerDataId = ownerData?._id || ownerData?.id;
                      const isCurrentUserOwner = ownerDataId === user?._id;

                      return (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <CustomAvatar user={ownerData} size="xs" />
                            <div className="flex flex-col">
                              <span className="text-white text-sm font-medium flex items-center gap-1.5">
                                {ownerName}
                                {isCurrentUserOwner && (
                                  <span className="text-zinc-500 text-xs">
                                    (you)
                                  </span>
                                )}
                              </span>
                              <span className="text-zinc-500 text-xs">
                                {ownerEmail}
                              </span>
                            </div>
                          </div>
                          <span className="text-zinc-500 text-xs bg-zinc-800 px-2 py-1 rounded">
                            Owner
                          </span>
                        </div>
                      );
                    })()}

                    {/* Invitations - Owner only can see pending invites */}
                    {isOwner &&
                      projectData?.invitations?.map((invitation) => (
                        <div
                          key={invitation._id || invitation.email}
                          className="flex items-center justify-between opacity-70"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                              <span className="text-xs font-bold text-zinc-400">
                                {invitation.email[0].toUpperCase()}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-zinc-300 text-sm font-medium">
                                {invitation.email}
                              </span>
                              <span className="text-zinc-500 text-xs">
                                Pending Invite • {invitation.role}
                              </span>
                            </div>
                          </div>
                          <span className="text-zinc-500 text-xs bg-zinc-800/50 px-2 py-1 rounded border border-zinc-700/50">
                            Invited
                          </span>
                        </div>
                      ))}

                    {/* Collaborators */}
                    {projectData?.collaborators
                      ?.filter((c, index, self) => {
                        const cId = c.userId?._id || c.userId?.id;
                        const ownerId =
                          projectData?.userId?._id || projectData?.userId?.id;
                        return (
                          cId &&
                          cId !== ownerId &&
                          index ===
                            self.findIndex(
                              (t) => (t.userId?._id || t.userId?.id) === cId
                            )
                        );
                      })
                      ?.map((collab) => {
                        const cUser = collab.userId || {};
                        const cUserId = cUser._id || cUser.id;
                        const cName =
                          cUser.name || cUser.email?.split("@")[0] || "Unknown";
                        const cEmail = cUser.email || "";
                        const isCurrentUser = cUserId === user?._id;

                        return (
                          <div
                            key={collab._id}
                            className="flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <CustomAvatar user={cUser} size="xs" />

                              <div className="flex flex-col">
                                <span className="text-white text-sm font-medium flex items-center gap-1.5">
                                  {cName}
                                  {isCurrentUser && (
                                    <span className="text-zinc-500 text-xs">
                                      (you)
                                    </span>
                                  )}
                                </span>
                                {cEmail && (
                                  <span className="text-zinc-500 text-xs">
                                    {cEmail}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="text-zinc-400 text-xs bg-zinc-800 px-2 py-1 rounded capitalize">
                              {collab.role}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Create invite link - Owner only */}
                {isOwner && (
                  <div className="pt-4 border-t border-zinc-800/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-zinc-800 rounded-full">
                        <Link size={14} className="text-zinc-400" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-white text-sm font-medium">
                          Create invite link
                        </span>
                        <span className="text-zinc-500 text-xs">
                          Anyone with this link can join
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        // Logic to create/copy link
                        handleInviteCollaborator(); // Reuse for now or implement link generation specific
                        toast.success("Link copied to clipboard");
                      }}
                      className="text-zinc-400 hover:text-white text-xs font-medium border border-zinc-700/50 hover:border-zinc-600 bg-zinc-800 px-3 py-1.5 rounded-lg transition-all"
                    >
                      Copy Link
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
