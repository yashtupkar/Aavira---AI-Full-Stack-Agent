/**
 * ReasoningEngine - Analyzes user intent and creates a technical understanding
 * This is the first step in the multi-step agent workflow
 */

const axios = require("axios");
const { DEFAULT_MODELS } = require("../../config/models");

/**
 * Analyzes user prompt to understand intent, complexity, and technical requirements
 * @param {Object} params
 * @param {string} params.userPrompt - User's request
 * @param {Object} params.project - Existing project (if any)
 * @param {Array} params.conversationHistory - Previous conversation
 * @param {string} params.model - AI model to use
 * @param {Function} [params.onStream] - Optional streaming callback
 * @returns {Promise<Object>} Reasoning result with intent analysis
 */
async function analyzeIntent({
  userPrompt,
  project = null,
  conversationHistory = [],
  model = DEFAULT_MODELS.agentV2,
  onStream = null,
}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  // Check if this is a new project or enhancement
  const isNewProject = !project || !project.files || project.files.length === 0;
  const hasConversation = conversationHistory && conversationHistory.length > 0;

  // Build reasoning prompt
  const reasoningPrompt = buildReasoningPrompt({
    userPrompt,
    isNewProject,
    hasConversation,
    existingFiles: project?.files || [],
  });

  try {
    const messages = [
      {
        role: "system",
        content:
          "You are an expert software architect. Think deeply about the user's request. First, provide a 'THOUGHTING PROCESS' section where you analyze the problem, constraints, and requirements in detail. Then, provide a 'TECHNICAL ANALYSIS' section with your findings. Do NOT return JSON. Return natural language text.",
      },
      {
        role: "user",
        content: reasoningPrompt,
      },
    ];

    const response = await axios.post(
      API_URL,
      {
        model: model,
        messages: messages,
        temperature: 0.3,
        stream: true,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex",
          "Content-Type": "application/json",
        },
        responseType: "stream",
      }
    );

    return await new Promise((resolve, reject) => {
      let buffer = "";
      let fullContent = "";

      if (onStream) {
        onStream({
          type: "reasoning_stream_start",
          message: "Streaming reasoning tokens...",
        });
      }

      response.data.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || "";
            if (!content) continue;

            fullContent += content;

            if (onStream) {
              onStream({
                type: "reasoning_chunk",
                content,
              });
            }
          } catch (e) {
            console.error("Reasoning stream parse error:", e.message);
          }
        }
      });

      response.data.on("end", () => {
        const thoughtProcessMatch = fullContent.match(
          /THOUGHTING PROCESS:([\s\S]*?)(?=TECHNICAL ANALYSIS:|$)/i
        );
        const thoughtProcess = thoughtProcessMatch
          ? thoughtProcessMatch[1].trim()
          : "";

        const analysisMatch = fullContent.match(
          /TECHNICAL ANALYSIS:([\s\S]*)/i
        );
        const analysis = analysisMatch ? analysisMatch[1].trim() : fullContent;

        const reasoning = {
          raw: fullContent,
          thoughtProcess,
          analysis,
          userFriendlyExplanation: analysis.substring(0, 200) + "...",
          intent: {
            complexity: "determined by analysis",
            projectType: "determined by analysis",
          },
        };

        reasoning.metadata = {
          model,
          timestamp: new Date().toISOString(),
          tokensUsed: null,
        };

        if (onStream) {
          onStream({
            type: "reasoning_stream_complete",
            reasoningPreview: reasoning.userFriendlyExplanation,
          });
        }

        resolve(reasoning);
      });

      response.data.on("error", (err) => {
        console.error("Reasoning stream error:", err.message);
        reject(err);
      });
    });
  } catch (error) {
    console.error("❌ ReasoningEngine Error:", error.message);

    // Fallback to basic reasoning if API fails
    return getFallbackReasoning(userPrompt, isNewProject);
  }
}

/**
 * Builds the reasoning prompt
 */
function buildReasoningPrompt({
  userPrompt,
  isNewProject,
  hasConversation,
  existingFiles,
}) {
  const existingFilesContext =
    existingFiles.length > 0
      ? `\nExisting files in project: ${existingFiles
          .map((f) => f.filename)
          .join(", ")}`
      : "";

return `You are an expert React and Supabase full-stack architect analyzing a development request. Provide concise, focused reasoning.

USER REQUEST: "${userPrompt}"

CONTEXT:
- Is New Project: ${isNewProject}
- Has Previous Conversation: ${hasConversation}
- Existing Files: ${existingFiles.length}${existingFilesContext}

---

Provide compact technical analysis in natural flowing paragraphs. No markdown, headers, or bullet points. Keep it concise but comprehensive.

Quickly interpret the request - what type of app or feature, what's the core goal. If vague, state your best interpretation based on React/Supabase patterns. Then briefly reason through technical decisions - which React patterns (hooks, context, composition), whether to use Supabase (auth, database, storage, realtime) or start with mock data, component structure, and state management approach. Mention key tech choices - React Router if needed, shadcn/ui components, Tailwind styling, any special libraries. Consider design approach and whether backend integration is needed upfront or can come later. Identify your main assumptions about naming, features, colors, or scope. Keep each thought direct and purposeful - no repetition or over-explanation.`;
}

/**
 * Fallback reasoning when API fails
 */
function getFallbackReasoning(userPrompt, isNewProject) {
  return {
    intent: {
      operationType: isNewProject ? "generation" : "enhancement",
      projectType: "other",
      domain: "User requested application",
      complexity: "moderate",
    },
    requirements: {
      authentication: false,
      database: "none",
      routing: false,
      stateManagement: "useState",
      apiIntegration: false,
      fileUpload: false,
      realtime: false,
      animations: true,
      responsiveDesign: true,
    },
    technicalApproach: {
      framework: "React",
      styling: "TailwindCSS",
      components: ["App", "UI Components"],
      hooks: ["useState", "useEffect"],
      externalLibraries: ["react-icons"],
      dataFlow: "Component state management",
    },
    scope: {
      newFiles: ["App.jsx", "index.js", "index.css"],
      modifyFiles: [],
      deleteFiles: [],
      estimatedFiles: 3,
      estimatedComplexity: "simple",
    },
    challenges: [],
    recommendations: ["Use modern React patterns", "Ensure responsive design"],
    userFriendlyExplanation:
      "I'll build a React application based on your requirements.",
    metadata: {
      fallback: true,
      timestamp: new Date().toISOString(),
    },
  };
}

/**
 * Detects if this is an error fix request
 */
function isErrorFixRequest(userPrompt) {
  const errorKeywords = [
    "fix this compilation error",
    "fix compilation error",
    "fix error",
    "fix bug",
    "not working",
    "error:",
    "line:",
  ];

  const prompt = userPrompt.toLowerCase();
  return errorKeywords.some((keyword) => prompt.includes(keyword));
}

/**
 * Detects if this is a web cloning request
 */
function isWebCloneRequest(userPrompt) {
  const cloneKeywords = [
    "clone this website",
    "clone website",
    "replicate this site",
    "copy this website",
    "recreate this site",
  ];

  const prompt = userPrompt.toLowerCase();
  return cloneKeywords.some((keyword) => prompt.includes(keyword));
}

module.exports = {
  analyzeIntent,
  isErrorFixRequest,
  isWebCloneRequest,
};
