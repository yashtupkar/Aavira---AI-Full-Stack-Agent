const {
  createOpenRouterLLM,
  FAST_TIER_MODEL,
  extractUsage,
} = require("../llmClient");
const { createStreamParser } = require("../streamParser");
const {
  PATCH_SYSTEM_PROMPT,
  buildErrorFixUserPrompt,
} = require("../compactPrompts");

async function fixerNode(state, config) {
  const onStream = config?.configurable?.onStream;
  const { existingFiles, modifiedFiles, buildErrors, retryCount } = state;

  if (onStream) {
    onStream({
      type: "agent_phase",
      phase: "fixing",
      message: `Auto-fixing ${buildErrors.length} verification issue(s) (attempt ${retryCount + 1})...`,
    });
  }

  const mergedFiles = {
    ...(existingFiles || {}),
    ...(modifiedFiles || {}),
  };

  const failingFiles = [];
  for (const err of buildErrors) {
    const m = err.match(/File:\s*([^\s-]+)/);
    if (m && m[1]) failingFiles.push(m[1]);
  }

  const errorText = buildErrors.join("\n");
  const prompt = buildErrorFixUserPrompt({
    errorText,
    existingFiles: mergedFiles,
    failingFiles,
  });

  const llm = createOpenRouterLLM({
    model: FAST_TIER_MODEL,
    temperature: 0.1,
    streaming: true,
  });

  const parser = createStreamParser(onStream, "error_fix", mergedFiles);
  const stream = await llm.stream([
    { role: "system", content: PATCH_SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ]);

  let lastChunk = null;
  for await (const chunk of stream) {
    lastChunk = chunk;
    const text = typeof chunk.content === "string" ? chunk.content : "";
    if (text) parser.push(text);
  }

  const parsedData = parser.finalize();

  return {
    modifiedFiles: parsedData.files || {},
    patchErrors: parsedData.patchErrors || [],
    streamResult: parsedData,
    retryCount: (retryCount || 0) + 1,
    usage: extractUsage(lastChunk),
  };
}

module.exports = { fixerNode };
