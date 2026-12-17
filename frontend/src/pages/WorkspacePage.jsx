import React, { useEffect, useRef, useState, useMemo } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import Avatar from "react-avatar";
import CodeEditor from "../components/CodeEditor";
import AppSideBar from "../components/globalComponents/AppSideBar";
import {
  Bot,
  CheckCircle,
  ChevronsDown,
  ChevronsUp,
  CircleStop,
  ExternalLink,
  FolderGit2,
  FolderInput,
  Github,
  LaptopMinimalCheck,
  Link,
  Menu,
  Pen,
  Rocket,
  SendHorizontal,
  Terminal,
  FileCode,
  Loader2,
  Clock,
  Sparkles,
  Zap,
  Paperclip,
  ArrowUpFromDot,
  Loader,
  FolderIcon,
  FileCheckIcon,
  AlertTriangle,
  X,
  Database,
  MessageSquare,
  Code,
  GalleryThumbnails,
  RefreshCw,
  Share2,
  ChevronDown,
  CloudDownload,
  Globe,
  ArrowLeft,
} from "lucide-react";
import { Check } from "lucide-react";
import { Users } from "lucide-react";
import axios from "axios";
import UpgradePopup from "../components/modals/UpgradePopup";
import { FaCircleCheck, FaCrown, FaFileLines, FaGithub } from "react-icons/fa6";
import UpgradePremiumbtn from "../components/buttons/UpgradePremiumbtn";
import ExportProjectModal from "../components/modals/ExportProjectModal";
import GitHubExportModal from "../components/modals/GitHubExportModal";
import DeployProjectModal from "../components/modals/DeployProjectModal";
import TokenCounter from "../components/globalComponents/tokenCounterUpgrade";
import TokenUsageBadge from "../components/ChatAsistantComponent/TokenUsageBadge";
import { getModelInfo } from "../utils/modelConfig";
import { userData } from "../context/UserDetailContext";
import { Helmet } from "react-helmet";
import CustomAvatar from "../components/globalComponents/CustomAvatar";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ModelSelectorDropdown from "../components/globalComponents/modelSelectorDropdown";
import AgentModeSelector from "../components/globalComponents/AgentModeSelector";
import ResizableSplitPane from "../components/globalComponents/ResizableSplitPane";
import MessageArea from "../components/globalComponents/MessageArea";
import SupabaseCredentialsModal from "../components/modals/SupabaseCredentialsModal";
import Logo from "../components/globalComponents/Logo";
import SupabasePanel from "../components/panels/SupabasePanel";
import GitHubPanel from "../components/panels/GitHubPanel";
import CollaboratorsPanel from "../components/panels/CollaboratorsPanel";
import {
  WorkspaceNavProvider,
  useWorkspaceNav,
} from "../context/WorkspaceNavContext";
import { RiSupabaseLine } from "react-icons/ri";
import { BsLayoutSidebar } from "react-icons/bs";
import { BsLayoutSidebarInset } from "react-icons/bs";
import StreamingCodeViewer from "../components/workspace/StreamingCodeViewer";
import CollaboratorPopup from "../components/workspace/CollaboratorPopup";
import { DropdownMenu } from "../components/globalComponents/Dropdown";
import WorkspaceHeaderDropdown from "../components/globalComponents/WorkspaceHeaderDropdown";
import RenameProjectModal from "../components/globalComponents/RenameProjectModal";
import {
  LeftPanelHeader,
  RightPanelHeader,
} from "../components/workspace/WorkspaceHeader";
import PromptComposer from "../components/workspace/PromptComposer";
import VersionHistoryPanel from "../components/workspace/VersionHistoryPanel";

