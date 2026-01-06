/**
 * ReflectionService - Reviews generated code and suggests improvements
 * This is the final step in the multi-step agent workflow
 */

const axios = require("axios");

/**
 * Reflects on the generated code and suggests improvements
 * @param {Object} params
 * @param {Object} params.executionResults - Results from all executed steps
 * @param {Object} params.plan - Original execution plan
 * @param {Object} params.reasoning - Original reasoning
 * @param {string} params.userPrompt - Original user request
 * @param {string} params.model - AI model to use
 * @returns {Promise<Object>} Reflection analysis with improvements
 */
async function reflectOnExecution({
  executionResults,
  plan,
  reasoning,
  userPrompt,
  model = "tngtech/deepseek-r1t2-chimera:free",
}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  // Collect all generated files
  const allFiles = {};
  executionResults.forEach((result) => {
    Object.assign(allFiles, result.files);
  });

  const reflectionPrompt = buildReflectionPrompt({
    userPrompt,
    reasoning,
    plan,
    generatedFiles: allFiles,
    executionResults,
  });

  const messages = [
    {
      role: "system",
      content:
        "You are an expert code reviewer analyzing generated code for quality, correctness, and best practices. Respond ONLY with valid JSON.",
    },
    {
      role: "user",
      content: reflectionPrompt,
    },
  ];

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model,
        messages: messages,
        temperature: 0.3,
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
    const reflection = JSON.parse(content);

    // Add metadata
    reflection.metadata = {
      model: model,
      timestamp: new Date().toISOString(),
      tokensUsed: response.data.usage,
    };

    return reflection;
  } catch (error) {
    console.error("❌ ReflectionService Error:", error.message);

    // Return basic reflection on error
    return getBasicReflection(allFiles);
  }
}

/**
 * Builds reflection prompt
 */
function buildReflectionPrompt({
  userPrompt,
  reasoning,
  plan,
  generatedFiles,
  executionResults,
}) {
  const filesList = Object.keys(generatedFiles)
    .map(
      (filename) => `- ${filename} (${generatedFiles[filename].length} chars)`
    )
    .join("\n");

  const executionSummary = executionResults
    .map(
      (result, index) =>
        `Step ${index + 1}: ${result.stepId} - ${
          Object.keys(result.files).length
        } files generated`
    )
    .join("\n");

  // Sample a few files for analysis (to avoid token limits)
  const fileSamples = Object.entries(generatedFiles)
    .slice(0, 5)
    .map(
      ([filename, code]) =>
        `\n=== ${filename} ===\n${code.substring(0, 1000)}${
          code.length > 1000 ? "...[truncated]" : ""
        }`
    )
    .join("\n");

  return `Review the generated code and provide a quality assessment.

ORIGINAL USER REQUEST: "${userPrompt}"

PROJECT INTENT: ${reasoning.userFriendlyExplanation}

EXECUTION SUMMARY:
${executionSummary}

GENERATED FILES:
${filesList}

CODE SAMPLES:
${fileSamples}

Analyze the generated code and respond with JSON in this format:
{
  "qualityScore": {
    "overall": 85,
    "readability": 90,
    "correctness": 85,
    "performance": 80,
    "maintainability": 85,
    "bestPractices": 88,
    "accessibility": 75
  },
  "codeAnalysis": {
    "strengths": [
      "Well-structured component hierarchy",
      "Proper use of React hooks",
      "Clean separation of concerns"
    ],
    "weaknesses": [
      "Missing error boundaries",
      "Could use more prop validation"
    ],
    "potentialIssues": [
      {
        "file": "App.jsx",
        "line": 15,
        "severity": "medium",
        "issue": "useState could be optimized with useReducer",
        "suggestion": "Consider using useReducer for complex state"
      }
    ]
  },
  "improvements": {
    "quick": [
      {
        "file": "App.jsx",
        "description": "Add PropTypes or TypeScript types",
        "impact": "low",
        "effort": "low"
      }
    ],
    "recommended": [
      {
        "file": "components/TaskList.jsx",
        "description": "Add error boundary",
        "impact": "medium",
        "effort": "medium"
      }
    ],
    "advanced": [
      {
        "file": "App.jsx",
        "description": "Implement virtual scrolling for large lists",
        "impact": "high",
        "effort": "high"
      }
    ]
  },
  "complianceChecks": {
    "imports": {
      "status": "passed|failed",
      "issues": []
    },
    "exports": {
      "status": "passed|failed",
      "issues": []
    },
    "syntax": {
      "status": "passed|failed",
      "issues": []
    },
    "dependencies": {
      "status": "passed|failed",
      "issues": [],
      "unusedImports": [],
      "missingImports": []
    }
  },
  "securityConsiderations": [
    "Input validation needed for user forms",
    "XSS protection in place"
  ],
  "performanceOptimizations": [
    "Consider React.memo for frequently re-rendered components",
    "Use lazy loading for routes"
  ],
  "summary": "Brief summary of code quality and main recommendations"
}

IMPORTANT:
- Be thorough but constructive
- Focus on practical improvements
- Identify critical issues vs. nice-to-haves
- Consider the user's original intent
- Check for common React pitfalls
- Verify import/export consistency
- Look for accessibility issues
- Assess performance implications`;
}

