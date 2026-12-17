const {
  createOpenRouterLLM,
  FAST_TIER_MODEL,
  DEFAULT_CODE_MODEL,
  extractUsage,
} = require("../llmClient");
const { createStreamParser } = require("../streamParser");
const {
  BUILDER_SYSTEM_PROMPT,
  PATCH_SYSTEM_PROMPT,
  buildNewAppUserPrompt,
  buildTargetedEditUserPrompt,
  buildErrorFixUserPrompt,
  buildWebCloneUserPrompt,
} = require("../compactPrompts");

function trimHistory(history = []) {
  return history
    .slice(-4)
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({
      role: m.role,
      // Strip any accidental code fences from history to save tokens
      content: (m.content || "").replace(/```[\s\S]*?```/g, "[code]").slice(0, 600),
    }));
}

async function codegenNode(state, config) {
  const onStream = config?.configurable?.onStream;
  const {
    intent,
    userPrompt,
    model,
    templateType,
    existingFiles,
    targetFiles,
    plan,
    webScrapeData,
    conversationHistory,
  } = state;

  if (onStream) {
    onStream({
      type: "agent_phase",
      phase: "coding",
      message:
        intent === "question_only"
          ? "Answering your question..."
          : "Generating code...",
    });
  }

  // Handle pure Q&A without touching project files
  if (intent === "question_only") {
    const llm = createOpenRouterLLM({
      model: FAST_TIER_MODEL,
      temperature: 0.3,
      streaming: true,
    });

    const stream = await llm.stream([
      {
        role: "system",
        content:
          "Answer the user's question concisely about their React + Vite project. Do not output FILE_START markers.",
      },
      ...trimHistory(conversationHistory),
      { role: "user", content: userPrompt },
    ]);

    let fullText = "";
    let lastChunk = null;
    if (onStream) onStream({ type: "intro_start" });

    for await (const chunk of stream) {
      lastChunk = chunk;
      const text = typeof chunk.content === "string" ? chunk.content : "";
      if (text) {
        fullText += text;
        if (onStream) {
          onStream({
            type: "intro_chunk",
            chunk: text,
            totalLength: fullText.length,
          });
        }
      }
    }

    if (onStream) onStream({ type: "intro", content: fullText });

    return {
      modifiedFiles: {},
      streamResult: {
        response: fullText,
        updates: [],
        projectTitle: "",
        explanation: "",
        setupInstructions: "",
        files: {},
        operationMode: "question_only",
      },
      usage: extractUsage(lastChunk),
    };
  }

  // Select compact user prompt based on Router decision
  let taskPrompt = "";
  let opMode = "generation";

  if (intent === "bug_fix") {
    opMode = "error_fix";
    taskPrompt = buildErrorFixUserPrompt({
      errorText: userPrompt,
      existingFiles,
      failingFiles: targetFiles,
    });
  } else if (intent === "targeted_edit") {
    opMode = "iterative_update";
    taskPrompt = buildTargetedEditUserPrompt({
      userPrompt,
      existingFiles,
      targetFiles,
    });
  } else if (intent === "web_clone") {
    opMode = "web_clone";
    taskPrompt = buildWebCloneUserPrompt({ userPrompt, webScrapeData });
  } else {
    opMode = "generation";
    taskPrompt = buildNewAppUserPrompt({ userPrompt, plan, templateType });
  }

  const chosenModel =
    intent === "bug_fix" ? FAST_TIER_MODEL : model || DEFAULT_CODE_MODEL;

  const llm = createOpenRouterLLM({
    model: chosenModel,
    temperature: 0.2,
    streaming: true,
  });

  const usePatchPrompt = intent === "targeted_edit" || intent === "bug_fix";
  const parser = createStreamParser(onStream, opMode, existingFiles);
  const messages = [
    {
      role: "system",
      content: usePatchPrompt ? PATCH_SYSTEM_PROMPT : BUILDER_SYSTEM_PROMPT,
    },
    ...trimHistory(conversationHistory),
    { role: "user", content: taskPrompt },
  ];

  const stream = await llm.stream(messages);
  let lastChunk = null;

  for await (const chunk of stream) {
    lastChunk = chunk;
    const text = typeof chunk.content === "string" ? chunk.content : "";
    if (text) {
      parser.push(text);
    }
  }

  const parsedData = parser.finalize();

  return {
    modifiedFiles: parsedData.files || {},
    patchErrors: parsedData.patchErrors || [],
    streamResult: parsedData,
    usage: extractUsage(lastChunk),
  };
}

module.exports = { codegenNode };
