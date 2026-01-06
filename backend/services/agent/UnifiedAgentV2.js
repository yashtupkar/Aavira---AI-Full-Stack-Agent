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
const { executeStep } = require("./ExecutionEngine");
const { reflectOnExecution } = require("./ReflectionService");
const { logUsageFromStream } = require("../TokenManagementService");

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
  model = "tngtech/deepseek-r1t2-chimera:free",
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
      // Normal flow - analyze intent
      reasoning = await analyzeIntent({
        userPrompt,
        project,
        conversationHistory,
        model,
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
    });

    if (plan.metadata?.tokensUsed) {
      totalTokensUsed += plan.metadata.tokensUsed.total_tokens || 0;
    }

    // Validate plan
    const planValidation = validatePlan(plan);
    if (!planValidation.valid) {
      console.warn("⚠️ Plan validation warnings:", planValidation.errors);
    }

    if (onStream) {
      onStream({
        type: "planning_complete",
        plan: plan,
        message: `✓ Plan created: ${plan.plan.totalSteps} steps, ~${plan.estimates.estimatedTime}`,
      });
    }

    // ============================================
    // STEP 3: EXECUTION - Execute Plan Step by Step
    // ============================================
    if (onStream) {
      onStream({
        type: "execution_start",
        message: "Executing plan...",
        totalSteps: plan.plan.totalSteps,
      });
    }

    const executionResults = [];
    const allGeneratedFiles = {};

    // Execute each step in order
    for (let i = 0; i < plan.plan.steps.length; i++) {
      const step = plan.plan.steps[i];

      // Check dependencies are met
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

        // Merge files into all generated files
        Object.assign(allGeneratedFiles, stepResult.files);

        // Track tokens if available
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

        // If critical step fails, stop execution
        if (step.priority === "critical") {
          throw new Error(`Critical step ${step.id} failed: ${error.message}`);
        }

        // Otherwise, log and continue
        executionResults.push({
          stepId: step.id,
          success: false,
          error: error.message,
          files: {},
        });
      }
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

    const finalResult = {
      // Core output
      files: allGeneratedFiles,
      projectTitle: reasoning.intent.domain || "Generated Project",
      explanation: formatExplanation(reasoning, plan, reflection),
      setupInstructions: "npm install && npm run dev",

      // Workflow data
      workflow: {
        reasoning: reasoning,
        plan: plan,
        execution: {
          steps: executionResults,
          successfulSteps: executionResults.filter((r) => r.success).length,
          totalSteps: plan.plan.totalSteps,
        },
        reflection: reflection,
      },

      // Metadata
      metadata: {
        model: model,
        totalTokens: totalTokensUsed,
        executionTime: totalTime,
        filesGenerated: Object.keys(allGeneratedFiles).length,
        qualityScore: reflection.qualityScore.overall,
        timestamp: new Date().toISOString(),
      },

      // Legacy format support
      response: reasoning.userFriendlyExplanation,
      updates: generateUpdatesList(plan, executionResults),
      operationMode: reasoning.intent.operationType,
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
          requestType: reasoning.intent.operationType,
          endpoint: "UnifiedAgentV2",
          metadata: {
            steps: plan.plan.totalSteps,
            filesGenerated: Object.keys(allGeneratedFiles).length,
            qualityScore: reflection.qualityScore.overall,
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
  return `## Project Overview

${reasoning.userFriendlyExplanation}

### Technical Approach
- **Framework**: ${reasoning.technicalApproach.framework}
- **Styling**: ${reasoning.technicalApproach.styling}
- **Complexity**: ${reasoning.intent.complexity}
- **Files Generated**: ${plan.plan.totalSteps} steps

### Quality Assessment
- **Overall Score**: ${reflection.qualityScore.overall}/100
- **Strengths**: ${reflection.codeAnalysis.strengths.join(", ")}
${
  reflection.codeAnalysis.weaknesses.length > 0
    ? `- **Areas for Improvement**: ${reflection.codeAnalysis.weaknesses.join(
        ", "
      )}`
    : ""
}

### Key Features
${reasoning.technicalApproach.components.map((c) => `- ${c}`).join("\n")}`;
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
