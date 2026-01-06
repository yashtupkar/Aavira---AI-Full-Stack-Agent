/**
 * ReasoningEngine - Analyzes user intent and creates a technical understanding
 * This is the first step in the multi-step agent workflow
 */

const axios = require("axios");

/**
 * Analyzes user prompt to understand intent, complexity, and technical requirements
 * @param {Object} params
 * @param {string} params.userPrompt - User's request
 * @param {Object} params.project - Existing project (if any)
 * @param {Array} params.conversationHistory - Previous conversation
 * @param {string} params.model - AI model to use
 * @returns {Promise<Object>} Reasoning result with intent analysis
 */
async function analyzeIntent({
  userPrompt,
  project = null,
  conversationHistory = [],
  model = "tngtech/deepseek-r1t2-chimera:free",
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

  const messages = [
    {
      role: "system",
      content:
        "You are an expert software architect analyzing user requirements. Respond ONLY with valid JSON.",
    },
    {
      role: "user",
      content: reasoningPrompt,
    },
  ];

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model,
        messages: messages,
        temperature: 0.3, // Lower temperature for more consistent reasoning
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex",
          "Content-Type": "application/json",
        },
      }
    );

    const content = response.data.choices[0].message.content;
    const reasoning = JSON.parse(content);

    // Enhance with metadata
    reasoning.metadata = {
      model: model,
      timestamp: new Date().toISOString(),
      tokensUsed: response.data.usage,
    };

    return reasoning;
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

  return `Analyze this user request and provide a structured technical understanding.

USER REQUEST: "${userPrompt}"

CONTEXT:
- Is New Project: ${isNewProject}
- Has Previous Conversation: ${hasConversation}
- Existing Files: ${existingFiles.length}${existingFilesContext}

Analyze and respond with JSON in this EXACT format:
{
  "intent": {
    "operationType": "generation|enhancement|feature_addition|bug_fix|refactor|style_update",
    "projectType": "landing_page|crud_app|dashboard|portfolio|ecommerce|blog|other",
    "domain": "brief description of the domain/purpose",
    "complexity": "simple|moderate|complex|enterprise"
  },
  "requirements": {
    "authentication": true|false,
    "database": "none|supabase|localstorage|api",
    "routing": true|false,
    "stateManagement": "useState|context|zustand|none",
    "apiIntegration": true|false,
    "fileUpload": true|false,
    "realtime": true|false,
    "animations": true|false,
    "responsiveDesign": true|false
  },
  "technicalApproach": {
    "framework": "React",
    "styling": "TailwindCSS",
    "components": ["list", "of", "key", "components", "needed"],
    "hooks": ["useState", "useEffect", "custom hooks if needed"],
    "externalLibraries": ["framer-motion", "react-icons", "etc"],
    "dataFlow": "description of data flow pattern"
  },
  "scope": {
    "newFiles": ["list", "of", "files", "to", "create"],
    "modifyFiles": ["list", "of", "files", "to", "modify"],
    "deleteFiles": ["list", "of", "files", "to", "delete"],
    "estimatedFiles": 5,
    "estimatedComplexity": "simple|moderate|complex"
  },
  "challenges": [
    "potential challenge 1",
    "potential challenge 2"
  ],
  "recommendations": [
    "recommendation 1",
    "recommendation 2"
  ],
  "userFriendlyExplanation": "A brief, friendly explanation of what will be built (2-3 sentences)"
}

Important:
- Be precise and specific
- Consider the existing project state
- Identify real technical requirements
- Be realistic about complexity
- Think about dependencies and integration points`;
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
