/**
 * PlanningService - Creates detailed execution plans based on reasoning analysis
 * This is the second step in the multi-step agent workflow
 */

const axios = require("axios");

/**
 * Creates a detailed execution plan from reasoning analysis
 * @param {Object} params
 * @param {Object} params.reasoning - Output from ReasoningEngine
 * @param {string} params.userPrompt - Original user request
 * @param {Object} params.project - Existing project (if any)
 * @param {string} params.model - AI model to use
 * @returns {Promise<Object>} Detailed execution plan
 */
async function createExecutionPlan({
  reasoning,
  userPrompt,
  project = null,
  model = "tngtech/deepseek-r1t2-chimera:free",
}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  const planningPrompt = buildPlanningPrompt({
    reasoning,
    userPrompt,
    existingFiles: project?.files || [],
  });

  const messages = [
    {
      role: "system",
      content:
        "You are an expert software architect creating detailed execution plans. Respond ONLY with valid JSON.",
    },
    {
      role: "user",
      content: planningPrompt,
    },
  ];

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model,
        messages: messages,
        temperature: 0.2, // Very low temperature for consistent planning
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
    const plan = JSON.parse(content);

    // Add metadata
    plan.metadata = {
      model: model,
      timestamp: new Date().toISOString(),
      tokensUsed: response.data.usage,
      reasoning: reasoning,
    };

    // Calculate estimates
    plan.estimates = calculateEstimates(plan);

    return plan;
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

  return `Create a detailed execution plan for this development task.

USER REQUEST: "${userPrompt}"

REASONING ANALYSIS:
${JSON.stringify(reasoning, null, 2)}

EXISTING PROJECT:
${existingFilesContext || "No existing files (new project)"}

Create a detailed execution plan with JSON in this EXACT format:
{
  "plan": {
    "totalSteps": 8,
    "projectStructure": {
      "rootFiles": ["index.js", "App.jsx", "index.css"],
      "components": ["Header.jsx", "Footer.jsx"],
      "contexts": ["AuthContext.jsx"],
      "hooks": ["useAuth.js"],
      "utils": [],
      "assets": []
    },
    "steps": [
      {
        "id": "step_1",
        "order": 1,
        "type": "setup|component|context|hook|styling|integration|validation",
        "action": "create_project_structure",
        "description": "Clear description of what this step does",
        "priority": "critical|high|medium|low",
        "dependencies": [],
        "files": {
          "create": ["index.js", "App.jsx"],
          "modify": [],
          "delete": []
        },
        "estimatedTokens": 500,
        "validationCriteria": [
          "File created successfully",
          "Imports are correct"
        ]
      }
    ]
  },
  "dependencies": {
    "graph": {
      "App.jsx": ["components/Header.jsx", "contexts/AuthContext.jsx"],
      "components/Header.jsx": ["react", "react-icons/fa"]
    }
  },
  "criticalPath": ["step_1", "step_2", "step_5"],
  "parallelizable": [["step_3", "step_4"], ["step_6", "step_7"]],
  "riskAssessment": {
    "high": ["Complex state management"],
    "medium": ["API integration"],
    "low": ["Basic styling"]
  }
}

IMPORTANT PLANNING RULES:
1. Break down into atomic, testable steps (5-15 steps typical)
2. Each step should have clear validation criteria
3. Order steps by dependency (no circular dependencies)
4. Identify which steps can run in parallel
5. Estimate tokens realistically (setup: 300-500, component: 500-1500, complex: 2000+)
6. Include file operations (create/modify/delete) for each step
7. Mark critical path steps
8. Identify risks and challenges
9. Keep steps focused and single-purpose
10. Consider existing files when planning modifications

CRITICAL FILE PLANNING RULES:
✅ FILES TO PLAN FOR:
- App.jsx (main component, root level, .jsx extension ONLY)
- index.js (entry point, root level, .js extension ONLY)
- index.css (styles, root level)
- components/*.jsx (all components with .jsx extension)
- hooks/*.js (custom hooks with .js extension)
- contexts/*.jsx (context providers with .jsx extension)
- utils/*.js (utility functions with .js extension)

❌ FILES TO NEVER PLAN FOR:
- tailwind.config.js (already exists)
- postcss.config.js (already exists)
- vite.config.js (already exists)
- package.json (already exists)
- App.css (use index.css instead)
- public/index.html (already exists)
- src/ folder files (use root-level structure)
- Duplicate files with different extensions (no App.js AND App.jsx)

FILE NAMING CONSISTENCY:
- Use ONLY App.jsx (never App.js)
- Use ONLY index.js (never main.jsx or index.jsx)
- Use ONLY index.css (never App.css or styles.css)
- Components always end in .jsx
- Hooks and utilities always end in .js
- No src/ folder in paths

Ensure all steps follow these file naming conventions and never plan to generate excluded files.`;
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
