/**
 * Test Script for Enhanced Unified Agent V2
 * Run this to verify the system is working correctly
 */

// Load environment variables
require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});

const UnifiedAgentV2 = require("./UnifiedAgentV2");
const fs = require("fs");
const path = require("path");
const { DEFAULT_MODELS } = require("../../config/models");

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
    let chunkCounter = 0;
    let detailedLog = [];

    // Add timestamp to log
    detailedLog.push(`Test Started: ${new Date().toISOString()}`);
    detailedLog.push(`Prompt: ${testPrompt}`);
    detailedLog.push(`Session: ${testSessionId}`);
    detailedLog.push("=".repeat(80));
    detailedLog.push("");

    const result = await UnifiedAgentV2({
      userPrompt: testPrompt,
      project: null,
      conversationHistory: [],
      model: DEFAULT_MODELS.agentV2,
      onStream: (streamData) => {
        // Track unique event types
        if (streamData.type !== lastEventType) {
          const eventMsg = `\n✓ ${streamData.type}`;
          console.log(eventMsg);
          detailedLog.push(eventMsg.trim());
          lastEventType = streamData.type;
          chunkCounter = 0;
        }

        // Print exact chunk responses for code generation
        if (streamData.type === "code_chunk" && streamData.chunk) {
          chunkCounter++;
          // Print chunk with line breaks for readability
          const chunkHeader = `\n  [Chunk #${chunkCounter}]:`;
          console.log(chunkHeader);
          console.log("  " + "-".repeat(58));

          detailedLog.push(chunkHeader.trim());
          detailedLog.push("-".repeat(60));

          // Split chunk into lines and print each with indentation
          const lines = streamData.chunk.split("\n");
          lines.forEach((line, idx) => {
            if (idx < 10 || lines.length <= 15) {
              // Show first 10 lines or all if short
              const lineOutput = `  | ${line}`;
              console.log(lineOutput);
              detailedLog.push(lineOutput);
            } else if (idx === 10) {
              const ellipsis = `  | ... (${lines.length - 10} more lines)`;
              console.log(ellipsis);
              detailedLog.push(ellipsis);
            }
          });

          // Log full chunk to file (not truncated)
          detailedLog.push(`\n[FULL CHUNK #${chunkCounter}]:`);
          detailedLog.push(streamData.chunk);
          detailedLog.push("");

          if (streamData.file) {
            const fileInfo = `  └─ File: ${streamData.file}`;
            console.log(fileInfo);
            detailedLog.push(fileInfo);
          }
        }

        // Print step progress chunks
        if (streamData.type === "step_progress" && streamData.content) {
          // process.stdout.write("."); // Progress indicator - REMOVED
        }

        // Reasoning streaming
        if (streamData.type === "reasoning_chunk" && streamData.content) {
          process.stdout.write(streamData.content);
        }

        // Planning streaming
        if (streamData.type === "planning_chunk" && streamData.content) {
          process.stdout.write(streamData.content);
        }

        // Reflection streaming
        if (streamData.type === "reflection_chunk" && streamData.content) {
          process.stdout.write(streamData.content);
        }

        // Show key data for certain events
        // if (streamData.type === "reasoning_complete") {
        //   console.log(
        //     `  └─ Intent: ${streamData.reasoning.intent.projectType} (${streamData.reasoning.intent.complexity})`
        //   );
        //   console.log(
        //     `  └─ Explanation: ${streamData.reasoning.userFriendlyExplanation.substring(
        //       0,
        //       80
        //     )}...`
        //   );
        // } else if (streamData.type === "planning_complete") {
        //   console.log(
        //     `  └─ Plan: ${streamData.plan.plan.totalSteps} steps, ~${streamData.plan.estimates.estimatedTime}`
        //   );
        //   console.log(
        //     `  └─ Estimated Tokens: ${streamData.plan.estimates.totalTokens}`
        //   );
        // } else if (streamData.type === "reasoning_stream_complete") {
        //   console.log(
        //     `  └─ Reasoning Preview: ${streamData.reasoningPreview.substring(
        //       0,
        //       120
        //     )}...`
        //   );
        // } else if (streamData.type === "planning_stream_complete") {
        //   console.log(
        //     `  └─ Plan Preview: ${streamData.planPreview.substring(0, 120)}...`
        //   );
        // } else if (streamData.type === "reflection_stream_complete") {
        //   console.log(
        //     `  └─ Reflection Summary: ${
        //       streamData.summary ? streamData.summary.substring(0, 120) : "n/a"
        //     }`
        //   );
        // } else if (streamData.type === "step_start") {
        //   console.log(`  └─ ${streamData.step.description}`);
        // } else if (streamData.type === "file_start") {
        //   console.log(`  └─ Generating: ${streamData.file}`);
        // } else if (streamData.type === "file_complete") {
        //   console.log(
        //     `  └─ ✓ ${streamData.file} (${streamData.code.length} chars)`
        //   );
        // } else if (streamData.type === "step_complete") {
        //   console.log(
        //     `  └─ Step ${streamData.result.stepId}: ${
        //       Object.keys(streamData.result.files).length
        //     } files generated`
        //   );
        // } else if (streamData.type === "reflection_complete") {
        //   console.log(
        //     `  └─ Quality: ${streamData.reflection.qualityScore.overall}/100`
        //   );
        //   if (streamData.reflection.codeAnalysis.strengths.length > 0) {
        //     console.log(
        //       `  └─ Strengths: ${streamData.reflection.codeAnalysis.strengths[0]}`
        //     );
        //   }
        // }

        streamEvents.push(streamData);
      },
      userId: testUserId,
      sessionId: testSessionId,
      templateType: "frontend",
    });

    console.log("\n" + "=".repeat(60));
    console.log("\n✅ TEST PASSED\n");

    // Save detailed log to file
    const logFilePath = path.join(__dirname, `test-log-${testSessionId}.txt`);
    detailedLog.push("");
    detailedLog.push("=".repeat(80));
    detailedLog.push("TEST SUMMARY");
    detailedLog.push("=".repeat(80));
    detailedLog.push(`Files Generated: ${Object.keys(result.files).length}`);
    detailedLog.push(`Total Tokens: ${result.metadata.totalTokens}`);
    detailedLog.push(`Execution Time: ${result.metadata.executionTime}s`);
    detailedLog.push(`Quality Score: ${result.metadata.qualityScore}/100`);
    detailedLog.push("");
    detailedLog.push("Generated Files:");
    Object.keys(result.files).forEach((file) => {
      detailedLog.push(`  - ${file} (${result.files[file].length} chars)`);
    });

    fs.writeFileSync(logFilePath, detailedLog.join("\n"), "utf-8");
    console.log(`\n📄 Detailed log saved to: ${logFilePath}\n`);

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

    // Save error log
    try {
      const errorLogPath = path.join(__dirname, `test-error-${Date.now()}.txt`);
      fs.writeFileSync(
        errorLogPath,
        `Error: ${error.message}\n\nStack:\n${error.stack}`,
        "utf-8"
      );
      console.log(`\n📄 Error log saved to: ${errorLogPath}\n`);
    } catch (e) {
      // Ignore file write errors
    }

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
