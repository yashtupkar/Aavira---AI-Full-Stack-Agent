import React from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  Code2,
  CreditCard,
  Database,
  ExternalLink,
  Globe,
  History,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelLeftClose,
  RefreshCw,
} from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { HiUsers, HiCloudArrowDown } from "react-icons/hi2";
import CollaboratorPopup from "./CollaboratorPopup";
import ExportProjectModal from "../modals/ExportProjectModal";
import DeployProjectModal from "../modals/DeployProjectModal";
import { DropdownMenu } from "../globalComponents/Dropdown";

const WORKSPACE_TABS = [
  { id: "preview", label: "Preview", icon: Globe },
  { id: "code", label: "Code", icon: Code2 },
  { id: "supabase", label: "Database", icon: Database },
  { id: "payments", label: "Payments", icon: CreditCard },
];

const iconBtnClass =
  "h-8 w-8 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer";

/**
 * Left panel header: Back, Project Title dropdown, and Sidebar collapse toggle.
 */
export const LeftPanelHeader = ({
  navigate,
  projectTitle,
  onOpenProjectDropdown,
  onToggleChatSection,
}) => (
  <header className="h-10 shrink-0 px-1.5 flex items-center justify-between gap-2 bg-zinc-50 dark:bg-[#1d1d1c]">
    <div className="flex items-center gap-1 min-w-0">
      <button
        type="button"
        onClick={() => navigate(-1)}
        title="Back"
        aria-label="Back"
        className={iconBtnClass}
      >
        <ArrowLeft size={15} />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenProjectDropdown(e.currentTarget);
        }}
        className="h-8 px-2.5 rounded-full hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80 flex items-center gap-1.5 min-w-0 transition-colors cursor-pointer"
      >
        <span className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100 max-w-[140px] sm:max-w-[190px]">
          {projectTitle || (
            <span className="animate-pulse text-zinc-500">New Project</span>
          )}
        </span>
        <ChevronDown
          size={13}
          className="text-zinc-500 dark:text-zinc-400 shrink-0"
        />
      </button>
    </div>

    <button
      type="button"
      onClick={onToggleChatSection}
      title="Hide chat panel"
      aria-label="Hide chat panel"
      className={iconBtnClass}
    >
      <PanelLeftClose size={15} />
    </button>
  </header>
);

/**
 * Right panel header: Rounded pill tab switcher, center refresh/route pill, and action buttons.
 */
