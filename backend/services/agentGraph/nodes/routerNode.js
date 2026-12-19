const { z } = require("zod");
const {
  createOpenRouterLLM,
  FAST_TIER_MODEL,
  extractUsage,
} = require("../llmClient");

const RouterDecisionSchema = z.object({
  intent: z
    .enum([
      "new_app",
      "targeted_edit",
      "bug_fix",
      "web_clone",
      "question_only",
    ])
    .describe("Primary action needed for the user request"),
  targetFiles: z
    .array(z.string())
    .describe("Existing filenames likely affected (empty for new_app)"),
  reason: z.string().describe("1-sentence reason for this routing decision"),
});

async function routerNode(state, config) {
  const onStream = config?.configurable?.onStream;
  const { userPrompt, existingFiles, webScrapeData } = state;
  const fileNames = Object.keys(existingFiles || {});
  const lower = (userPrompt || "").toLowerCase();

  if (onStream) {
    onStream({
      type: "agent_phase",
      phase: "routing",
      message: "Analyzing request and deciding execution path...",
    });
  }

  // Deterministic fast-paths (0 tokens spent)
  if (webScrapeData) {
    return {
      intent: "web_clone",
      targetFiles: [],
      routerReason: "Scraped website data provided for cloning.",
    };
  }

  if (
    lower.includes("fix this compilation error") ||
    lower.includes("fix compilation error") ||
    (userPrompt.includes("File:") && userPrompt.includes("Line:"))
  ) {
    return {
      intent: "bug_fix",
      targetFiles: fileNames.filter((f) => userPrompt.includes(f)),
      routerReason: "Compilation or runtime error detected in prompt.",
    };
  }

  if (fileNames.length === 0) {
    return {
      intent: "new_app",
      targetFiles: [],
      routerReason: "No existing project files; generating new application.",
    };
  }

  // LLM-based structured decision for existing projects
  try {
    const llm = createOpenRouterLLM({
      model: FAST_TIER_MODEL,
      temperature: 0,
      streaming: false,
    }).withStructuredOutput(RouterDecisionSchema, { includeRaw: true });

    const res = await llm.invoke([
      {
        role: "system",
        content:
          "Classify the user's request for an existing React+Vite project. Choose targeted_edit for modifications/additions, bug_fix for errors, new_app only if user asks to start over/rebuild from scratch, or question_only if no code changes are requested.",
      },
      {
        role: "user",
        content: `Existing files: ${fileNames.join(", ")}\nUser request: "${userPrompt}"`,
      },
    ]);

    const parsed = res?.parsed || {};
    const usage = extractUsage(res?.raw);

    return {
      intent: parsed.intent || "targeted_edit",
      targetFiles: parsed.targetFiles || [],
      routerReason: parsed.reason || "Classified via router.",
      usage,
    };
  } catch (err) {
    console.warn("Router fallback triggered:", err.message);
    return {
      intent: "targeted_edit",
      targetFiles: [],
      routerReason: "Fallback to targeted_edit.",
    };
  }
}

module.exports = { routerNode };
