const { z } = require("zod");
const {
  createOpenRouterLLM,
  FAST_TIER_MODEL,
  extractUsage,
} = require("../llmClient");

const PlanSchema = z.object({
  summary: z.string().describe("1-2 sentence architecture summary"),
  files: z
    .array(z.string())
    .describe("List of files to create, e.g. App.jsx, index.css, components/Header.jsx"),
});

async function architectNode(state, config) {
  const onStream = config?.configurable?.onStream;

  if (onStream) {
    onStream({
      type: "agent_phase",
      phase: "architecting",
      message: "Designing component structure and file plan...",
    });
  }

  try {
    const llm = createOpenRouterLLM({
      model: FAST_TIER_MODEL,
      temperature: 0.1,
      streaming: false,
    }).withStructuredOutput(PlanSchema, { includeRaw: true });

    const res = await llm.invoke([
      {
        role: "system",
        content:
          "You are a software architect. Plan a clean, minimal React + Vite + Tailwind file list (max 6-8 files, root App.jsx, index.css, components/*.jsx, no src/ folder).",
      },
      {
        role: "user",
        content: `Create a file plan for: "${state.userPrompt}"`,
      },
    ]);

    const parsed = res?.parsed || {
      summary: "Modular React + Tailwind application.",
      files: ["App.jsx", "index.css"],
    };

    if (onStream) {
      onStream({
        type: "agent_plan",
        plan: parsed,
      });
    }

    return {
      plan: parsed,
      usage: extractUsage(res?.raw),
    };
  } catch (err) {
    console.warn("Architect fallback triggered:", err.message);
    return {
      plan: {
        summary: "Standard React + Vite + Tailwind layout.",
        files: ["App.jsx", "index.css"],
      },
    };
  }
}

module.exports = { architectNode };