export const RightPanelHeader = ({
  navigate,
  isChatSectionHide,
  onToggleChatSection,
  projectTitle,
  onOpenProjectDropdown,
  workspaceNav,
  onRefresh,
  githubPromptRef,
  isGithubConnectPromptOpen,
  isGithubConnected,
  onCloseGithubPrompt,
  onOpenGithubExport,
  collaboratorPopupRef,
  isCollaboratorPopupOpen,
  onToggleCollaboratorPopup,
  onCloseCollaboratorPopup,
  projectData,
  user,
  token,
  apiURL,
  sessionId,
  fetchProject,
  isExportPopupOpen,
  onToggleExportPopup,
  onCloseExportPopup,
  isDeployPopupOpen,
  onToggleDeployPopup,
  onCloseDeployPopup,
  onDeploySuccess,
  isPreviewMaximized,
  onTogglePreviewMaximize,
  onToggleVersionPanel,
  currentVersion,
}) => {
  const deployedUrl =
    projectData?.netlifyUrl || projectData?.publishedUrl || "";
  const isPublished = Boolean(deployedUrl);

  return (
    <header className="h-12 shrink-0 px-3 rounded-t-xl border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 flex items-center justify-between gap-2 relative z-30">
      {/* Left: Collapsed-chat restore controls + Rounded Pill Tab Switcher */}
      <div className="flex items-center gap-2 min-w-0">
        {isChatSectionHide && (
          <div className="hidden md:flex items-center gap-1 pr-1 border-r border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => navigate(-1)}
              title="Back"
              aria-label="Back"
              className={iconBtnClass}
            >
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              onClick={onToggleChatSection}
              title="Show chat panel"
              aria-label="Show chat panel"
              className={iconBtnClass}
            >
              <PanelLeft size={15} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenProjectDropdown(e.currentTarget);
              }}
              className="h-8 px-2.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800/80 flex items-center gap-1.5 min-w-0 transition-colors cursor-pointer"
            >
              <span className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100 max-w-[120px]">
                {projectTitle || "New Project"}
              </span>
              <ChevronDown size={13} className="text-zinc-500 shrink-0" />
            </button>
          </div>
        )}

        {/* Mobile-only compact title */}
        <div className="flex md:hidden items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            title="Back"
            aria-label="Back"
            className={iconBtnClass}
          >
            <ArrowLeft size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenProjectDropdown(e.currentTarget);
            }}
            className="h-8 px-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800/80 flex items-center gap-1 min-w-0 cursor-pointer"
          >
            <span className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100 max-w-[110px]">
              {projectTitle || "New Project"}
            </span>
            <ChevronDown size={13} className="text-zinc-500 shrink-0" />
          </button>
        </div>

        {/* Rounded Pill Tab Switcher (Desktop) */}
        <nav
          aria-label="Workspace views"
          className="hidden md:inline-flex items-center gap-0.5 p-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
        >
          {WORKSPACE_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = workspaceNav?.activeTab === id;
            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => workspaceNav?.setActiveTab(id)}
                className={`relative h-7 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "px-3 text-blue-600 dark:text-blue-400"
                    : "px-2.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="workspaceTabIndicator"
                    className="absolute inset-0 rounded-full bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/30"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                  />
                )}
                <Icon size={13} className="relative z-10 shrink-0" />
                {isActive && <span className="relative z-10">{label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Center: Live Deployed URL Pill (only when deployed) */}
      {deployedUrl && (
        <a
          href={deployedUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={deployedUrl}
          className="hidden lg:flex items-center gap-2 h-8 px-3 rounded-full bg-zinc-100 dark:bg-[#272726] border border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20 text-xs text-zinc-700 dark:text-zinc-200 max-w-[240px] xl:max-w-[320px] transition-colors"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span className="truncate font-mono text-[11px]">
            {deployedUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </span>
          <ExternalLink size={11} className="text-zinc-400 shrink-0" />
        </a>
      )}

      {/* Right: Actions & Publish Pill */}
      <div className="flex items-center gap-1.5 shrink-0">
        {onToggleVersionPanel && (
          <button
            type="button"
            onClick={onToggleVersionPanel}
            title="Version History"
            aria-label="Version History"
            className="h-8 px-2.5 rounded-full flex items-center gap-1.5 text-xs font-mono font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
          >
            <History size={13} />
            <span>v{currentVersion || 1}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRefresh}
          title="Refresh workspace"
          aria-label="Refresh workspace"
          className={iconBtnClass}
        >
          <RefreshCw size={15} />
        </button>

        {onTogglePreviewMaximize && (
          <button
            type="button"
            onClick={() => {
              if (workspaceNav?.activeTab !== "preview") {
                workspaceNav?.setActiveTab("preview");
              }
              onTogglePreviewMaximize();
            }}
            title={isPreviewMaximized ? "Exit fullscreen" : "Expand preview"}
            aria-label={isPreviewMaximized ? "Exit fullscreen" : "Expand preview"}
            className={iconBtnClass}
          >
            {isPreviewMaximized ? (
              <Minimize2 size={14} />
            ) : (
              <Maximize2 size={14} />
            )}
          </button>
        )}

        {/* GitHub */}
        <div className="relative" ref={githubPromptRef}>
          <button
            type="button"
            onClick={() => workspaceNav?.setActiveTab("github")}
            title="Sync with GitHub"
            aria-label="Sync with GitHub"
            className={iconBtnClass}
          >
            <FaGithub size={16} />
          </button>

          {isGithubConnectPromptOpen && !isGithubConnected && (
            <div className="absolute right-0 mt-2 w-72 z-40 rounded-2xl bg-[#1d1d1c] text-zinc-100 shadow-2xl border border-white/10 p-4">
              <h3 className="text-sm font-semibold mb-1">Connect GitHub</h3>
              <p className="text-xs text-zinc-400 mb-3">
                Sync your project with GitHub to collaborate at source.
              </p>
              <div className="border-t border-white/10 pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onCloseGithubPrompt();
                    onOpenGithubExport();
                  }}
                  className="px-3 py-1.5 bg-white text-zinc-950 rounded-full text-xs font-medium hover:bg-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <FaGithub size={14} />
                  Connect GitHub
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Collaborators */}
        <div className="relative" ref={collaboratorPopupRef}>
          <button
            type="button"
            onClick={onToggleCollaboratorPopup}
            title="Share & Collaborators"
            aria-label="Share & Collaborators"
            className={iconBtnClass}
          >
            <HiUsers size={16} />
          </button>
          <CollaboratorPopup
            isOpen={isCollaboratorPopupOpen}
            onClose={onCloseCollaboratorPopup}
            projectData={projectData}
            user={user}
            workspaceNav={workspaceNav}
            token={token}
            apiURL={apiURL}
            sessionId={sessionId}
            fetchProject={fetchProject}
          />
        </div>

        {/* Export */}
        <div className="relative">
          <button
            type="button"
            data-modal-trigger="export"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExportPopup();
            }}
            title="Export project ZIP"
            aria-label="Export project ZIP"
            className={iconBtnClass}
          >
            <HiCloudArrowDown size={17} />
          </button>
          <ExportProjectModal
            isOpen={isExportPopupOpen}
            onClose={onCloseExportPopup}
            sessionId={sessionId}
          />
        </div>

        {/* Publish / Published Primary Pill CTA */}
        <div className="relative ml-0.5">
          <button
            type="button"
            data-modal-trigger="deploy"
            onClick={(e) => {
              e.stopPropagation();
              onToggleDeployPopup();
            }}
            className={`h-8 px-3.5 rounded-full transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm ${
              isPublished
                ? "bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300"
                : "bg-blue-600 hover:bg-blue-500 text-white"
            }`}
          >
            {isPublished ? (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            ) : (
              <Globe size={13} />
            )}
            <span className="hidden sm:inline">
              {isPublished ? "Published" : "Publish"}
            </span>
          </button>
          <DeployProjectModal
            isOpen={isDeployPopupOpen}
            onClose={onCloseDeployPopup}
            sessionId={sessionId}
            onDeploySuccess={onDeploySuccess}
          />
        </div>

        {/* User Avatar */}
        <div className="ml-1 flex items-center justify-center">
          <DropdownMenu user={user} size="xs" />
        </div>
      </div>
    </header>
  );
};
