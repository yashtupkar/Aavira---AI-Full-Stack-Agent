/**
 * PlanningService - Creates detailed execution plans based on reasoning analysis
 * This is the second step in the multi-step agent workflow
 */

const axios = require("axios");
const { DEFAULT_MODELS } = require("../../config/models");

/**
 * Creates a detailed execution plan from reasoning analysis
 * @param {Object} params
 * @param {Object} params.reasoning - Output from ReasoningEngine
 * @param {string} params.userPrompt - Original user request
 * @param {Object} params.project - Existing project (if any)
 * @param {string} params.model - AI model to use
 * @param {Function} [params.onStream] - Optional streaming callback
 * @returns {Promise<Object>} Detailed execution plan
 */
async function createExecutionPlan({
  reasoning,
  userPrompt,
  project = null,
  model = DEFAULT_MODELS.agentV2,
  onStream = null,
}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  const planningPrompt = buildPlanningPrompt({
    reasoning,
    userPrompt,
    existingFiles: project?.files || [],
  });

  try {
    const messages = [
      {
        role: "system",
        content:
          "You are an expert technical lead. Create a detailed, step-by-step development plan in NATURAL LANGUAGE based on the reasoning provided. Do NOT return JSON.",
      },
      {
        role: "user",
        content: planningPrompt,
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
          type: "planning_stream_start",
          message: "Streaming planning tokens...",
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
                type: "planning_chunk",
                content,
              });
            }
          } catch (e) {
            console.error("Planning stream parse error:", e.message);
          }
        }
      });

      response.data.on("end", () => {
        const plan = {
          raw: fullContent,
          type: "natural_language",
          metadata: {
            model: model,
            timestamp: new Date().toISOString(),
            tokensUsed: null,
            reasoning: reasoning,
          },
        };

        if (onStream) {
          onStream({
            type: "planning_stream_complete",
            planPreview: fullContent.substring(0, 200) + "...",
          });
        }

        resolve(plan);
      });

      response.data.on("error", (err) => {
        console.error("Planning stream error:", err.message);
        reject(err);
      });
    });
  } catch (error) {
    console.error("❌ PlanningService Error:", error.message);

    // Fallback to basic plan
    return getFallbackPlan(reasoning, userPrompt);
  }
}

/**
 * Builds the planning prompt
 */
function buildPlanningPrompt({ reasoning, userPrompt, existingFiles }) {
  const existingFilesContext =
    existingFiles.length > 0
      ? `\nExisting files: ${existingFiles.map((f) => f.filename).join(", ")}`
      : "";

return `You are an expert React and Supabase full-stack architect creating an execution plan.

USER REQUEST:
"${userPrompt}"

REASONING CONTEXT:
${reasoning.raw}

PROJECT STATE:
${existingFilesContext || "New project - no existing files"}

---

Generate a concise, actionable execution plan in natural paragraphs. No markdown, headers, or bullet points. Be direct and specific.

Start with your interpretation and defaults - if details are missing (name, colors, features, backend needs), state your sensible choices quickly. Describe what we're building - core purpose, key features, and tech approach. Mention React patterns, Supabase setup if needed, design system (colors as hex codes, Tailwind classes), and component libraries (shadcn, lucide-react). List files to create in a sentence like "I'll create HomePage.jsx for the main view, supabaseClient.js for backend config, authContext.jsx for auth state, and mockData.js for initial data." Give numbered implementation steps in execution order - foundation first (Supabase setup, data structures), then core components (name each with purpose), then integration and styling. Include specific technical details - exact colors, fonts, which hooks to use (useState, useEffect, custom), Supabase features (Auth, Database, Storage), and responsive considerations. Mention dependencies and order - what builds first, what depends on what. Keep everything compact but complete enough for direct code generation. Use exact file names and component names throughout.`;
}

/**
 * Fallback plan when API fails
 */