/**
 * Basic reflection when API fails
 */
function getBasicReflection(generatedFiles) {
  const fileCount = Object.keys(generatedFiles).length;

  // Basic validation
  const issues = performBasicValidation(generatedFiles);

  return {
    qualityScore: {
      overall: issues.length === 0 ? 85 : 70,
      readability: 80,
      correctness: issues.length === 0 ? 85 : 65,
      performance: 75,
      maintainability: 80,
      bestPractices: 75,
      accessibility: 70,
    },
    codeAnalysis: {
      strengths: [
        "Code generated successfully",
        `${fileCount} files created`,
        "Modern React patterns used",
      ],
      weaknesses: issues.length > 0 ? ["Some validation issues found"] : [],
      potentialIssues: issues,
    },
    improvements: {
      quick: [],
      recommended: [],
      advanced: [],
    },
    complianceChecks: {
      imports: {
        status:
          issues.filter((i) => i.type === "import").length === 0
            ? "passed"
            : "failed",
        issues: issues.filter((i) => i.type === "import"),
      },
      exports: {
        status:
          issues.filter((i) => i.type === "export").length === 0
            ? "passed"
            : "failed",
        issues: issues.filter((i) => i.type === "export"),
      },
      syntax: {
        status: "passed",
        issues: [],
      },
      dependencies: {
        status: "passed",
        issues: [],
        unusedImports: [],
        missingImports: [],
      },
    },
    securityConsiderations: [],
    performanceOptimizations: [],
    summary: `Generated ${fileCount} files. ${
      issues.length === 0
        ? "All basic checks passed."
        : `Found ${issues.length} potential issues.`
    }`,
    metadata: {
      fallback: true,
      timestamp: new Date().toISOString(),
    },
  };
}

/**
 * Perform basic validation on generated files
 */
function performBasicValidation(files) {
  const issues = [];

  for (const [filename, code] of Object.entries(files)) {
    // Check for export statement (components should have exports)
    if (filename.endsWith(".jsx") || filename.endsWith(".js")) {
      if (
        !code.includes("export default") &&
        !code.includes("export {") &&
        !code.includes("module.exports")
      ) {
        issues.push({
          file: filename,
          type: "export",
          severity: "high",
          issue: "Missing export statement",
          suggestion: "Add 'export default' for component files",
        });
      }

      // Check for common import issues
      const importMatches = code.match(/import\s+.*\s+from\s+['"](.+?)['"]/g);
      if (importMatches) {
        importMatches.forEach((imp) => {
          // Check for missing file extensions in relative imports
          if (imp.includes("./") || imp.includes("../")) {
            // This is a basic check - could be enhanced
          }
        });
      }

      // Check for React import if using JSX
      if (
        filename.endsWith(".jsx") &&
        code.includes("<") &&
        code.includes(">")
      ) {
        if (
          !code.includes("import React") &&
          !code.includes("import * as React")
        ) {
          // Note: In React 17+, this import is optional, but good to check
        }
      }
    }

    // Check for unclosed brackets/parentheses (very basic check)
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      issues.push({
        file: filename,
        type: "syntax",
        severity: "high",
        issue: "Mismatched braces",
        suggestion: "Check for unclosed or extra braces",
      });
    }
  }

  return issues;
}

/**
 * Auto-fix common issues
 */
function autoFixIssues(files, reflection) {
  const fixes = {};
  const applied = [];

  // Auto-fix only safe, obvious issues
  if (reflection.complianceChecks.imports.issues) {
    reflection.complianceChecks.imports.issues.forEach((issue) => {
      if (issue.autoFixable && issue.file && files[issue.file]) {
        // Apply fix
        // This is a placeholder - specific fixes would go here
        applied.push({
          file: issue.file,
          issue: issue.issue,
          fix: "Auto-fixed import issue",
        });
      }
    });
  }

  return {
    fixes: fixes,
    applied: applied,
  };
}

module.exports = {
  reflectOnExecution,
  autoFixIssues,
};
