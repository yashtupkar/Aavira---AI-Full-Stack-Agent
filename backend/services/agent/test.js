/**
 * Test Script for Enhanced Unified Agent V2
 * Run this to verify the system is working correctly
 */

// Load environment variables
require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});

const UnifiedAgentV2 = require("./UnifiedAgentV2");

// Mock data for testing
const testPrompt =
  "Build a simple counter app with increment and decrement buttons";
const testUserId = null;
const testSessionId = "test-session-" + Date.now();

console.log("🧪 Testing Enhanced Unified Agent V2\n");
console.log("=".repeat(60));

async function runTest() {
  try {
    console.log("\n📝 Test Prompt:", testPrompt);
    console.log("🔑 Session ID:", testSessionId);
    console.log("\n" + "=".repeat(60));

    const streamEvents = [];
    let lastEventType = null;

    const result = await UnifiedAgentV2({
      userPrompt: testPrompt,
      project: null,
      conversationHistory: [],
      model: "tngtech/deepseek-r1t2-chimera:free",
      onStream: (streamData) => {
        // Track unique event types
        if (streamData.type !== lastEventType) {
          console.log(`\n✓ ${streamData.type}`);
          lastEventType = streamData.type;
        }

        // Show key data for certain events
        if (streamData.type === "reasoning_complete") {
          console.log(
            `  └─ Intent: ${streamData.reasoning.intent.projectType} (${streamData.reasoning.intent.complexity})`
          );
        } else if (streamData.type === "planning_complete") {
          console.log(
            `  └─ Plan: ${streamData.plan.plan.totalSteps} steps, ~${streamData.plan.estimates.estimatedTime}`
          );
        } else if (streamData.type === "step_complete") {
          console.log(
            `  └─ Step ${streamData.result.stepId}: ${
              Object.keys(streamData.result.files).length
            } files`
          );
        } else if (streamData.type === "reflection_complete") {
          console.log(
            `  └─ Quality: ${streamData.reflection.qualityScore.overall}/100`
          );
        }

        streamEvents.push(streamData);
      },
      userId: testUserId,
      sessionId: testSessionId,
      templateType: "frontend",
    });

    console.log("\n" + "=".repeat(60));
    console.log("\n✅ TEST PASSED\n");

    // Print summary
    console.log("📊 SUMMARY:");
    console.log("  Files Generated:", Object.keys(result.files).length);
    console.log("  Total Tokens:", result.metadata.totalTokens);
    console.log("  Execution Time:", result.metadata.executionTime + "s");
    console.log("  Quality Score:", result.metadata.qualityScore + "/100");
    console.log("\n📁 Generated Files:");
    Object.keys(result.files).forEach((file) => {
      console.log(`  - ${file} (${result.files[file].length} chars)`);
    });

    console.log("\n🎯 Workflow Stages:");
    console.log(
      "  ✓ Reasoning:",
      result.workflow.reasoning ? "Complete" : "Failed"
    );
    console.log("  ✓ Planning:", result.workflow.plan ? "Complete" : "Failed");
    console.log(
      "  ✓ Execution:",
      result.workflow.execution.successfulSteps +
        "/" +
        result.workflow.execution.totalSteps +
        " steps"
    );
    console.log(
      "  ✓ Reflection:",
      result.workflow.reflection ? "Complete" : "Failed"
    );

    console.log("\n" + "=".repeat(60));
    console.log("\n✨ All systems operational! Enhanced Agent V2 is ready.\n");

    return true;
  } catch (error) {
    console.error("\n❌ TEST FAILED\n");
    console.error("Error:", error.message);
    console.error("\nStack:", error.stack);
    return false;
  }
}

// Run the test
if (require.main === module) {
  runTest()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error("Fatal error:", error);
      process.exit(1);
    });
}

module.exports = runTest;