const WorkspacePageContent = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const { user, token } = useSelector((state) => state.auth);
  const workspaceNav = useWorkspaceNav();

  const [newPrompt, setNewPrompt] = useState("");
  const [agentMode, setAgentMode] = useState("agent");
  const [refetch, setRefetch] = useState(false);
  const [isVersionPanelOpen, setIsVersionPanelOpen] = useState(false);
  const [switchingToVersion, setSwitchingToVersion] = useState(null);

  const handleSwitchVersionFromChat = async (versionNumber) => {
    if (!sessionId || !token || switchingToVersion) return;
    setSwitchingToVersion(versionNumber);
    try {
      const res = await axios.post(
        `${apiURL}/api/projects/${sessionId}/versions/${versionNumber}/rollback`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        await fetchProject();
        setRefetch((prev) => !prev);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to switch version.");
    } finally {
      setSwitchingToVersion(null);
    }
  };
  const [isCollaboratorPopupOpen, setIsCollaboratorPopupOpen] = useState(false);
  const collaboratorPopupRef = useRef(null);
  const [projectData, setProjectData] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const [inviteStatus, setInviteStatus] = useState(null);
  const [inviteShareUrl, setInviteShareUrl] = useState(null);
  const [isChatSectionHide, setIsChatSectionHide] = useState(false);
  const [projectAccess, setProjectAccess] = useState("Public");
  const [updatingVisibility, setUpdatingVisibility] = useState(false);
  const shareMenuRef = useRef(null);
  const inviteLink = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/workspace/${sessionId}?invite=1`;
  }, [sessionId]);
  const [isGithubConnectPromptOpen, setIsGithubConnectPromptOpen] =
    useState(false);
  const [isGithubConnected, setIsGithubConnected] = useState(null);
  const githubPromptRef = useRef(null);

  // Set up refresh handler in context
  // Set up refresh handler in context
  const handleRefresh = React.useCallback(() => {
    setRefetch((prev) => !prev);
  }, []);

  useEffect(() => {
    if (workspaceNav) {
      workspaceNav.setOnRefresh(() => handleRefresh);
    }
  }, [workspaceNav, handleRefresh]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [userPromt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [userAvatar, setUserAvatar] = useState(user?.avatar);
  const apiURL = import.meta.env.VITE_BASE_URL;

  // Sync project access from loaded project visibility
  useEffect(() => {
    if (projectData?.visibility) {
      setProjectAccess(
        projectData.visibility === "public" ? "Public" : "Private"
      );
    }
  }, [projectData?.visibility]);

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
      setInviteShareUrl(shareUrl || null);
      setInviteStatus({ type: "success", message: "Invitation sent" });
      setInviteEmail("");
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to send invite";
      setInviteStatus({ type: "error", message: msg });
    }
  };

  const updateProjectVisibility = async (nextAccess) => {
    const visibility = nextAccess === "Public" ? "public" : "private";
    setUpdatingVisibility(true);
    try {
      await axios.patch(
        `${apiURL}/api/projects/${sessionId}/visibility`,
        { visibility },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProjectAccess(nextAccess);
      setUpdatingVisibility(false);
    } catch (error) {
      console.error("Failed to update visibility", error);
      setUpdatingVisibility(false);
    }
  };
  const [isCodeEditorOpen, setIsCodeEditorOpen] = useState(false);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
  const [isUpgradePopupOpen, setIsUpgradePopupOpen] = useState(false);
  const [isExportPopupOpen, setIsExportPopupOpen] = useState(false);
  const [isGitHubExportPopupOpen, setIsGitHubExportPopupOpen] = useState(false);
  const [isDeployPopupOpen, setIsDeployPopupOpen] = useState(false);
  const [sandpackError, setSandpackError] = useState(null);
  const [agentPhase, setAgentPhase] = useState(null);
  const [selectedModel, setSelectedModel] = useState(
    "anthropic/claude-sonnet-4.5"
  );

  const enableFreeModel = import.meta.env?.VITE_ENABLE_FREE_MODEL === "true";
  const allowFreeModel = enableFreeModel;
  useEffect(() => {
    const stored =
      typeof window !== "undefined" && window.localStorage
        ? window.localStorage.getItem("selectedModel")
        : null;
    if (stored) {
      const sanitized =
        !allowFreeModel && stored === "tngtech/deepseek-r1t2-chimera:free"
          ? "anthropic/claude-opus-4.5"
          : stored;
      setSelectedModel(sanitized);
    }
  }, []);
  const userSelectedModelRef = useRef(false);
  const streamAbortControllerRef = useRef(null);

  const handleStopStreaming = () => {
    if (streamAbortControllerRef.current) {
      streamAbortControllerRef.current.abort();
      streamAbortControllerRef.current = null;
    }
    streamingRef.current = false;
    setIsStreaming(false);
    setLoading(false);
    setAgentPhase(null);
    setCurrentGeneratingFile(null);
    setChatHistory((prev) =>
      prev.map((msg) =>
        msg.streaming ? { ...msg, streaming: false } : msg
      )
    );
  };

  const handleChatSectionToogle = () => {
    setIsChatSectionHide(!isChatSectionHide);
  };

  // Close Share popup on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(e.target)) {
        setIsShareOpen(false);
      }
      if (
        githubPromptRef.current &&
        !githubPromptRef.current.contains(e.target)
      ) {
        setIsGithubConnectPromptOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    const handleModelSelect = (modelId, modelData) => {
    setSelectedModel(modelId);
    userSelectedModelRef.current = true;
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("selectedModel", modelId);
    }
    console.log("Model selected:", modelId, modelData);
  };

  const handleSaveSupabaseConfig = async (config) => {
    const updatedConfig = {
      url: config.url || "",
      anonKey: config.anonKey || "",
      configured:
        typeof config.configured === "boolean"
          ? config.configured
          : Boolean(config.url && config.anonKey),
    };
    setSupabaseConfig(updatedConfig);
    try {
      await axios.put(`${apiURL}/api/projects/${sessionId}`, {
        files: [],
        supabaseConfig: updatedConfig,
      });
      setRefetch(true);
    } catch (error) {
      console.error("Error saving Supabase config:", error);
    }
  };

  const renderWorkspaceOverlay = () =>
    loading &&
    !isStreaming && (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm">
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-5 py-3.5 rounded-2xl shadow-lg">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-900 dark:text-zinc-100" />
          <div className="text-left">
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Working on your workspace...
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Preparing files and preview
            </p>
          </div>
        </div>
      </div>
    );

  const renderWorkspacePanel = (keyPrefix) => {
    if (isStreaming) {
      return (
        <StreamingCodeViewer
          streamingFiles={streamingFiles}
          streamingPatches={streamingPatches}
          currentGeneratingFile={currentGeneratingFile}
          onRetryPatch={handleRetryPatch}
        />
      );
    }
    if (workspaceNav?.activeTab === "supabase") {
      return (
        <SupabasePanel
          initialUrl={supabaseConfig.url}
          initialKey={supabaseConfig.anonKey}
          isConfigured={supabaseConfig.configured}
          onSave={handleSaveSupabaseConfig}
        />
      );
    }
    if (workspaceNav?.activeTab === "github") {
      return <GitHubPanel sessionId={sessionId} />;
    }
    if (workspaceNav?.activeTab === "collaborators") {
      return <CollaboratorsPanel sessionId={sessionId} />;
    }
    return (
      <CodeEditor
        key={keyPrefix}
        sessionId={sessionId}
        refetch={refetch}
        onError={handleCodeEditorError}
        currentGeneratingFile={currentGeneratingFile}
        isStreaming={isStreaming}
        activeTab={workspaceNav?.activeTab}
        onActiveTabChange={workspaceNav?.setActiveTab}
        isMaximized={isPreviewMaximized}
        onToggleMaximize={() => setIsPreviewMaximized((prev) => !prev)}
        onRefresh={() => {
          setRefetch((prev) => !prev);
        }}
      />
    );
  };

  return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Check GitHub connection once when token is available
  useEffect(() => {
    const checkGithubStatus = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${apiURL}/auth/github/status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsGithubConnected(Boolean(res.data?.isConnected));
      } catch (err) {
        setIsGithubConnected(false);
      }
    };
    checkGithubStatus();
  }, [token]);

  // Streaming state
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingFiles, setStreamingFiles] = useState({});
  const [streamingPatches, setStreamingPatches] = useState({});
  const [streamingMetadata, setStreamingMetadata] = useState({
    intro: "",
    title: "",
    explanation: "",
    setup: "",
  });
  const [streamingUpdates, setStreamingUpdates] = useState([]);
  const [currentGeneratingFile, setCurrentGeneratingFile] = useState(null);
  const streamingRef = useRef(false);
  const refetchTimeoutRef = useRef(null);
  const autoGenerationAttemptedRef = useRef(false);
  const streamingMetadataRef = useRef({
    intro: "",
    title: "",
    explanation: "",
    setup: "",
  });
  const [expandedMessages, setExpandedMessages] = useState(new Set());
  const [expandedTitleExplanations, setExpandedTitleExplanations] =
    useState(() => new Set());
  const [templateType, setTemplateType] = useState("frontend");
  const [supabaseConfig, setSupabaseConfig] = useState({
    url: "",
    anonKey: "",
    configured: false,
  });
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);
  const [showLowCreditsBar, setShowLowCreditsBar] = useState(true);

  // Helper function to parse content into intro, title, and explanation
  const parseContent = (content) => {
    if (!content) return { intro: "", title: "", explanation: "" };

    // Check if content has title section (## Title)
    const titleRegex = /^##\s+(.+?)$/m;
    const titleMatch = content.match(titleRegex);

    if (titleMatch) {
      const titleIndex = titleMatch.index;
      const titleText = titleMatch[1].trim();

      // Extract intro (everything before title)
      const introText = content.substring(0, titleIndex).trim();

      // Extract explanation (everything after title section)
      const afterTitle = content
        .substring(titleIndex + titleMatch[0].length)
        .trim();
      const explanationText = afterTitle;

      return {
        intro: introText,
        title: titleText,
        explanation: explanationText,
      };
    }

    // If no title found, check if we have title from message object
    // Otherwise, treat all content as intro
    return {
      intro: content.trim(),
      title: "",
      explanation: "",
    };
  };

  const handleCodeEditorError = (errorText) => {
    setSandpackError(errorText);
    console.log("Error received from CodeEditor:", errorText);
  };

  const { userDetails } = userData();
  const navigate = useNavigate();

  // Calculate if tokens are low (less than 10% or less than 50,000 tokens)
  // Use the same logic as Dropdown.jsx - check both userDetails and user
  const subscriptionDetails = useMemo(() => {
    return userDetails?.subscription || user?.subscription || null;
  }, [userDetails?.subscription, user?.subscription]);

  // Calculate token usage - use the same logic as Dropdown.jsx
  const tokensUsed = subscriptionDetails?.tokensUsed || 0;
  const tokensAllocated = subscriptionDetails?.tokensAllocated || 500000;
  // Prefer remainingTokens field if available, otherwise calculate
  const remainingTokens =
    subscriptionDetails?.remainingTokens ?? tokensAllocated - tokensUsed;
  const usagePercentage =
    tokensAllocated > 0 ? (tokensUsed / tokensAllocated) * 100 : 0;
  const isTokensLow = remainingTokens < 50000 || usagePercentage > 90;

  // Format tokens for display - use the same logic as Dropdown.jsx
  const formatTokens = (num) => {
    if (num >= 1000000) {
      const handleModelSelect = (modelId, modelData) => {
    setSelectedModel(modelId);
    userSelectedModelRef.current = true;
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("selectedModel", modelId);
    }
    console.log("Model selected:", modelId, modelData);
  };

  const handleSaveSupabaseConfig = async (config) => {
    const updatedConfig = {
      url: config.url || "",
      anonKey: config.anonKey || "",
      configured:
        typeof config.configured === "boolean"
          ? config.configured
          : Boolean(config.url && config.anonKey),
    };
    setSupabaseConfig(updatedConfig);
    try {
      await axios.put(`${apiURL}/api/projects/${sessionId}`, {
        files: [],
        supabaseConfig: updatedConfig,
      });
      setRefetch(true);
    } catch (error) {
      console.error("Error saving Supabase config:", error);
    }
  };

  const renderWorkspaceOverlay = () =>
    loading &&
    !isStreaming && (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm">
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-5 py-3.5 rounded-2xl shadow-lg">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-900 dark:text-zinc-100" />
          <div className="text-left">
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Working on your workspace...
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Preparing files and preview
            </p>
          </div>
        </div>
      </div>
    );

  const renderWorkspacePanel = (keyPrefix) => {
    if (isStreaming) {
      return (
        <StreamingCodeViewer
          streamingFiles={streamingFiles}
          streamingPatches={streamingPatches}
          currentGeneratingFile={currentGeneratingFile}
          onRetryPatch={handleRetryPatch}
        />
      );
    }
    if (workspaceNav?.activeTab === "supabase") {
      return (
        <SupabasePanel
          initialUrl={supabaseConfig.url}
          initialKey={supabaseConfig.anonKey}
          isConfigured={supabaseConfig.configured}
          onSave={handleSaveSupabaseConfig}
        />
      );
    }
    if (workspaceNav?.activeTab === "github") {
      return <GitHubPanel sessionId={sessionId} />;
    }
    if (workspaceNav?.activeTab === "collaborators") {
      return <CollaboratorsPanel sessionId={sessionId} />;
    }
    return (
      <CodeEditor
        key={keyPrefix}
        sessionId={sessionId}
        refetch={refetch}
        onError={handleCodeEditorError}
        currentGeneratingFile={currentGeneratingFile}
        isStreaming={isStreaming}
        activeTab={workspaceNav?.activeTab}
        onActiveTabChange={workspaceNav?.setActiveTab}
        isMaximized={isPreviewMaximized}
        onToggleMaximize={() => setIsPreviewMaximized((prev) => !prev)}
        onRefresh={() => {
          setRefetch((prev) => !prev);
        }}
      />
    );
  };

  return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      const handleModelSelect = (modelId, modelData) => {
    setSelectedModel(modelId);
    userSelectedModelRef.current = true;
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("selectedModel", modelId);
    }
    console.log("Model selected:", modelId, modelData);
  };

  const handleSaveSupabaseConfig = async (config) => {
    const updatedConfig = {
      url: config.url || "",
      anonKey: config.anonKey || "",
      configured:
        typeof config.configured === "boolean"
          ? config.configured
          : Boolean(config.url && config.anonKey),
    };
    setSupabaseConfig(updatedConfig);
    try {
      await axios.put(`${apiURL}/api/projects/${sessionId}`, {
        files: [],
        supabaseConfig: updatedConfig,
      });
      setRefetch(true);
    } catch (error) {
      console.error("Error saving Supabase config:", error);
    }
  };

  const renderWorkspaceOverlay = () =>
    loading &&
    !isStreaming && (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm">
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-5 py-3.5 rounded-2xl shadow-lg">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-900 dark:text-zinc-100" />
          <div className="text-left">
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Working on your workspace...
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Preparing files and preview
            </p>
          </div>
        </div>
      </div>
    );

  const renderWorkspacePanel = (keyPrefix) => {
    if (isStreaming) {
      return (
        <StreamingCodeViewer
          streamingFiles={streamingFiles}
          streamingPatches={streamingPatches}
          currentGeneratingFile={currentGeneratingFile}
          onRetryPatch={handleRetryPatch}
        />
      );
    }
    if (workspaceNav?.activeTab === "supabase") {
      return (
        <SupabasePanel
          initialUrl={supabaseConfig.url}
          initialKey={supabaseConfig.anonKey}
          isConfigured={supabaseConfig.configured}
          onSave={handleSaveSupabaseConfig}
        />
      );
    }
    if (workspaceNav?.activeTab === "github") {
      return <GitHubPanel sessionId={sessionId} />;
    }
    if (workspaceNav?.activeTab === "collaborators") {
      return <CollaboratorsPanel sessionId={sessionId} />;
    }
    return (
      <CodeEditor
        key={keyPrefix}
        sessionId={sessionId}
        refetch={refetch}
        onError={handleCodeEditorError}
        currentGeneratingFile={currentGeneratingFile}
        isStreaming={isStreaming}
        activeTab={workspaceNav?.activeTab}
        onActiveTabChange={workspaceNav?.setActiveTab}
        isMaximized={isPreviewMaximized}
        onToggleMaximize={() => setIsPreviewMaximized((prev) => !prev)}
        onRefresh={() => {
          setRefetch((prev) => !prev);
        }}
      />
    );
  };

  return (num / 1000).toFixed(1) + "K";
    }
    return num?.toString() || "0";
  };

  // Reset status bar visibility when tokens are no longer low
  useEffect(() => {
    if (!isTokensLow) {
      setShowLowCreditsBar(true);
    }
  }, [isTokensLow]);

  // Projects dropdown state and helpers for navbar title
  const [activeDropdownAnchor, setActiveDropdownAnchor] = useState(null);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);

  const projects = useMemo(() => {
    if (!userDetails?.projects) return [];
    return [...userDetails.projects].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [userDetails?.projects]);

  const handleRenameProject = async (newTitle) => {
    try {
      await axios.patch(
        `${apiURL}/api/projects/${sessionId}`,
        { projectTitle: newTitle },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProjectData((prev) => ({ ...prev, projectTitle: newTitle }));
      // Optionally trigger a refresh of the user details/projects list
      // workspaceNav?.onRefresh();
    } catch (err) {
      console.error("Failed to rename project", err);
      throw err;
    }
  };

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      setProjectData(response.data.project);

      // Also fetch project config (templateType and supabaseConfig)
      try {
        const projectResponse = await axios.get(
          `${apiURL}/api/projects/${sessionId}`
        );
        if (projectResponse.data) {
          const fetchedTemplateType =
            projectResponse.data.templateType || "frontend";
          const fetchedSupabaseConfig = projectResponse.data.supabaseConfig || {
            url: "",
            anonKey: "",
            configured: false,
          };
          setTemplateType(fetchedTemplateType);
          setSupabaseConfig(fetchedSupabaseConfig);
        }
      } catch (projectErr) {
        console.error("Error fetching project config:", projectErr);
      }

      setError(null);
    } catch (err) {
      console.error("Error fetching project:", err);
      setError("Failed to load project details");
      setProjectData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPopup = () => {
    setIsUpgradePopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsUpgradePopupOpen(false);
  };
  const handleExportClosePopup = () => {
    setIsExportPopupOpen(false);
  };
  const handleDeployClosePopup = () => {
    setIsDeployPopupOpen(false);
  };

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const data = response.data; //

      if (!data || !data.messages) {
        console.error("Error fetching chat: No data or messages found");
        return null;
      }

      const firstUserMessage = data.messages.find((msg) => msg.role === "user");
      if (firstUserMessage) {
        setUserPrompt(firstUserMessage.content);
      }

      setChatHistory(data.messages);
      setIsCodeEditorOpen(true);

      // Return prompt and model for auto-generation check
      return {
        prompt: firstUserMessage?.content || null,
        model: data.metadata?.model || null,
        isStreaming: data.metadata?.streaming || false,
        aiSuccess: data.metadata?.aiSuccess || false,
      };
    } catch (error) {
      console.error(
        "Error fetching chat history:",
        error.response?.data || error
      );
      return null;
    }
  };

  // Unified streaming function for generation, enhancement, and iterative updates
  const startUnifiedStreaming = async (prompt, model) => {
    if (streamingRef.current || !prompt || !sessionId) return;

    // Additional guard: Check if generation has already completed to prevent duplicate calls
    // This is especially important after refetch operations
    try {
      const chatResponse = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const chatMetadata = chatResponse.data?.metadata;
      const isCompleted = chatMetadata?.aiSuccess === true;
      const isCurrentlyStreaming = chatMetadata?.streaming === true;

      // If generation is already completed and we're not in enhance mode (same prompt check),
      // prevent duplicate generation
      // Only check this if we're not actively enhancing (different prompt would be enhancement)
      if (isCompleted && !isCurrentlyStreaming) {
        // Check if this is the same prompt as the first user message (auto-generation scenario)
        const firstUserMessage = chatResponse.data?.messages?.find(
          (msg) => msg.role === "user"
        );
        if (firstUserMessage && firstUserMessage.content === prompt) {
          console.log(
            "Generation already completed for this prompt, skipping duplicate request"
          );
          return;
        }
      }
    } catch (error) {
      // If we can't check, continue anyway (don't block on error)
      console.warn("Could not verify completion status:", error);
    }

    streamingRef.current = true;
    setIsStreaming(true);
    setLoading(true);

    // Create initial streaming assistant message immediately
    setChatHistory((prev) => {
      const lastMessage = prev[prev.length - 1];
      // Only create new message if last message is not already a streaming assistant message
      if (
        !lastMessage ||
        lastMessage.role !== "assistant" ||
        !lastMessage.streaming
      ) {
        return [
          ...prev,
          {
            role: "assistant",
            content: "",
            streaming: true,
            updates: [],
          },
        ];
      }
      return prev;
    });

    // Reset streaming metadata
    setStreamingMetadata({
      intro: "",
      title: "",
      explanation: "",
      setup: "",
    });
    setStreamingUpdates([]);
    setStreamingFiles({});
    setStreamingPatches({});

    try {
      const modelToSendRaw =
        model || selectedModel || "anthropic/claude-sonnet-4.5";
      const modelToSend =
        !allowFreeModel &&
          modelToSendRaw === "tngtech/deepseek-r1t2-chimera:free"
          ? "anthropic/claude-sonnet-4.5"
          : modelToSendRaw;

      const controller = new AbortController();
      streamAbortControllerRef.current = controller;

      const response = await fetch(`${apiURL}/api/unified-agent`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          sessionId,
          prompt,
          userId: user._id,
          model: modelToSend,
          templateType: templateType || "frontend",
          supabaseConfig: templateType === "fullstack" ? supabaseConfig : null,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          let limitMessage =
            "Too many requests. Please wait before trying again.";

          try {
            const data = await response.json();
            if (data?.message) {
              limitMessage = data.message;
            }
          } catch (parseError) {
            console.warn("Failed to parse 429 response:", parseError);
          }

          setError(limitMessage);
          setChatHistory((prev) => {
            if (!prev.length) {
              return [
                {
                  role: "assistant",
                  content: limitMessage,
                  streaming: false,
                  updates: [],
                  isError: true,
                },
              ];
            }

            const lastIndex = prev.length - 1;
            const lastMessage = prev[lastIndex];

            if (lastMessage?.role === "assistant" && lastMessage?.streaming) {
              const updated = [...prev];
              updated[lastIndex] = {
                ...lastMessage,
                content: limitMessage,
                streaming: false,
                isError: true,
              };
              return updated;
            }

            return [
              ...prev,
              {
                role: "assistant",
                content: limitMessage,
                streaming: false,
                updates: [],
                isError: true,
              },
            ];
          });

          return;
        }

        throw new Error(`Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              handleStreamEvent(data);
            } catch (e) {
              console.error("Parse error:", e, "Line:", line);
            }
          }
        }
      }
    } catch (err) {
      if (err?.name === "AbortError") {
        console.log("Generation cancelled by user");
      } else {
        console.error("Streaming error:", err);
        setError(err.message || "Failed to start streaming");
      }
    } finally {
      streamAbortControllerRef.current = null;
      setIsStreaming(false);
      setLoading(false);
      setAgentPhase(null);
      streamingRef.current = false;
      // Clear any pending refetch timeout
      if (refetchTimeoutRef.current) {
        clearTimeout(refetchTimeoutRef.current);
      }
      // Refetch project data after streaming completes
      setTimeout(() => {
        fetchProject();
        fetchChatHistory();
      }, 1000);
    }
  };

  const startClonerStreaming = async (url, model) => {
    if (streamingRef.current || !url || !sessionId) return;

    try {
      const chatResponse = await axios.get(`${apiURL}/api/chats/${sessionId}`);
      const chatMetadata = chatResponse.data?.metadata;
      const isCompleted = chatMetadata?.aiSuccess === true;
      const isCurrentlyStreaming = chatMetadata?.streaming === true;

      if (isCompleted && !isCurrentlyStreaming) {
        console.log(
          "Cloning already completed for this session, skipping duplicate request"
        );
        return;
      }
    } catch (error) {
      console.warn("Could not verify cloner completion status:", error);
    }

    streamingRef.current = true;
    setIsStreaming(true);
    setLoading(true);

    setChatHistory((prev) => {
      const lastMessage = prev[prev.length - 1];
      if (
        !lastMessage ||
        lastMessage.role !== "assistant" ||
        !lastMessage.streaming
      ) {
        return [
          ...prev,
          {
            role: "assistant",
            content: "",
            streaming: true,
            updates: [],
          },
        ];
      }
      return prev;
    });

    setStreamingMetadata({
      intro: "",
      title: "",
      explanation: "",
      setup: "",
    });
    streamingMetadataRef.current = {
      intro: "",
      title: "",
      explanation: "",
      setup: "",
    };
    setStreamingUpdates([]);
    setStreamingFiles({});
    setStreamingPatches({});

    try {
      const modelToSendRaw =
        model || selectedModel || "anthropic/claude-sonnet-4.5";
      const modelToSend =
        !allowFreeModel &&
          modelToSendRaw === "tngtech/deepseek-r1t2-chimera:free"
          ? "anthropic/claude-sonnet-4.5"
          : modelToSendRaw;

      const controller = new AbortController();
      streamAbortControllerRef.current = controller;

      const response = await fetch(
        `${apiURL}/api/web/scrape-and-clone/stream`,
        {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            sessionId,
            url,
            userId: user._id,
            model: modelToSend,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          let limitMessage =
            "Too many requests. Please wait before trying again.";

          try {
            const data = await response.json();
            if (data?.message) {
              limitMessage = data.message;
            }
          } catch (parseError) {
            console.warn("Failed to parse 429 response:", parseError);
          }

          setError(limitMessage);
          setChatHistory((prev) => {
            if (!prev.length) {
              return [
                {
                  role: "assistant",
                  content: limitMessage,
                  streaming: false,
                  updates: [],
                  isError: true,
                },
              ];
            }

            const lastIndex = prev.length - 1;
            const lastMessage = prev[lastIndex];

            if (lastMessage?.role === "assistant" && lastMessage?.streaming) {
              const updated = [...prev];
              updated[lastIndex] = {
                ...lastMessage,
                content: limitMessage,
                streaming: false,
                isError: true,
              };
              return updated;
            }

            return [
              ...prev,
              {
                role: "assistant",
                content: limitMessage,
                streaming: false,
                updates: [],
                isError: true,
              },
            ];
          });

          return;
        }

        throw new Error(`Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              handleStreamEvent(data);
            } catch (e) {
              console.error("Parse error:", e, "Line:", line);
            }
          }
        }
      }
    } catch (err) {
      if (err?.name === "AbortError") {
        console.log("Cloner streaming cancelled by user");
      } else {
        console.error("Cloner streaming error:", err);
        setError(err.message || "Failed to start web cloning");
      }
    } finally {
      streamAbortControllerRef.current = null;
      setIsStreaming(false);
      setLoading(false);
      setAgentPhase(null);
      streamingRef.current = false;
      if (refetchTimeoutRef.current) {
        clearTimeout(refetchTimeoutRef.current);
      }
      setTimeout(() => {
        fetchProject();
        fetchChatHistory();
      }, 1000);
    }
  };

  // Start streaming generation if autoGenerate flag is set (keep for backward compatibility)
  const startStreamingGeneration = async ({
    prompt,
    model,
    mode = "builder",
    url,
  }) => {
    if (mode === "web-cloner") {
      return startClonerStreaming(url || prompt, model);
    }
    return startUnifiedStreaming(prompt, model);
  };

  const handleStreamEvent = (data) => {
    switch (data.type) {
      case "connected":
        console.log("Stream connected");
        break;

      case "agent_phase":
        setAgentPhase(data.message || data.phase || null);
        break;

      case "agent_verify_failed":
        setAgentPhase(data.message || "Auto-fixing detected issues...");
        break;

      case "status":
        // Handle status updates (e.g., scraping progress for web cloning)
        if (data.message) {
          // Update streaming message to show status
          setChatHistory((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.streaming
            ) {
              return prev.map((msg, idx) =>
                idx === prev.length - 1
                  ? { ...msg, content: data.message }
                  : msg
              );
            }
            // Create new streaming message if none exists
            return [
              ...prev,
              {
                role: "assistant",
                content: data.message,
                streaming: true,
                updates: [],
              },
            ];
          });
        }
        break;

      // Metadata field start events
      case "intro_start":
      case "title_start":
      case "explanation_start":
      case "setup_start":
        // Just log, chunks will accumulate
        break;

      // Metadata chunk events - accumulate content
      case "intro_chunk":
      case "title_chunk":
      case "explanation_chunk":
        if (data.chunk) {
          const field = data.type.replace("_chunk", ""); // intro, title, or explanation
          streamingMetadataRef.current[field] += data.chunk;

          // Sync with state
          setStreamingMetadata((prev) => ({
            ...prev,
            [field]: streamingMetadataRef.current[field],
          }));

          // Sync with Chat History
          // Reconstruct full content
          const { intro, title, explanation } = streamingMetadataRef.current;

          let fullContent = intro || "";
          if (title)
            fullContent += fullContent ? `\n\n## ${title}` : `## ${title}`;

          let cleanExplanation = explanation || "";
          // Preserve the title removal logic
          if (title && cleanExplanation) {
            const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const titleAtStart = new RegExp(
              `^\\s*${escapedTitle}\\s*[\\n\\r]*`,
              "i"
            );
            cleanExplanation = cleanExplanation
              .replace(titleAtStart, "")
              .trim();
          }
          if (cleanExplanation)
            fullContent += fullContent
              ? `\n\n${cleanExplanation}`
              : cleanExplanation;

          setChatHistory((prev) => {
            // Update last streaming message
            const lastIdx = prev.length - 1;
            const lastMessage = prev[lastIdx];
            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.streaming
            ) {
              return prev.map((msg, idx) =>
                idx === lastIdx ? { ...msg, content: fullContent } : msg
              );
            } else {
              return [
                ...prev,
                {
                  role: "assistant",
                  content: fullContent,
                  streaming: true,
                  updates: [],
                },
              ];
            }
          });

          // Project title update
          if (field === "title" && projectData) {
            setProjectData((prev) => ({
              ...prev,
              projectTitle: streamingMetadataRef.current.title,
            }));
          }
        }
        break;

      case "setup_chunk":
        if (data.chunk) {
          setStreamingMetadata((prev) => ({
            ...prev,
            setup: prev.setup + (data.chunk || ""),
          }));
        }
        break;

      // Complete metadata fields - only update if streaming message exists
      case "intro":
        if (data.content) {
          setStreamingMetadata((prev) => {
            const introText = data.content;
            const titleText = prev.title || "";
            const explanationText = prev.explanation || "";

            // Build full content: intro + title + explanation
            let fullContent = introText;
            if (titleText) {
              fullContent += `\n\n## ${titleText}`;
            }
            if (explanationText) {
              fullContent += `\n\n${explanationText}`;
            }

            // Update existing streaming message or create new one
            setChatHistory((chatPrev) => {
              const lastMessage = chatPrev[chatPrev.length - 1];
              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                return chatPrev.map((msg, idx) =>
                  idx === chatPrev.length - 1
                    ? { ...msg, content: fullContent }
                    : msg
                );
              }
              // Only create new if no streaming message exists
              if (
                !lastMessage ||
                lastMessage.role !== "assistant" ||
                !lastMessage.streaming
              ) {
                return [
                  ...chatPrev,
                  {
                    role: "assistant",
                    content: fullContent,
                    streaming: true,
                    updates: [],
                  },
                ];
              }
              return chatPrev;
            });

            return {
              ...prev,
              intro: data.content,
            };
          });
        }
        break;

      case "title":
        if (data.content) {
          setStreamingMetadata((prev) => {
            const introText = prev.intro || "";
            const titleText = data.content;
            const explanationText = prev.explanation || "";

            // Build full content: intro + title + explanation
            let fullContent = "";
            if (introText) {
              fullContent = introText;
            }
            if (titleText) {
              fullContent += fullContent
                ? `\n\n## ${titleText}`
                : `## ${titleText}`;
            }
            if (explanationText) {
              fullContent += fullContent
                ? `\n\n${explanationText}`
                : explanationText;
            }

            // Update existing streaming message with title
            setChatHistory((chatPrev) => {
              const lastMessage = chatPrev[chatPrev.length - 1];
              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                return chatPrev.map((msg, idx) =>
                  idx === chatPrev.length - 1
                    ? { ...msg, content: fullContent }
                    : msg
                );
              }
              return chatPrev;
            });

            // Update project title immediately if available
            if (projectData) {
              setProjectData((projPrev) => ({
                ...projPrev,
                projectTitle: data.content,
              }));
            }

            return {
              ...prev,
              title: data.content,
            };
          });
        }
        break;

      case "explanation":
        if (data.content) {
          // Update metadata and chat history atomically
          setStreamingMetadata((prev) => {
            const introText = prev.intro || "";
            const titleText = prev.title || "";
            const explanationText = data.content;

            // Build full content: intro + title + explanation
            let fullContent = "";
            if (introText) {
              fullContent = introText;
            }
            if (titleText) {
              fullContent += fullContent
                ? `\n\n## ${titleText}`
                : `## ${titleText}`;
            }
            if (explanationText) {
              fullContent += fullContent
                ? `\n\n${explanationText}`
                : explanationText;
            }

            // Update existing streaming message with final explanation
            setChatHistory((chatPrev) => {
              const lastMessage = chatPrev[chatPrev.length - 1];
              if (
                lastMessage &&
                lastMessage.role === "assistant" &&
                lastMessage.streaming
              ) {
                return chatPrev.map((msg, idx) =>
                  idx === chatPrev.length - 1
                    ? { ...msg, content: fullContent }
                    : msg
                );
              }
              return chatPrev;
            });

            return {
              ...prev,
              explanation: data.content,
            };
          });
        }
        break;

      case "setup":
        setStreamingMetadata((prev) => ({
          ...prev,
          setup: data.content || "",
        }));
        break;

      // File events
      case "file_start":
        // Initialize file with empty content
        if (data.file) {
          // Normalize file path to have leading slash
          const normalizedFile = data.file.startsWith("/")
            ? data.file
            : `/${data.file}`;
          setCurrentGeneratingFile(normalizedFile);
          if (data.isPatch) {
            setStreamingPatches((prev) => ({
              ...prev,
              [normalizedFile]: { isPatch: true, applied: false, failed: false, diffText: "" },
            }));
          } else {
            // Clear any previous failed patch state if fixerNode rewrites the full file
            setStreamingPatches((prev) => {
              if (!prev[normalizedFile]) return prev;
              const next = { ...prev };
              delete next[normalizedFile];
              return next;
            });
          }
          setStreamingFiles((prev) => ({
            ...prev,
            [normalizedFile]: prev[normalizedFile] || "",
          }));
          // Update status of update to in-progress
          setStreamingUpdates((prev) =>
            prev.map((u) =>
              u.file === normalizedFile || u.file === data.file
                ? { ...u, status: "in-progress" }
                : u
            )
          );
        }
        break;

      case "code_chunk":
        // Accumulate code chunks for current file
        if (data.file && data.chunk) {
          // Normalize file path to have leading slash
          const normalizedFile = data.file.startsWith("/")
            ? data.file
            : `/${data.file}`;
          if (
            !currentGeneratingFile ||
            currentGeneratingFile !== normalizedFile
          ) {
            setCurrentGeneratingFile(normalizedFile);
            // Update status of update to in-progress
            setStreamingUpdates((prev) =>
              prev.map((u) =>
                u.file === normalizedFile || u.file === data.file
                  ? { ...u, status: "in-progress" }
                  : u
              )
            );
          }
          if (data.isPatch) {
            setStreamingPatches((prev) => ({
              ...prev,
              [normalizedFile]: {
                isPatch: true,
                applied: false,
                diffText: (prev[normalizedFile]?.diffText || "") + data.chunk,
              },
            }));
          } else {
            setStreamingFiles((prev) => ({
              ...prev,
              [normalizedFile]: (prev[normalizedFile] || "") + data.chunk,
            }));
          }
          // Debounce refetch to prevent flickering - only refetch every 500ms
          if (refetchTimeoutRef.current) {
            clearTimeout(refetchTimeoutRef.current);
          }
          refetchTimeoutRef.current = setTimeout(() => {
            setRefetch((prev) => !prev);
          }, 500);
        }
        break;

      case "file_complete":
        if (data.file && data.code !== undefined) {
          // Normalize file path to have leading slash
          const normalizedFile = data.file.startsWith("/")
            ? data.file
            : `/${data.file}`;
          if (data.isPatch) {
            setStreamingPatches((prev) => ({
              ...prev,
              [normalizedFile]: {
                ...(prev[normalizedFile] || {}),
                isPatch: true,
                applied: !data.patchFailed,
                failed: Boolean(data.patchFailed),
                error: data.error || "",
                diffText: data.patchDiff || prev[normalizedFile]?.diffText || "",
              },
            }));
          }
          setStreamingFiles((prev) => ({
            ...prev,
            [normalizedFile]: data.code,
          }));
          // Clear current generating file if this is the one being generated
          if (currentGeneratingFile === normalizedFile) {
            setCurrentGeneratingFile(null);
          }
          // Update status of update to complete (or add if LLM omitted UPDATE: line)
          setStreamingUpdates((prev) => {
            const exists = prev.some(
              (u) => u.file === normalizedFile || u.file === data.file
            );
            if (exists) {
              return prev.map((u) =>
                u.file === normalizedFile || u.file === data.file
                  ? { ...u, status: "complete" }
                  : u
              );
            }
            if (data.patchFailed) return prev;
            return [
              ...prev,
              {
                operation: data.isPatch ? "updating" : "creating",
                file: data.file.replace(/^\//, ""),
                status: "complete",
              },
            ];
          });
          if (!data.patchFailed) {
            setChatHistory((prev) => {
              const last = prev[prev.length - 1];
              if (!last || last.role !== "assistant" || !last.streaming) {
                return prev;
              }
              const cleanName = data.file.replace(/^\//, "");
              const existing = last.updates || [];
              if (
                existing.some(
                  (u) => u.file === cleanName || u.file === normalizedFile
                )
              ) {
                return prev;
              }
              return prev.map((msg, idx) =>
                idx === prev.length - 1
                  ? {
                      ...msg,
                      updates: [
                        ...existing,
                        {
                          operation: data.isPatch ? "updating" : "creating",
                          file: cleanName,
                          status: "complete",
                        },
                      ],
                    }
                  : msg
              );
            });
          }
          // Clear any pending refetch timeout
          if (refetchTimeoutRef.current) {
            clearTimeout(refetchTimeoutRef.current);
          }
          // Trigger refetch to update CodeEditor
          setRefetch((prev) => !prev);
        }
        break;

      case "update":
        if (data.operation && data.file) {
          const cleanFile = data.file.trim();

          // Check if update already exists
          setStreamingUpdates((prev) => {
            const exists = prev.some((u) => u.file === cleanFile);
            if (!exists) {
              return [
                ...prev,
                {
                  operation: data.operation,
                  file: cleanFile,
                  status: "pending",
                  timestamp: Date.now(),
                },
              ];
            }
            return prev;
          });

          // Add update to chat history - ensure single streaming message
          setChatHistory((prev) => {
            const lastMessage = prev[prev.length - 1];
            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.streaming
            ) {
              // Append update to existing streaming assistant message
              const existingUpdates = lastMessage.updates || [];
              const updateExists = existingUpdates.some(
                (u) => u.file === cleanFile
              );
              if (!updateExists) {
                return prev.map((msg, idx) =>
                  idx === prev.length - 1
                    ? {
                      ...msg,
                      updates: [
                        ...existingUpdates,
                        {
                          operation: data.operation,
                          file: cleanFile,
                          status: "pending",
                        },
                      ],
                    }
                    : msg
                );
              }
              return prev;
            } else {
              // Create new streaming assistant message with update
              // If there's content from streaming metadata, include it
              const content = streamingMetadata.intro
                ? streamingMetadata.intro +
                (streamingMetadata.explanation
                  ? "\n\n" + streamingMetadata.explanation
                  : "")
                : "";
              return [
                ...prev,
                {
                  role: "assistant",
                  content: content,
                  updates: [
                    {
                      operation: data.operation,
                      file: cleanFile,
                      status: "pending",
                    },
                  ],
                  streaming: true,
                },
              ];
            }
          });
        }
        break;

      case "done":
        console.log("Streaming complete");
        setIsStreaming(false);
        setLoading(false);
        setCurrentGeneratingFile(null);

        // Clear any pending refetch timeout
        if (refetchTimeoutRef.current) {
          clearTimeout(refetchTimeoutRef.current);
        }

        // Mark all streaming updates as complete
        setStreamingUpdates((prev) =>
          prev.map((update) => ({
            ...update,
            status: "complete",
          }))
        );

        // Finalize streaming assistant message with title and explanation
        setChatHistory((prev) => {
          if (
            prev.length > 0 &&
            prev[prev.length - 1].role === "assistant" &&
            prev[prev.length - 1].streaming
          ) {
            // Build final content with title and explanation
            let finalContent = prev[prev.length - 1].content || "";

            // Add title if available and not already in content
            if (
              streamingMetadata.title &&
              !finalContent.includes(streamingMetadata.title)
            ) {
              const titleSection = `\n\n## ${streamingMetadata.title}`;
              finalContent += titleSection;
            }

            // Explanation is already in content from chunks, but ensure it's there
            if (
              streamingMetadata.explanation &&
              !finalContent.includes(streamingMetadata.explanation)
            ) {
              finalContent += `\n\n${streamingMetadata.explanation}`;
            }

            // Mark all updates as complete in the message
            const updatedUpdates = (prev[prev.length - 1].updates || []).map(
              (update) => ({
                ...update,
                status: "complete",
              })
            );

            return prev.map((msg, idx) =>
              idx === prev.length - 1
                ? {
                  ...msg,
                  streaming: false,
                  content: finalContent,
                  title: streamingMetadata.title || null,
                  explanation: streamingMetadata.explanation || null,
                  updates: updatedUpdates,
                }
                : msg
            );
          }
          return prev;
        });

        // Update database - the backend already saves title/explanation in Project
        // But we need to update the chat message as well
        // Since the backend updates the chat message in the final callback,
        // we'll let the backend handle it when it receives the "done" event

        // Final refetch
        fetchProject();
        fetchChatHistory();
        break;

      case "error":
        console.error("Streaming error:", data.message);
        setError(data.message || "Streaming error occurred");
        setIsStreaming(false);
        setLoading(false);
        break;

      default:
        // Silently ignore unknown events instead of logging
        break;
    }
  };

  // Reset auto-generation attempt tracking when sessionId changes
  useEffect(() => {
    autoGenerationAttemptedRef.current = false;
  }, [sessionId]);

  // Load initial data
  useEffect(() => {
    fetchProject();
    fetchChatHistory();
  }, [sessionId]);

  // Separate effect to handle auto-generation after data is loaded
  useEffect(() => {
    // Only run if we have project data loaded
    if (projectData === null && isLoading) {
      return; // Still loading, wait
    }

    // Prevent re-triggering if we've already attempted auto-generation for this session
    if (autoGenerationAttemptedRef.current) {
      return;
    }

    // Prevent re-triggering if currently streaming
    if (streamingRef.current || isStreaming) {
      return;
    }

    const checkAndStartGeneration = async () => {
      let shouldAutoGenerate = false;
      let promptToUse = null;
      let modelToUse = null;
      let chatMetadata = null;
      let generationMode = location.state?.generationMode || "builder";
      let urlToUse = null;

      if (location.state?.autoGenerate) {
        if (location.state.model) {
          const incomingModel = location.state.model;
          if (!userSelectedModelRef.current) {
            setSelectedModel(
              !allowFreeModel &&
                incomingModel === "tngtech/deepseek-r1t2-chimera:free"
                ? "anthropic/claude-opus-4.5"
                : incomingModel
            );
          }
        }

        modelToUse =
          location.state.model || selectedModel || "anthropic/claude-opus-4.5";
        promptToUse = location.state.prompt || null;
        if (generationMode === "web-cloner") {
          urlToUse = location.state.url || null;
        }

        try {
          const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
          chatMetadata = response.data?.metadata;
        } catch (error) {
          console.error("Error checking chat status:", error);
        }

        const hasFiles = projectData?.files && projectData.files.length > 0;
        const hasProjectTitle =
          projectData?.projectTitle &&
          projectData.projectTitle.trim().length > 0;
        const isCompleted = chatMetadata?.aiSuccess === true;
        const isCurrentlyStreaming = chatMetadata?.streaming === true;

        if (
          (!hasFiles || !hasProjectTitle) &&
          !isCompleted &&
          !isCurrentlyStreaming
        ) {
          shouldAutoGenerate = true;
        }

        window.history.replaceState(null, "", window.location.pathname);
      } else {
        try {
          const response = await axios.get(`${apiURL}/api/chats/${sessionId}`);
          const chatData = response.data;
          chatMetadata = chatData?.metadata;

          if (chatMetadata?.mode === "web-cloner") {
            generationMode = "web-cloner";
            urlToUse = chatMetadata?.url || null;
          } else {
            generationMode = "builder";
          }

          if (chatData?.messages && chatData.messages.length > 0) {
            const firstUserMessage = chatData.messages.find(
              (msg) => msg.role === "user"
            );
            const hasFiles = projectData?.files && projectData.files.length > 0;
            const hasProjectTitle =
              projectData?.projectTitle &&
              projectData.projectTitle.trim().length > 0;
            const isCompleted = chatMetadata?.aiSuccess === true;
            const isCurrentlyStreaming = chatMetadata?.streaming === true;

            if (
              firstUserMessage &&
              (!hasFiles || !hasProjectTitle) &&
              !isCompleted &&
              !isCurrentlyStreaming
            ) {
              shouldAutoGenerate = true;
              promptToUse = firstUserMessage.content;
              if (generationMode === "web-cloner" && !urlToUse) {
                urlToUse = chatMetadata?.url || firstUserMessage.content;
              }
              modelToUse =
                chatMetadata?.model ||
                selectedModel ||
                "anthropic/claude-opus-4.5";
            } else if (chatMetadata?.model) {
              const metaModel = chatMetadata.model;
              const sanitizedMetaModel =
                !allowFreeModel &&
                  metaModel === "tngtech/deepseek-r1t2-chimera:free"
                  ? "anthropic/claude-opus-4.5"
                  : metaModel;
              if (!userSelectedModelRef.current) {
                setSelectedModel(sanitizedMetaModel);
                modelToUse = sanitizedMetaModel;
              } else {
                modelToUse = selectedModel || sanitizedMetaModel;
              }
            }
          } else if (chatMetadata?.model) {
            const metaModel = chatMetadata.model;
            const sanitizedMetaModel =
              !allowFreeModel &&
                metaModel === "tngtech/deepseek-r1t2-chimera:free"
                ? "anthropic/claude-opus-4.5"
                : metaModel;
            if (!userSelectedModelRef.current) {
              setSelectedModel(sanitizedMetaModel);
              modelToUse = sanitizedMetaModel;
            } else {
              modelToUse = selectedModel || sanitizedMetaModel;
            }
          }
        } catch (error) {
          console.error("Error checking chat status:", error);
        }
      }

      if (!modelToUse) {
        modelToUse = selectedModel || "anthropic/claude-opus-4.5";
      }

      if (
        !allowFreeModel &&
        modelToUse === "tngtech/deepseek-r1t2-chimera:free"
      ) {
        modelToUse = "anthropic/claude-opus-4.5";
      }

      const hasRequiredInput =
        (generationMode === "web-cloner" && urlToUse) ||
        (generationMode !== "web-cloner" && promptToUse);

      if (
        shouldAutoGenerate &&
        hasRequiredInput &&
        !streamingRef.current &&
        !autoGenerationAttemptedRef.current &&
        sessionId &&
        user?._id
      ) {
        autoGenerationAttemptedRef.current = true;
        setTimeout(() => {
          startStreamingGeneration({
            prompt: promptToUse,
            model: modelToUse,
            mode: generationMode,
            url: urlToUse,
          });
        }, 500);
      }
    };

    checkAndStartGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, projectData, isLoading, location.state]);

  const enhanceProject = async (newPrompt = "", sessionId) => {
    // Prevent proceeding with empty or whitespace-only prompt
    if (!newPrompt.trim() || !sessionId) return;

    // Reset refetch if previously set to true
    if (refetch === true) {
      setRefetch(false);
    }

    // Check if user message is already the last message (avoid duplicates)
    setChatHistory((prev) => {
      const lastMessage = prev[prev.length - 1];
      if (lastMessage?.role === "user" && lastMessage?.content === newPrompt) {
        // Already added, don't duplicate
        return prev;
      }
      // Add user message for immediate UI feedback
      return [...prev, { role: "user", content: newPrompt }];
    });

    setNewPrompt("");

    // Use unified streaming for enhancement with selected model
    await startUnifiedStreaming(newPrompt, selectedModel);
  };

  const handleRetryPatch = (failedFilename) => {
    if (!sessionId) return;
    const lastUserMsg = [...chatHistory]
      .reverse()
      .find((m) => m.role === "user" && m.content?.trim());
    const cleanName = (failedFilename || "").replace(/^\//, "");
    const retryPrompt = lastUserMsg
      ? `Rewrite ${cleanName} completely using FILE_START / FILE_END (do not use PATCH_START) to apply: ${lastUserMsg.content}`
      : `Rewrite ${cleanName} completely using FILE_START / FILE_END to fix the failed patch.`;
    setIsStreaming(false);
    streamingRef.current = false;
    enhanceProject(retryPrompt, sessionId);
  };

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleModelSelect = (modelId, modelData) => {
    setSelectedModel(modelId);
    userSelectedModelRef.current = true;
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("selectedModel", modelId);
    }
    console.log("Model selected:", modelId, modelData);
  };

  const handleSaveSupabaseConfig = async (config) => {
    const updatedConfig = {
      url: config.url || "",
      anonKey: config.anonKey || "",
      configured:
        typeof config.configured === "boolean"
          ? config.configured
          : Boolean(config.url && config.anonKey),
    };
    setSupabaseConfig(updatedConfig);
    try {
      await axios.put(`${apiURL}/api/projects/${sessionId}`, {
        files: [],
        supabaseConfig: updatedConfig,
      });
      setRefetch(true);
    } catch (error) {
      console.error("Error saving Supabase config:", error);
    }
  };

  const renderWorkspaceOverlay = () =>
    loading &&
    !isStreaming && (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm">
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-5 py-3.5 rounded-2xl shadow-lg">
          <Loader2 className="w-4 h-4 animate-spin text-zinc-900 dark:text-zinc-100" />
          <div className="text-left">
            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Working on your workspace...
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Preparing files and preview
            </p>
          </div>
        </div>
      </div>
    );

  const renderWorkspacePanel = (keyPrefix) => {
    if (isStreaming) {
      return (
        <StreamingCodeViewer
          streamingFiles={streamingFiles}
          streamingPatches={streamingPatches}
          currentGeneratingFile={currentGeneratingFile}
          onRetryPatch={handleRetryPatch}
        />
      );
    }
    if (workspaceNav?.activeTab === "supabase") {
      return (
        <SupabasePanel
          initialUrl={supabaseConfig.url}
          initialKey={supabaseConfig.anonKey}
          isConfigured={supabaseConfig.configured}
          onSave={handleSaveSupabaseConfig}
        />
      );
    }
    if (workspaceNav?.activeTab === "github") {
      return <GitHubPanel sessionId={sessionId} />;
    }
    if (workspaceNav?.activeTab === "collaborators") {
      return <CollaboratorsPanel sessionId={sessionId} />;
    }
    return (
      <CodeEditor
        key={keyPrefix}
        sessionId={sessionId}
        refetch={refetch}
        onError={handleCodeEditorError}
        currentGeneratingFile={currentGeneratingFile}
        isStreaming={isStreaming}
        activeTab={workspaceNav?.activeTab}
        onActiveTabChange={workspaceNav?.setActiveTab}
        isMaximized={isPreviewMaximized}
        onToggleMaximize={() => setIsPreviewMaximized((prev) => !prev)}
        onRefresh={() => {
          setRefetch((prev) => !prev);
        }}
      />
    );
  };

  return (
    <>
      <Helmet>
        <title>Workspace - Devplex</title>
      </Helmet>

      <GitHubExportModal
        isOpen={isGitHubExportPopupOpen}
        onClose={() => setIsGitHubExportPopupOpen(false)}
        sessionId={sessionId}
      />

      <UpgradePopup isOpen={isUpgradePopupOpen} onClose={handleClosePopup} />
      <RenameProjectModal
        isOpen={isRenameModalOpen}
        onClose={() => setIsRenameModalOpen(false)}
        currentTitle={projectData?.projectTitle}
        onRename={handleRenameProject}
      />
      <WorkspaceHeaderDropdown
        isOpen={!!activeDropdownAnchor}
        onClose={() => setActiveDropdownAnchor(null)}
        anchorRef={{ current: activeDropdownAnchor }}
        projects={projects}
        currentProject={projectData ? { ...projectData, sessionId } : null}
        onRename={() => setIsRenameModalOpen(true)}
        onVisibilityChange={updateProjectVisibility}
      />
      {showSupabaseModal && (
        <SupabaseCredentialsModal
          isOpen={showSupabaseModal}
          onClose={() => setShowSupabaseModal(false)}
          onSave={async (config) => {
            const updatedConfig = {
              url: config.url || "",
              anonKey: config.anonKey || "",
              configured: config.configured || false,
            };
            setSupabaseConfig(updatedConfig);
            // Update project with Supabase config
            try {
              await axios.put(`${apiURL}/api/projects/${sessionId}`, {
                files: [], // Empty array to not update files
                supabaseConfig: updatedConfig,
              });
              setShowSupabaseModal(false);
              // Refresh CodeEditor to pick up new environment variables
              setRefetch(true);
            } catch (error) {
              console.error("Error saving Supabase config:", error);
            }
          }}
          initialUrl={supabaseConfig.url}
          initialKey={supabaseConfig.anonKey}
        />
      )}
      <div className="w-full h-screen flex flex-col overflow-hidden bg-zinc-50 dark:bg-[#1d1d1c]">
        {/* Mobile Header */}
        <div className="md:hidden shrink-0">
          <RightPanelHeader
            navigate={navigate}
            isChatSectionHide={isChatSectionHide}
            onToggleChatSection={handleChatSectionToogle}
            projectTitle={projectData?.projectTitle}
            onOpenProjectDropdown={(anchor) =>
              setActiveDropdownAnchor((prev) =>
                prev === anchor ? null : anchor
              )
            }
            workspaceNav={workspaceNav}
            onRefresh={() => {
              if (workspaceNav?.onRefresh) {
                workspaceNav.onRefresh();
              } else {
                setRefetch((prev) => !prev);
              }
            }}
            githubPromptRef={githubPromptRef}
            isGithubConnectPromptOpen={isGithubConnectPromptOpen}
            isGithubConnected={isGithubConnected}
            onCloseGithubPrompt={() => setIsGithubConnectPromptOpen(false)}
            onOpenGithubExport={() => setIsGitHubExportPopupOpen(true)}
            collaboratorPopupRef={collaboratorPopupRef}
            isCollaboratorPopupOpen={isCollaboratorPopupOpen}
            onToggleCollaboratorPopup={() =>
              setIsCollaboratorPopupOpen((prev) => !prev)
            }
            onCloseCollaboratorPopup={() => setIsCollaboratorPopupOpen(false)}
            projectData={projectData}
            user={user}
            token={token}
            apiURL={apiURL}
            sessionId={sessionId}
            fetchProject={fetchProject}
            isExportPopupOpen={isExportPopupOpen}
            onToggleExportPopup={() => setIsExportPopupOpen((prev) => !prev)}
            onCloseExportPopup={() => setIsExportPopupOpen(false)}
            isDeployPopupOpen={isDeployPopupOpen}
            onToggleDeployPopup={() => setIsDeployPopupOpen((prev) => !prev)}
            onCloseDeployPopup={() => setIsDeployPopupOpen(false)}
            currentVersion={projectData?.currentVersion || 1}
            onToggleVersionPanel={() => setIsVersionPanelOpen((prev) => !prev)}
          />
        </div>

        {/* Mobile View Switcher */}
        <div className="md:hidden flex items-center gap-1 px-2 py-1.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1d1d1c] overflow-x-auto whitespace-nowrap shrink-0">
          <button
            type="button"
            onClick={() => setIsCodeEditorOpen(false)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              !isCodeEditorOpen
                ? "bg-blue-600 text-white"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            Chat
          </button>
          {[
            { id: "preview", label: "Preview" },
            { id: "code", label: "Code" },
            { id: "supabase", label: "Database" },
            { id: "payments", label: "Payments" },
          ].map((tab) => {
            const active =
              isCodeEditorOpen && workspaceNav?.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  workspaceNav?.setActiveTab(tab.id);
                  setIsCodeEditorOpen(true);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Workspace Main Content */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Desktop Layout with Two-Section Split Header & Rounded Right Canvas */}
          <div className="hidden md:flex flex-1 min-h-0 p-2 overflow-hidden">
            <ResizableSplitPane
              defaultLeftWidth={35}
              minLeftWidth={isChatSectionHide ? 0 : 28}
              minRightWidth={isChatSectionHide ? 100 : 25}
              storageKey="workspace-split-pane-width"
            >
              {/* Left Panel - Header, Chat & Prompt Composer */}
              {isChatSectionHide ? null : (
                <div className="h-full min-h-0 flex flex-col justify-between pr-1 bg-zinc-50 dark:bg-[#1d1d1c]">
                  <LeftPanelHeader
                    navigate={navigate}
                    projectTitle={projectData?.projectTitle}
                    onOpenProjectDropdown={(anchor) =>
                      setActiveDropdownAnchor((prev) =>
                        prev === anchor ? null : anchor
                      )
                    }
                    onToggleChatSection={handleChatSectionToogle}
                  />

                  <MessageArea
                    chatHistory={chatHistory}
                    error={error}
                    setError={setError}
                    streamingUpdates={streamingUpdates}
                    currentGeneratingFile={currentGeneratingFile}
                    isStreaming={isStreaming}
                    loading={loading}
                    sandpackError={sandpackError}
                    setSandpackError={setSandpackError}
                    setNewPrompt={setNewPrompt}
                    enhanceProject={enhanceProject}
                    sessionId={sessionId}
                    bottomRef={bottomRef}
                    expandedMessages={expandedMessages}
                    setExpandedMessages={setExpandedMessages}
                    expandedTitleExplanations={expandedTitleExplanations}
                    setExpandedTitleExplanations={setExpandedTitleExplanations}
                    parseContent={parseContent}
                    currentVersion={projectData?.currentVersion || 1}
                    onSwitchVersion={handleSwitchVersionFromChat}
                    switchingToVersion={switchingToVersion}
                  />

                  <PromptComposer
                    newPrompt={newPrompt}
                    setNewPrompt={setNewPrompt}
                    loading={loading}
                    isStreaming={isStreaming}
                    agentPhase={agentPhase}
                    onSubmit={enhanceProject}
                    onStop={handleStopStreaming}
                    sessionId={sessionId}
                    agentMode={agentMode}
                    setAgentMode={setAgentMode}
                    selectedModel={selectedModel}
                    onModelSelect={handleModelSelect}
                    onUpgradeRequest={() => setIsUpgradePopupOpen(true)}
                    isTokensLow={isTokensLow}
                    userDetails={userDetails}
                    showLowCreditsBar={showLowCreditsBar}
                    onDismissLowCredits={() => setShowLowCreditsBar(false)}
                    remainingTokens={remainingTokens}
                    formatTokens={formatTokens}
                    onNavigatePricing={() => navigate("/pricing")}
                  />
                </div>
              )}

              {/* Right Panel - Rounded Workspace Card with Integrated Header */}
              <div className="w-full h-full min-h-0 flex flex-col rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#1d1d1c] shadow-sm">
                <RightPanelHeader
                  navigate={navigate}
                  isChatSectionHide={isChatSectionHide}
                  onToggleChatSection={handleChatSectionToogle}
                  projectTitle={projectData?.projectTitle}
                  onOpenProjectDropdown={(anchor) =>
                    setActiveDropdownAnchor((prev) =>
                      prev === anchor ? null : anchor
                    )
                  }
                  workspaceNav={workspaceNav}
                  onRefresh={() => {
                    if (workspaceNav?.onRefresh) {
                      workspaceNav.onRefresh();
                    } else {
                      setRefetch((prev) => !prev);
                    }
                  }}
                  githubPromptRef={githubPromptRef}
                  isGithubConnectPromptOpen={isGithubConnectPromptOpen}
                  isGithubConnected={isGithubConnected}
                  onCloseGithubPrompt={() => setIsGithubConnectPromptOpen(false)}
                  onOpenGithubExport={() => setIsGitHubExportPopupOpen(true)}
                  collaboratorPopupRef={collaboratorPopupRef}
                  isCollaboratorPopupOpen={isCollaboratorPopupOpen}
                  onToggleCollaboratorPopup={() =>
                    setIsCollaboratorPopupOpen((prev) => !prev)
                  }
                  onCloseCollaboratorPopup={() =>
                    setIsCollaboratorPopupOpen(false)
                  }
                  projectData={projectData}
                  user={user}
                  token={token}
                  apiURL={apiURL}
                  sessionId={sessionId}
                  fetchProject={fetchProject}
                  isExportPopupOpen={isExportPopupOpen}
                  onToggleExportPopup={() =>
                    setIsExportPopupOpen((prev) => !prev)
                  }
                  onCloseExportPopup={() => setIsExportPopupOpen(false)}
                  isDeployPopupOpen={isDeployPopupOpen}
                  onToggleDeployPopup={() =>
                    setIsDeployPopupOpen((prev) => !prev)
                  }
                  onCloseDeployPopup={() => setIsDeployPopupOpen(false)}
                  onDeploySuccess={(url) =>
                    setProjectData((prev) =>
                      prev ? { ...prev, netlifyUrl: url, publishedUrl: url } : prev
                    )
                  }
                  isPreviewMaximized={isPreviewMaximized}
                  currentVersion={projectData?.currentVersion || 1}
                  onToggleVersionPanel={() =>
                    setIsVersionPanelOpen((prev) => !prev)
                  }
                  onTogglePreviewMaximize={() =>
                    setIsPreviewMaximized((prev) => !prev)
                  }
                />
                <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden rounded-b-xl">
                  {renderWorkspaceOverlay()}
                  {renderWorkspacePanel("code-editor")}
                </div>
              </div>
            </ResizableSplitPane>
          </div>

          {/* Mobile Layout */}
          <div className="flex-1 min-h-0 flex flex-col md:hidden overflow-hidden">
            {!isCodeEditorOpen ? (
              <div className="flex-1 min-h-0 flex flex-col justify-between bg-white dark:bg-[#1d1d1c]">
                <MessageArea
                  chatHistory={chatHistory}
                  error={error}
                  setError={setError}
                  streamingUpdates={streamingUpdates}
                  currentGeneratingFile={currentGeneratingFile}
                  isStreaming={isStreaming}
                  loading={loading}
                  sandpackError={sandpackError}
                  setSandpackError={setSandpackError}
                  setNewPrompt={setNewPrompt}
                  enhanceProject={enhanceProject}
                  sessionId={sessionId}
                  bottomRef={bottomRef}
                  expandedMessages={expandedMessages}
                  setExpandedMessages={setExpandedMessages}
                  expandedTitleExplanations={expandedTitleExplanations}
                  setExpandedTitleExplanations={setExpandedTitleExplanations}
                  parseContent={parseContent}
                  currentVersion={projectData?.currentVersion || 1}
                  onSwitchVersion={handleSwitchVersionFromChat}
                  switchingToVersion={switchingToVersion}
                />

                <PromptComposer
                  newPrompt={newPrompt}
                  setNewPrompt={setNewPrompt}
                  loading={loading}
                  isStreaming={isStreaming}
                  agentPhase={agentPhase}
                  onSubmit={enhanceProject}
                  onStop={handleStopStreaming}
                  sessionId={sessionId}
                  agentMode={agentMode}
                  setAgentMode={setAgentMode}
                  selectedModel={selectedModel}
                  onModelSelect={handleModelSelect}
                  onUpgradeRequest={() => setIsUpgradePopupOpen(true)}
                  isTokensLow={isTokensLow}
                  userDetails={userDetails}
                  showLowCreditsBar={showLowCreditsBar}
                  onDismissLowCredits={() => setShowLowCreditsBar(false)}
                  remainingTokens={remainingTokens}
                  formatTokens={formatTokens}
                  onNavigatePricing={() => navigate("/pricing")}
                />
              </div>
            ) : (
              <div className="relative flex-1 min-h-0 w-full flex flex-col bg-zinc-50 dark:bg-[#1d1d1c]">
                {renderWorkspaceOverlay()}
                {renderWorkspacePanel("code-editor-mobile")}
              </div>
            )}
          </div>
        </div>
      </div>

      <VersionHistoryPanel
        isOpen={isVersionPanelOpen}
        onClose={() => setIsVersionPanelOpen(false)}
        sessionId={sessionId}
        apiURL={apiURL}
        token={token}
        onRollbackSuccess={async () => {
          await fetchProject();
          setRefetch((prev) => !prev);
        }}
      />
    </>
  );
};

const WorkspacePage = () => {
  return (
    <WorkspaceNavProvider>
      <WorkspacePageContent />
    </WorkspaceNavProvider>
  );
};

export default WorkspacePage;
