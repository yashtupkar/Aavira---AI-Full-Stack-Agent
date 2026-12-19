const {
  createOpenRouterLLM,
  FAST_TIER_MODEL,
  extractUsage,
} = require("../llmClient");
const { createStreamParser } = require("../streamParser");
const {
  BUILDER_SYSTEM_PROMPT,
  PATCH_SYSTEM_PROMPT,
  buildErrorFixUserPrompt,
} = require("../compactPrompts");

async function fixerNode(state, config) {
  const onStream = config?.configurable?.onStream;
  const { existingFiles, modifiedFiles, buildErrors, retryCount, userPrompt, model } = state;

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
  const hasPatchError =
    /Could not find matching code block|No valid .* blocks|Cannot apply PATCH_START/i.test(
      errorText
    );

  const basePrompt = buildErrorFixUserPrompt({
    errorText,
    existingFiles: mergedFiles,
    failingFiles,
  });

  const prompt = hasPatchError
    ? `ORIGINAL USER REQUEST:\n${userPrompt || "Apply the requested edits."}\n\n${basePrompt}\n\nIMPORTANT: A previous SEARCH/REPLACE patch failed to match. Do NOT use PATCH_START for the failing file(s). Instead, output the complete updated file(s) with the user's requested changes applied using FILE_START: <filename> and FILE_END: <filename>.`
    : basePrompt;

  const primaryModel = model || FAST_TIER_MODEL;
  const parser = createStreamParser(onStream, "error_fix", mergedFiles);
  const messages = [
    {
      role: "system",
      content: hasPatchError ? BUILDER_SYSTEM_PROMPT : PATCH_SYSTEM_PROMPT,
    },
    { role: "user", content: prompt },
  ];

  let lastChunk = null;
  try {
    const llm = createOpenRouterLLM({
      model: primaryModel,
      temperature: 0.1,
      streaming: true,
    });
    const stream = await llm.stream(messages);
    for await (const chunk of stream) {
      lastChunk = chunk;
      const text = typeof chunk.content === "string" ? chunk.content : "";
      if (text) parser.push(text);
    }
  } catch (err) {
    if (primaryModel !== FAST_TIER_MODEL) {
      const fallbackLlm = createOpenRouterLLM({
        model: FAST_TIER_MODEL,
        temperature: 0.1,
        streaming: true,
      });
      const fallbackStream = await fallbackLlm.stream(messages);
      for await (const chunk of fallbackStream) {
        lastChunk = chunk;
        const text = typeof chunk.content === "string" ? chunk.content : "";
        if (text) parser.push(text);
      }
    } else {
      throw err;
    }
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
