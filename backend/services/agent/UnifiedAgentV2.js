/**
 * UnifiedAgentV2 - Enhanced AI Agent with Multi-Step Reasoning
 * Orchestrates: Reasoning → Planning → Execution → Reflection
 */

const {
  analyzeIntent,
  isErrorFixRequest,
  isWebCloneRequest,
} = require("./ReasoningEngine");
const { createExecutionPlan, validatePlan } = require("./PlanningService");
const { executeStep, executePlan } = require("./ExecutionEngine");
const { reflectOnExecution } = require("./ReflectionService");
const { logUsageFromStream } = require("../TokenManagementService");
const { DEFAULT_MODELS } = require("../../config/models");

/**
 * Main unified agent function with multi-step workflow
 * @param {Object} params - Parameters object
 * @param {string} params.userPrompt - User's request
 * @param {Object} params.project - Project document from database
 * @param {Array} params.conversationHistory - Previous messages from chat
 * @param {string} params.model - AI model to use
 * @param {Function} params.onStream - Streaming callback function
 * @param {Object} params.webScrapeData - Web scraping data for web cloning mode
 * @param {string} params.templateType - Template type: 'frontend' or 'fullstack'
 * @param {string} params.userId - User ID for token tracking
 * @param {string} params.sessionId - Session ID
 * @returns {Promise<Object>} Complete generation result
 */
