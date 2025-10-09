import { Brain, Clock, Loader2, Sparkles, Zap } from "lucide-react";
import React, { useEffect, useState, useCallback, useMemo } from "react";

const WorkspaceAgentIndicator = ({
  sessionId,
  agentStatus: propAgentStatus,
}) => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiURL = import.meta.env.VITE_BASE_URL;

  // Memoized status configurations
  const statusConfigs = useMemo(
    () => ({
      idle: {
        color: "text-blue-500 dark:text-blue-400",
        icon: Sparkles,
        animation: "animate-pulse",
        message: "Agent is running...",
      },
      thinking: {
        color: "text-purple-500 dark:text-purple-400",
        icon: Brain,
        animation: "animate-bounce",
        message: "Analyzing your request...",
      },
      generating: {
        color: "text-green-500 dark:text-green-400",
        icon: Loader2,
        animation: "animate-spin",
        message: "Crafting response...",
      },
      waiting: {
        color: "text-amber-500 dark:text-amber-400",
        icon: Clock,
        animation: "animate-ping",
        message: "Agent is waiting for input...",
      },
      waitingForResponse: {
        color: "text-amber-500 dark:text-amber-400",
        icon: Clock,
        animation: "animate-ping",
        message: "Agent is waiting for response...",
      },
      preparing: {
        color: "text-cyan-500 dark:text-cyan-400",
        icon: Zap,
        animation: "animate-pulse",
        message: "Agent is Ready to proceed...",
      },
    }),
    []
  );

  // Map flow stages to agent status
  const getAgentStatusFromStage = useCallback((stage, sessionData) => {
    const stageMap = {
      welcome: "idle",
      generating: "generating",
      gathering: sessionData?.isGenerating
        ? "generating"
        : "waitingForResponse",
      analyzing: "thinking",
      enhancing: "preparing",
    };
    return stageMap[stage] || "idle";
  }, []);

  const fetchSession = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${apiURL}/api/session/${sessionId}`);

      if (!response.ok) {
        console.log(`Session not found: ${response.status}`);
        setSession(null);
        return;
      }

      const data = await response.json();
      console.log("Fetched session data:", data);
      setSession(data);
    } catch (err) {
      console.error("Error fetching session:", err);
      setSession(null);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, [apiURL, sessionId]);

  useEffect(() => {
    if (sessionId && !propAgentStatus) {
      fetchSession();
    } else if (!sessionId && !propAgentStatus) {
      setLoading(false);
    }
  }, [sessionId, propAgentStatus, fetchSession]);

  // Determine agent status: use prop if provided, otherwise derive from session
  const agentStatus = useMemo(() => {
    if (propAgentStatus) return propAgentStatus;
    if (!session?.flowState?.stage) return "idle";
    return getAgentStatusFromStage(session.flowState.stage, session);
  }, [propAgentStatus, session, getAgentStatusFromStage]);

  // Get status configuration
  const statusConfig = useMemo(() => {
    return statusConfigs[agentStatus] || statusConfigs.idle;
  }, [agentStatus, statusConfigs]);

  // Check if we should show the indicator
  const shouldShowIndicator = useMemo(() => {
    // Always show if agentStatus prop is provided
    if (propAgentStatus) return true;

    // For session-based, show if no session (idle) or session in allowed stages
    if (!session?.flowState?.stage) return true;

    const allowedStages = [
      "welcome",
      "generating",
      "gathering",
      "analyzing",
      "enhancing",
    ];
    return allowedStages.includes(session.flowState.stage);
  }, [propAgentStatus, session]);

  const StatusIcon = statusConfig.icon;

  // Loading state (only when using sessionId)
  if (loading && !propAgentStatus) {
    return (
      <div className="w-full p-3">
        <div className="flex items-center gap-2 justify-center text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Loading session...</span>
        </div>
      </div>
    );
  }

  // Don't render if we shouldn't show indicator
  if (!shouldShowIndicator) {
    return null;
  }

  const showLoadingDots = ["thinking", "generating", "preparing"].includes(
    agentStatus
  );

  return (
    <div className="w-full p-3">
      <div className="flex items-center gap-2 justify-center">
        <div className={`${statusConfig.color} ${statusConfig.animation}`}>
          <StatusIcon className="w-4 h-4" />
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${statusConfig.color}`}>
            {statusConfig.message}
          </span>

          {showLoadingDots && (
            <div className="flex gap-1">
              {[0, 150, 300].map((delay) => (
                <div
                  key={delay}
                  className={`w-1 h-1 rounded-full ${statusConfig.color} animate-bounce`}
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {agentStatus === "generating" && (
        <div className="mt-2 flex justify-center">
          <div className="flex gap-1">
            {[0, 200, 400, 600].map((delay) => (
              <div
                key={delay}
                className={`w-1 h-1 rounded-full ${statusConfig.color} animate-pulse`}
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspaceAgentIndicator;
