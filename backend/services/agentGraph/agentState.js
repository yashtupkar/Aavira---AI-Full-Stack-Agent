const { Annotation } = require("@langchain/langgraph");

/**
 * LangGraph State Definition for the Website Builder Agent.
 * Non-serializable callbacks (like `onStream`) are passed via LangGraph
 * `config.configurable` rather than stored in state.
 */
const AgentState = Annotation.Root({
  sessionId: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),
  userId: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),
  userPrompt: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),
  model: Annotation({
    reducer: (_, next) => next,
    default: () => "anthropic/claude-sonnet-4.5",
  }),
  templateType: Annotation({
    reducer: (_, next) => next,
    default: () => "frontend",
  }),
  webScrapeData: Annotation({
    reducer: (_, next) => next,
    default: () => null,
  }),
  conversationHistory: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  existingFiles: Annotation({
    reducer: (prev, next) => ({ ...prev, ...next }),
    default: () => ({}),
  }),

  // Router decision outputs
  intent: Annotation({
    reducer: (_, next) => next,
    default: () => "new_app", // new_app | targeted_edit | bug_fix | web_clone | question_only
  }),
  targetFiles: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  routerReason: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),

  // Architect plan
  plan: Annotation({
    reducer: (_, next) => next,
    default: () => null,
  }),

  // Codegen / Fixer outputs (only files touched in this run)
  modifiedFiles: Annotation({
    reducer: (prev, next) => ({ ...prev, ...next }),
    default: () => ({}),
  }),
  streamResult: Annotation({
    reducer: (prev, next) => {
      const mergedUpdates = [...(prev?.updates || [])];
      for (const u of next?.updates || []) {
        if (u?.file && !mergedUpdates.some((m) => m.file === u.file)) {
          mergedUpdates.push(u);
        }
      }
      return {
        ...prev,
        ...next,
        response: next?.response || prev?.response || "",
        projectTitle: next?.projectTitle || prev?.projectTitle || "",
        explanation: next?.explanation || prev?.explanation || "",
        setupInstructions:
          next?.setupInstructions || prev?.setupInstructions || "",
        files: { ...(prev?.files || {}), ...(next?.files || {}) },
        updates: mergedUpdates,
      };
    },
    default: () => ({
      response: "",
      updates: [],
      projectTitle: "",
      explanation: "",
      setupInstructions: "",
      files: {},
      operationMode: "generation",
    }),
  }),

  // Build verification & self-healing loop
  patchErrors: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  buildErrors: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  retryCount: Annotation({
    reducer: (_, next) => next,
    default: () => 0,
  }),

  // Aggregated token usage across all graph nodes
  usage: Annotation({
    reducer: (prev, next) => ({
      prompt_tokens: (prev?.prompt_tokens || 0) + (next?.prompt_tokens || 0),
      completion_tokens:
        (prev?.completion_tokens || 0) + (next?.completion_tokens || 0),
      total_tokens: (prev?.total_tokens || 0) + (next?.total_tokens || 0),
      costUSD: (prev?.costUSD || 0) + (next?.costUSD || 0),
    }),
    default: () => ({
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
      costUSD: 0,
    }),
  }),
});

module.exports = { AgentState };