async function UnifiedAgentV2({
  userPrompt,
  project = null,
  conversationHistory = [],
  model = DEFAULT_MODELS.agentV2,
  onStream = null,
  webScrapeData = null,
  userId = null,
  sessionId = null,
  templateType = "frontend",
}) {
  const startTime = Date.now();
  let totalTokensUsed = 0;

  try {
    // Stream workflow start
    if (onStream) {
      onStream({
        type: "workflow_start",
        message: "Starting enhanced AI agent workflow...",
        timestamp: new Date().toISOString(),
      });
    }

    // ============================================
    // STEP 1: REASONING - Understand the Intent
    // ============================================
    if (onStream) {
      onStream({
        type: "reasoning_start",
        message: "Analyzing your request...",
      });
    }

    // Check for special cases first
    const isErrorFix = isErrorFixRequest(userPrompt);
    const isWebClone = isWebCloneRequest(userPrompt);

    let reasoning;
    if (isErrorFix) {
      // Handle error fixing with direct execution
      return await handleErrorFix({
        userPrompt,
        project,
        conversationHistory,
        model,
        onStream,
        userId,
        sessionId,
      });
    } else if (isWebClone && webScrapeData) {
      // Handle web cloning with special flow
      return await handleWebClone({
        userPrompt,
        webScrapeData,
        model,
        onStream,
        userId,
        sessionId,
      });
    } else {
      reasoning = await analyzeIntent({
        userPrompt,
        project,
        conversationHistory,
        model,
        onStream,
      });

      if (reasoning.metadata?.tokensUsed) {
        totalTokensUsed += reasoning.metadata.tokensUsed.total_tokens || 0;
      }
    }

    if (onStream) {
      onStream({
        type: "reasoning_complete",
        reasoning: reasoning,
        message: `✓ Understanding: ${reasoning.intent.projectType} (${reasoning.intent.complexity})`,
      });
    }

    // ============================================
    // STEP 2: PLANNING - Create Execution Plan
    // ============================================
    if (onStream) {
      onStream({
        type: "planning_start",
        message: "Creating detailed execution plan...",
      });
    }

    const plan = await createExecutionPlan({
      reasoning,
      userPrompt,
      project,
      model,
      onStream,
    });

    const hasStructuredSteps =
      plan &&
      plan.plan &&
      Array.isArray(plan.plan.steps) &&
      typeof plan.plan.totalSteps === "number";

    if (plan.metadata?.tokensUsed) {
      totalTokensUsed += plan.metadata.tokensUsed.total_tokens || 0;
    }

    // Validate plan
    let planValidation = { valid: true, errors: [] };
    if (hasStructuredSteps) {
      planValidation = validatePlan(plan);
      if (!planValidation.valid) {
        console.warn("⚠️ Plan validation warnings:", planValidation.errors);
      }
    }

    if (onStream) {
      onStream({
        type: "planning_complete",
        plan: plan,
        message: hasStructuredSteps
          ? `✓ Plan created: ${plan.plan.totalSteps} steps, ~${
              plan.estimates?.estimatedTime || "unknown time"
            }`
          : "✓ High-level execution plan created",
      });
    }

    // ============================================
    // STEP 3: EXECUTION - Execute Plan Step by Step
    // ============================================
    if (onStream) {
      onStream({
        type: "execution_start",
        message: hasStructuredSteps
          ? "Executing plan..."
          : "Generating codebase from high-level plan...",
        totalSteps: hasStructuredSteps ? plan.plan.totalSteps : 1,
      });
    }

    let executionResults = [];
    let allGeneratedFiles = {};

    if (hasStructuredSteps) {
      // Execute each step in order
      for (let i = 0; i < plan.plan.steps.length; i++) {
        const step = plan.plan.steps[i];

        const dependenciesMet = step.dependencies.every((depId) =>
          executionResults.some((r) => r.stepId === depId && r.success)
        );

        if (!dependenciesMet) {
          console.warn(`⚠️ Skipping step ${step.id} - dependencies not met`);
          continue;
        }

        try {
          const stepResult = await executeStep({
            step,
            plan,
            reasoning,
            userPrompt,
            project,
            allPreviousSteps: executionResults,
            onStream,
            model,
          });

          executionResults.push({
            ...stepResult,
            description: step.description,
          });

          Object.assign(allGeneratedFiles, stepResult.files);

          if (stepResult.tokensUsed) {
            totalTokensUsed += stepResult.tokensUsed.total_tokens || 0;
          }
        } catch (error) {
          console.error(`❌ Error executing step ${step.id}:`, error.message);

          if (onStream) {
            onStream({
              type: "step_error",
              stepId: step.id,
              error: error.message,
              canContinue: step.priority !== "critical",
            });
          }

          if (step.priority === "critical") {
            throw new Error(
              `Critical step ${step.id} failed: ${error.message}`
            );
          }

          executionResults.push({
            stepId: step.id,
            success: false,
            error: error.message,
            files: {},
          });
        }
      }
    } else {
      const execution = await executePlan({
        plan,
        reasoning,
        userPrompt,
        project,
        onStream,
        model,
      });

      allGeneratedFiles = execution.files || {};
      executionResults = [
        {
          stepId: "full_plan_execution",
          success: true,
          description: "Executed natural language plan in a single pass",
          files: allGeneratedFiles,
        },
      ];
    }

    if (onStream) {
      onStream({
        type: "execution_complete",
        message: `✓ Generated ${Object.keys(allGeneratedFiles).length} files`,
        filesGenerated: Object.keys(allGeneratedFiles).length,
      });
    }

    // ============================================
    // STEP 4: REFLECTION - Review and Validate
    // ============================================
    if (onStream) {
      onStream({
        type: "reflection_start",
        message: "Reviewing generated code...",
      });
    }

    const reflection = await reflectOnExecution({
      executionResults,
      plan,
      reasoning,
      userPrompt,
      model,
      onStream,
    });

    if (reflection.metadata?.tokensUsed) {
      totalTokensUsed += reflection.metadata.tokensUsed.total_tokens || 0;
    }

    if (onStream) {
      onStream({
        type: "reflection_complete",
        reflection: reflection,
        message: `✓ Quality Score: ${reflection.qualityScore.overall}/100`,
      });
    }

    // ============================================
    // FINALIZATION - Prepare Response
    // ============================================
    const endTime = Date.now();
    const totalTime = Math.round((endTime - startTime) / 1000);

    const totalSteps =
      hasStructuredSteps && plan.plan
        ? plan.plan.totalSteps
        : executionResults.length;

    const finalResult = {
      // Core output
      files: allGeneratedFiles,
      projectTitle:
        (reasoning.intent && reasoning.intent.domain) || "Generated Project",
      explanation: formatExplanation(reasoning, plan, reflection),
      setupInstructions: "npm install && npm run dev",

      // Workflow data
      workflow: {
        reasoning: reasoning,
        plan: plan,
        execution: {
          steps: executionResults,
          successfulSteps: executionResults.filter((r) => r.success).length,
          totalSteps: totalSteps,
        },
        reflection: reflection,
      },

      // Metadata
      metadata: {
        model: model,
        totalTokens: totalTokensUsed,
        executionTime: totalTime,
        filesGenerated: Object.keys(allGeneratedFiles).length,
        qualityScore: reflection.qualityScore
          ? reflection.qualityScore.overall
          : null,
        timestamp: new Date().toISOString(),
      },

      // Legacy format support
      response: reasoning.userFriendlyExplanation,
      updates: generateUpdatesList(plan, executionResults),
      operationMode:
        (reasoning.intent && reasoning.intent.operationType) ||
        (project ? "enhancement" : "generation"),
    };

    // Log token usage
    if (userId && sessionId) {
      await logUsageFromStream(
        { total_tokens: totalTokensUsed },
        {
          userId: userId,
          model: model,
          projectId: project?._id || project?.id,
          sessionId: sessionId,
          requestType:
            (reasoning.intent && reasoning.intent.operationType) ||
            (project ? "enhancement" : "generation"),
          endpoint: "UnifiedAgentV2",
          metadata: {
            steps: totalSteps,
            filesGenerated: Object.keys(allGeneratedFiles).length,
            qualityScore: reflection.qualityScore
              ? reflection.qualityScore.overall
              : null,
          },
        }
      );
    }

    if (onStream) {
      onStream({
        type: "workflow_complete",
        message: `✅ Complete! Generated ${
          Object.keys(allGeneratedFiles).length
        } files in ${totalTime}s`,
        result: finalResult,
      });
    }

    return finalResult;
  } catch (error) {
    console.error("❌ UnifiedAgentV2 Error:", error.message);

    if (onStream) {
      onStream({
        type: "workflow_error",
        error: error.message,
        stack: error.stack,
      });
    }

    throw error;
  }
}

