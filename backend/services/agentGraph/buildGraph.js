const { StateGraph, START, END, MemorySaver } = require("@langchain/langgraph");
const { AgentState } = require("./agentState");
const { routerNode } = require("./nodes/routerNode");
const { architectNode } = require("./nodes/architectNode");
const { codegenNode } = require("./nodes/codegenNode");
const { verifyNode } = require("./nodes/verifyNode");
const { fixerNode } = require("./nodes/fixerNode");
const { logUsageFromStream } = require("../TokenManagementService");

const checkpointer = new MemorySaver();

function routeAfterRouter(state) {
  if (state.intent === "new_app" || state.intent === "web_clone") {
    return "architect";
  }
  return "codegen";
}

function routeAfterVerify(state) {
  const hasErrors = state.buildErrors && state.buildErrors.length > 0;
  if (hasErrors && (state.retryCount || 0) < 2) {
    return "fixer";
  }
  return END;
}

const workflow = new StateGraph(AgentState)
  .addNode("router", routerNode)
  .addNode("architect", architectNode)
  .addNode("codegen", codegenNode)
  .addNode("verify", verifyNode)
  .addNode("fixer", fixerNode)
  .addEdge(START, "router")
  .addConditionalEdges("router", routeAfterRouter, {
    architect: "architect",
    codegen: "codegen",
  })
  .addEdge("architect", "codegen")
  .addEdge("codegen", "verify")
  .addConditionalEdges("verify", routeAfterVerify, {
    fixer: "fixer",
    [END]: END,
  })
  .addEdge("fixer", "verify");

const compiledGraph = workflow.compile({ checkpointer });

/**
 * Execute the LangGraph website builder agent with SSE streaming support.
 */
async function runBuilderAgent({
  userPrompt,
  project = null,
  conversationHistory = [],
  model = "anthropic/claude-sonnet-4.5",
  onStream = null,
  onFinal = null,
  webScrapeData = null,
  userId = null,
  sessionId = null,
  templateType = "frontend",
}) {
  const existingFiles = {};
  if (project && Array.isArray(project.files)) {
    for (const file of project.files) {
      if (file?.filename) {
        existingFiles[file.filename] = file.code || "";
      }
    }
  }

  const initialState = {
    sessionId: sessionId || "",
    userId: userId ? String(userId) : "",
    userPrompt,
    model,
    templateType,
    webScrapeData,
    conversationHistory: conversationHistory || [],
    existingFiles,
    modifiedFiles: {},
    buildErrors: [],
    retryCount: 0,
  };

  const finalState = await compiledGraph.invoke(initialState, {
    configurable: {
      thread_id: sessionId || `session-${Date.now()}`,
      onStream,
    },
  });

  // Merge existing files + modified files so partial edits preserve untouched files
  const mergedFiles = {
    ...existingFiles,
    ...(finalState.modifiedFiles || {}),
  };

  const streamResult = finalState.streamResult || {};
  const usageData = finalState.usage || {
    prompt_tokens: 0,
    completion_tokens: 0,
    total_tokens: 0,
    costUSD: 0,
  };

  const finalPayload = {
    response: streamResult.response || "",
    updates: streamResult.updates || [],
    projectTitle: streamResult.projectTitle || project?.projectTitle || "",
    explanation: streamResult.explanation || "",
    setupInstructions: streamResult.setupInstructions || "",
    files:
      finalState.intent === "question_only"
        ? existingFiles
        : mergedFiles,
    modifiedFiles: finalState.modifiedFiles || {},
    operationMode: finalState.intent || streamResult.operationMode || "generation",
    buildErrors: finalState.buildErrors || [],
    usage: usageData,
  };

  const INTENT_TO_REQUEST_TYPE = {
    new_app: "generation",
    targeted_edit: "iterative_update",
    bug_fix: "error_fix",
    web_clone: "web_clone",
    question_only: "chat",
  };

  // Log aggregated token usage across all graph nodes
  if (usageData.total_tokens > 0) {
    logUsageFromStream(usageData, {
      userId,
      model,
      projectId: project ? project._id || project.id : null,
      sessionId,
      requestType: INTENT_TO_REQUEST_TYPE[finalState.intent] || "other",
      endpoint: "LangGraphAgent",
      metadata: {
        intent: finalState.intent,
        retryCount: finalState.retryCount || 0,
        modifiedFileCount: Object.keys(finalState.modifiedFiles || {}).length,
      },
    });
  }

  if (onStream) {
    onStream({
      type: "done",
      data: finalPayload,
      usage: usageData,
    });
  }

  if (onFinal && typeof onFinal === "function") {
    await onFinal(finalPayload);
  }

  return finalPayload;
}

module.exports = {
  compiledGraph,
  runBuilderAgent,
};