function getFallbackPlan(reasoning, userPrompt) {
  const isNewProject = reasoning.intent.operationType === "generation";

  const baseSteps = isNewProject
    ? [
        {
          id: "step_1",
          order: 1,
          type: "setup",
          action: "create_base_structure",
          description: "Create base project structure with entry point",
          priority: "critical",
          dependencies: [],
          files: {
            create: ["index.js", "App.jsx", "index.css"],
            modify: [],
            delete: [],
          },
          estimatedTokens: 800,
          validationCriteria: ["Files created", "Valid React structure"],
        },
        {
          id: "step_2",
          order: 2,
          type: "component",
          action: "create_main_components",
          description: "Create main UI components",
          priority: "high",
          dependencies: ["step_1"],
          files: {
            create: ["components/MainComponent.jsx"],
            modify: ["App.jsx"],
            delete: [],
          },
          estimatedTokens: 1200,
          validationCriteria: ["Components created", "Imports correct"],
        },
        {
          id: "step_3",
          order: 3,
          type: "styling",
          action: "add_styling",
          description: "Add styling and animations",
          priority: "medium",
          dependencies: ["step_2"],
          files: {
            create: [],
            modify: ["index.css", "App.jsx", "components/MainComponent.jsx"],
            delete: [],
          },
          estimatedTokens: 600,
          validationCriteria: ["Styling applied", "Responsive design"],
        },
      ]
    : [
        {
          id: "step_1",
          order: 1,
          type: "component",
          action: "enhance_existing",
          description: "Enhance existing components based on request",
          priority: "high",
          dependencies: [],
          files: {
            create: [],
            modify: reasoning.scope.modifyFiles,
            delete: [],
          },
          estimatedTokens: 1000,
          validationCriteria: ["Enhancements applied", "No breaking changes"],
        },
      ];

  return {
    plan: {
      totalSteps: baseSteps.length,
      projectStructure: {
        rootFiles: ["index.js", "App.jsx", "index.css"],
        components: reasoning.technicalApproach.components || [],
        contexts: [],
        hooks: [],
        utils: [],
        assets: [],
      },
      steps: baseSteps,
    },
    dependencies: {
      graph: {},
    },
    criticalPath: baseSteps.map((s) => s.id),
    parallelizable: [],
    riskAssessment: {
      high: [],
      medium: reasoning.challenges || [],
      low: [],
    },
    estimates: {
      totalTokens: baseSteps.reduce(
        (sum, s) => sum + (s.estimatedTokens || 0),
        0
      ),
      estimatedTime: "30s",
      estimatedTimeHuman: "30 seconds",
      averageTokensPerStep: Math.round(
        baseSteps.reduce((sum, s) => sum + (s.estimatedTokens || 0), 0) /
          baseSteps.length
      ),
    },
    metadata: {
      fallback: true,
      timestamp: new Date().toISOString(),
      reasoning: reasoning,
    },
  };
}

/**
 * Calculate plan estimates
 */
function calculateEstimates(plan) {
  const totalTokens = plan.plan.steps.reduce(
    (sum, step) => sum + (step.estimatedTokens || 0),
    0
  );

  // Rough estimate: 1000 tokens ≈ 3 seconds
  const estimatedSeconds = Math.ceil((totalTokens / 1000) * 3);

  return {
    totalTokens: totalTokens,
    estimatedTime: `${estimatedSeconds}s`,
    estimatedTimeHuman: formatDuration(estimatedSeconds),
    averageTokensPerStep: Math.round(totalTokens / plan.plan.totalSteps),
  };
}

/**
 * Format duration in human-readable format
 */
function formatDuration(seconds) {
  if (seconds < 60) {
    return `${seconds} seconds`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
}

/**
 * Validates a plan structure
 */
function validatePlan(plan) {
  const errors = [];

  if (!plan.plan || !plan.plan.steps || !Array.isArray(plan.plan.steps)) {
    errors.push("Plan must have a steps array");
  }

  if (plan.plan && plan.plan.steps) {
    // Check for circular dependencies
    const visited = new Set();
    const recursionStack = new Set();

    function hasCycle(stepId) {
      if (!visited.has(stepId)) {
        visited.add(stepId);
        recursionStack.add(stepId);

        const step = plan.plan.steps.find((s) => s.id === stepId);
        if (step && step.dependencies) {
          for (const dep of step.dependencies) {
            if (!visited.has(dep) && hasCycle(dep)) {
              return true;
            } else if (recursionStack.has(dep)) {
              return true;
            }
          }
        }
      }
      recursionStack.delete(stepId);
      return false;
    }

    for (const step of plan.plan.steps) {
      if (hasCycle(step.id)) {
        errors.push(`Circular dependency detected involving step ${step.id}`);
        break;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors: errors,
  };
}

module.exports = {
  createExecutionPlan,
  validatePlan,
  calculateEstimates,
};