/**
 * Handle error fix requests (fast path)
 */
async function handleErrorFix({
  userPrompt,
  project,
  conversationHistory,
  model,
  onStream,
  userId,
  sessionId,
}) {
  // Use legacy UnifiedAgent for error fixes (simpler, faster)
  const UnifiedAgentV1 = require("../UnifiedAgentService");

  return await UnifiedAgentV1({
    userPrompt,
    project,
    conversationHistory,
    model,
    onStream,
    userId,
    sessionId,
    templateType: "frontend",
  });
}

/**
 * Handle web clone requests (special flow)
 */
async function handleWebClone({
  userPrompt,
  webScrapeData,
  model,
  onStream,
  userId,
  sessionId,
}) {
  // Use legacy UnifiedAgent for web cloning (specialized)
  const UnifiedAgentV1 = require("../UnifiedAgentService");

  return await UnifiedAgentV1({
    userPrompt,
    project: null,
    conversationHistory: [],
    model,
    onStream,
    webScrapeData,
    userId,
    sessionId,
    templateType: "frontend",
  });
}

/**
 * Format explanation with reasoning and reflection insights
 */
function formatExplanation(reasoning, plan, reflection) {
  const userExplanation =
    reasoning.userFriendlyExplanation ||
    reasoning.analysis ||
    "This project was generated based on your request.";

  const technicalApproach = reasoning.technicalApproach || {};
  const framework = technicalApproach.framework || "React";
  const styling = technicalApproach.styling || "TailwindCSS";
  const complexity =
    (reasoning.intent && reasoning.intent.complexity) || "moderate";

  const totalSteps =
    plan && plan.plan && typeof plan.plan.totalSteps === "number"
      ? plan.plan.totalSteps
      : 1;

  const qualityScore =
    reflection &&
    reflection.qualityScore &&
    typeof reflection.qualityScore.overall === "number"
      ? reflection.qualityScore.overall
      : null;

  const strengths =
    reflection &&
    reflection.codeAnalysis &&
    Array.isArray(reflection.codeAnalysis.strengths)
      ? reflection.codeAnalysis.strengths.join(", ")
      : "";

  const weaknessesArray =
    reflection &&
    reflection.codeAnalysis &&
    Array.isArray(reflection.codeAnalysis.weaknesses)
      ? reflection.codeAnalysis.weaknesses
      : [];

  const weaknessesLine =
    weaknessesArray.length > 0
      ? `- **Areas for Improvement**: ${weaknessesArray.join(", ")}`
      : "";

  const components =
    technicalApproach && Array.isArray(technicalApproach.components)
      ? technicalApproach.components
      : [];

  const keyFeaturesSection =
    components.length > 0
      ? `\n### Key Features\n${components.map((c) => `- ${c}`).join("\n")}`
      : "";

  const qualitySection =
    qualityScore !== null
      ? `\n### Quality Assessment
- **Overall Score**: ${qualityScore}/100
- **Strengths**: ${strengths || "Not specified"}
${weaknessesLine}`
      : "";

  return `## Project Overview

${userExplanation}

### Technical Approach
- **Framework**: ${framework}
- **Styling**: ${styling}
- **Complexity**: ${complexity}
- **Plan Steps**: ${totalSteps}
${qualitySection}${keyFeaturesSection}`;
}

/**
 * Generate updates list from plan and execution
 */
function generateUpdatesList(plan, executionResults) {
  const updates = [];

  executionResults.forEach((result) => {
    Object.keys(result.files).forEach((filename) => {
      updates.push({
        operation: "creating",
        file: filename,
      });
    });
  });

  return updates;
}

module.exports = UnifiedAgentV2;
