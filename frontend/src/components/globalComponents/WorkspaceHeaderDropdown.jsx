import React, { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  FolderOpen,
  History,
  Pencil,
  Copy,
  Download,
  Eye,
  ChevronRight,
  Check,
  FileCode,
  Globe,
  Lock,
  LayoutTemplate
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format, isToday, isYesterday, isAfter, subDays } from "date-fns";

const WorkspaceHeaderDropdown = ({
  projects,
  currentProject,
  isOpen,
  onClose,
  onRename,
  onDuplicate,
  onExport,
  onVisibilityChange,
  anchorRef,
  // Pass these from parent if they exist or handle internally
}) => {
  const [activeSubmenu, setActiveSubmenu] = useState(null); // No submenu by default as requested
  const [searchQuery, setSearchQuery] = useState("");
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (isOpen && anchorRef?.current) {
        const rect = anchorRef.current.getBoundingClientRect();
        // Shift right to add significantly more space from the left as requested (+48px)
        setPosition({
            top: rect.bottom + 8 + window.scrollY,
            left: rect.left + 48 + window.scrollX
        });
    }
    
    if (!isOpen) {
      setActiveSubmenu(null); // Reset to null
      setSearchQuery("");
    }
  }, [isOpen, anchorRef]);

  // Handle window resize/scroll to update position
  useEffect(() => {
    const handleUpdate = () => {
        if (isOpen && anchorRef?.current) {
            const rect = anchorRef.current.getBoundingClientRect();
            setPosition({
                top: rect.bottom + 8 + window.scrollY,
                left: rect.left + 48 + window.scrollX
            });
        }
    };
    window.addEventListener("resize", handleUpdate);
    window.addEventListener("scroll", handleUpdate, true);
    return () => {
        window.removeEventListener("resize", handleUpdate);
        window.removeEventListener("scroll", handleUpdate, true);
    };
  }, [isOpen, anchorRef]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside dropdown AND outside the anchor element
      if (
          dropdownRef.current && 
          !dropdownRef.current.contains(event.target) &&
          anchorRef?.current &&
          !anchorRef.current.contains(event.target)
        ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, anchorRef]);


  const groupProjects = useMemo(() => {
    const grouped = {};
    const filtered = projects.filter((p) =>
      (p.projectTitle || "Untitled").toLowerCase().includes(searchQuery.toLowerCase())
    );

    filtered.forEach((project) => {
      const date = new Date(project.createdAt || new Date());
      let key = "";

      if (isToday(date)) {
        key = "Today";
      } else if (isYesterday(date)) {
        key = "Yesterday";
      } else if (isAfter(date, subDays(new Date(), 7))) {
        key = format(date, "EEEE"); // Monday, Tuesday...
      } else {
        key = format(date, "MMMM"); // January, February...
      }

      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(project);
    });

    return grouped;
  }, [projects, searchQuery]);

  if (!isOpen) return null;

  return createPortal(
    <div
      ref={dropdownRef}
      style={{ top: position.top, left: position.left }}
      className="absolute w-fit bg-[#1d1e1d] border border-zinc-700 rounded-lg shadow-2xl z-[9999] flex flex-row overflow-visible "
    >
      {/* Main Menu */}
      <div className="w-64 py-2 flex flex-col text-sm text-gray-300 relative">
        <div className="relative">
          <MenuItem
            icon={<FolderOpen size={16} />}
            label="Open recent project"
            hasSubmenu
            isActive={activeSubmenu === "recent"}
            onMouseEnter={() => setActiveSubmenu("recent")}
            onClick={() => setActiveSubmenu("recent")}
          />
          {/* Recent Submenu Panel */}
          <AnimatePresence>
            {activeSubmenu === "recent" && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="w-80 bg-zinc-800 border border-zinc-700 rounded-lg ml-1 overflow-hidden flex flex-col absolute left-full top-0 max-h-[320px] min-h-[200px] shadow-2xl z-[10000]"
              >
                <div className="p-3 border-b border-zinc-700">
                  <div className="relative">
                    <Search
                      className="absolute left-2 top-1.5 text-gray-500"
                      size={14}
                    />
                    <input
                      type="text"
                      placeholder="Search projects"
                      className="w-full bg-[#252526] text-gray-200 text-sm rounded-md pl-8 pr-3 py-1.5 border border-transparent focus:border-blue-500 focus:outline-none placeholder-gray-600"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                  {Object.keys(groupProjects).length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-xs">
                      No projects found
                    </div>
                  ) : (
                    Object.entries(groupProjects).map(
                      ([group, filteredProjects]) => (
                        <div key={group}>
                          <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider sticky top-0 bg-[#1e1e1e]/95 backdrop-blur-sm">
                            {group}
                          </div>
                          {filteredProjects.map((project) => (
                            <button
                              key={project._id}
                              onClick={() => {
                                if (
                                  project.sessionId !==
                                  currentProject?.sessionId
                                ) {
                                  navigate(`/workspace/${project.sessionId}`);
                                }
                                onClose();
                              }}
                              className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#2a2a2b] transition-colors group ${
                                project.sessionId === currentProject?.sessionId
                                  ? "bg-[#2a2a2b]"
                                  : ""
                              }`}
                            >
                              <span
                                className={`text-sm truncate ${
                                  project.sessionId ===
                                  currentProject?.sessionId
                                    ? "text-white font-medium"
                                    : "text-gray-300"
                                }`}
                              >
                                {project.projectTitle || "Untitled Project"}
                              </span>
                              {project.sessionId ===
                                currentProject?.sessionId && (
                                <Check size={14} className="text-blue-400" />
                              )}
                            </button>
                          ))}
                        </div>
                      )
                    )
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <MenuItem
            icon={<Pencil size={16} />}
            label="Rename..."
            onClick={() => {
              onRename && onRename();
              onClose();
            }}
          />
        </div>

        <div className="relative">
          <MenuItem
            icon={<Eye size={16} />}
            label="Visibility"
            rightText={
              currentProject?.visibility === "public" ? "Public" : "Private"
            }
            hasSubmenu
            isActive={activeSubmenu === "visibility"}
            onMouseEnter={() => setActiveSubmenu("visibility")}
          />
          {/* Visibility Submenu Panel */}
          <AnimatePresence>
            {activeSubmenu === "visibility" && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="w-48 bg-zinc-800 border border-zinc-700 rounded-lg ml-1 py-1 absolute left-full top-0 shadow-2xl z-[10000]"
              >
                <MenuItem
                  icon={<Globe size={14} />}
                  label="Public"
                  rightText={
                    currentProject?.visibility === "public" ? (
                      <Check size={14} className="text-blue-400" />
                    ) : null
                  }
                  onClick={() => {
                    onVisibilityChange && onVisibilityChange("Public");
                    onClose();
                  }}
                />
                <MenuItem
                  icon={<Lock size={14} />}
                  label="Private"
                  rightText={
                    currentProject?.visibility !== "public" ? (
                      <Check size={14} className="text-blue-400" />
                    ) : null
                  }
                  onClick={() => {
                    onVisibilityChange && onVisibilityChange("Private");
                    onClose();
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>,
    document.body
  );
};

const MenuItem = ({ icon, label, hasSubmenu, rightText, isActive, onClick, onMouseEnter }) => (
  <button
    className={`w-full flex items-center cursor-pointer justify-between hover:bg-zinc-800/60 text-gray-300 px-3 py-2 transition-colors ${
      isActive ? "bg-zinc-900/50 text-white" : "hover:bg-zinc-900 text-gray-300"
    }`}
    onClick={onClick}
    onMouseEnter={onMouseEnter}
  >
    <div className="flex items-center gap-2">
      <span className="">{icon}</span>
      <span className="text-sm">{label}</span>
    </div>
    <div className="flex items-center gap-2">
        {rightText && <span className="text-xs text-gray-500">{rightText}</span>}
        {hasSubmenu && <ChevronRight size={14} className="text-gray-500" />}
    </div>
  </button>
);

export default WorkspaceHeaderDropdown;
