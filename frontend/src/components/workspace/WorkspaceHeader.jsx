import React from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  Code2,
  CreditCard,
  Database,
  Download,
  Globe,
  PanelLeft,
  PanelLeftClose,
  RefreshCw,
  Users,
  Github,
} from "lucide-react";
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
}) => {
  const activeTabObj =
    WORKSPACE_TABS.find((t) => t.id === workspaceNav?.activeTab) ||
    WORKSPACE_TABS[0];

  return (
    <header className="h-12 shrink-0 px-3 border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 flex items-center justify-between gap-2">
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

      {/* Center: Rounded Refresh / View Status Pill (Desktop) */}
      <div className="hidden lg:flex items-center gap-2 h-8 px-3 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 min-w-[160px] max-w-[260px]">
        <button
          type="button"
          onClick={onRefresh}
          title="Refresh workspace"
          aria-label="Refresh workspace"
          className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw size={12} />
        </button>
        <span className="truncate flex-1 text-center font-medium text-zinc-700 dark:text-zinc-300">
          {activeTabObj.label}
        </span>
      </div>

      {/* Right: Actions & Publish Pill */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onRefresh}
          title="Refresh workspace"
          aria-label="Refresh workspace"
          className={`${iconBtnClass} lg:hidden`}
        >
          <RefreshCw size={14} />
        </button>

        {/* GitHub */}
        <div className="relative" ref={githubPromptRef}>
          <button
            type="button"
            onClick={() => workspaceNav?.setActiveTab("github")}
            title="Sync with GitHub"
            aria-label="Sync with GitHub"
            className={iconBtnClass}
          >
            <Github size={15} />
          </button>

          {isGithubConnectPromptOpen && !isGithubConnected && (
            <div className="absolute right-0 mt-2 w-72 z-40 rounded-xl bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xl border border-zinc-200 dark:border-zinc-800 p-4">
              <h3 className="text-sm font-semibold mb-1">Connect GitHub</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3">
                Sync your project with GitHub to collaborate at source.
              </p>
              <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onCloseGithubPrompt();
                    onOpenGithubExport();
                  }}
                  className="px-3 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 rounded-full text-xs font-medium hover:opacity-90 flex items-center gap-1.5 cursor-pointer"
                >
                  <Github size={14} />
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
            <Users size={15} />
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
            onClick={onToggleExportPopup}
            title="Export project"
            aria-label="Export project"
            className={iconBtnClass}
          >
            <Download size={15} />
          </button>
          <ExportProjectModal
            isOpen={isExportPopupOpen}
            onClose={onCloseExportPopup}
            sessionId={sessionId}
          />
        </div>

        {/* Publish Primary Pill CTA */}
        <div className="relative ml-0.5">
          <button
            type="button"
            onClick={onToggleDeployPopup}
            className="h-8 px-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Globe size={13} />
            <span className="hidden sm:inline">Publish</span>
          </button>
          <DeployProjectModal
            isOpen={isDeployPopupOpen}
            onClose={onCloseDeployPopup}
            sessionId={sessionId}
          />
        </div>

        {/* User Avatar */}
        <div className="ml-1 flex items-center justify-center">
          <DropdownMenu user={user} size="xxs" />
        </div>
      </div>
    </header>
  );
};
