const axios = require("axios");
const { DEFAULT_MODELS } = require("../../config/models");

/**
 * Executes the plan step by step with real-time streaming
 * @param {Object} params
 * @param {Object} params.plan - Execution plan from PlanningService
 * @param {Object} params.reasoning - Reasoning from ReasoningEngine
 * @param {string} params.userPrompt - Original user request
 * @param {Object} params.project - Existing project (if any)
 * @param {Function} params.onStream - Streaming callback
 * @param {string} params.model - AI model to use
 * @returns {Promise<Object>} Execution result with generated code
 */
/**
 * Executes the entire plan in one go based on natural language
 * @param {Object} params
 * @param {Object} params.plan - Natural language plan
 * @param {Object} params.reasoning - Reasoning output
 * @param {string} params.userPrompt - Original user request
 * @param {Object} params.project - Existing project (if any)
 * @param {Function} params.onStream - Streaming callback
 * @param {string} params.model - AI model to use
 * @returns {Promise<Object>} Execution result with all generated files
 */
async function executePlan({
  plan,
  reasoning,
  userPrompt,
  project = null,
  onStream = null,
  model = DEFAULT_MODELS.agentV2,
}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  if (onStream) {
    onStream({
      type: "execution_start",
      message: "Generating all files based on plan...",
    });
  }

  const prompt = `You are an expert React developer. 
  
  TASK: Generate the COMPLETE codebase for the project based on the plan below.
  
  USER REQUEST: "${userPrompt}"
  
  PLAN:
  ${plan.raw}
  
  REASONING:
  ${reasoning.raw}
  
  EXISTING FILES:
  ${project?.files?.map(f => f.filename).join(", ") || "None"}
  
  INSTRUCTIONS:
  1. Generate ALL necessary files described in the plan.
  2. For EACH file, use the format:
     FILE_START: filename.ext
     [file content]
     FILE_END: filename.ext
  3. Use best practices, modern React, and Tailwind CSS.
  4. Ensure all files are complete and functional.
  5. Do NOT skip any files mentioned in the plan.
  `;

  const messages = [
    {
      role: "system",
      content: "You are a senior full-stack developer. Generate complete, production-ready code.",
    },
    {
      role: "user",
      content: prompt,
    },
  ];

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model,
        messages: messages,
        stream: true,
        temperature: 0.4,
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

    return new Promise((resolve, reject) => {
      let buffer = "";
      let fullContent = "";
      let generatedFiles = {};
      let processedFiles = new Set();
      let currentFile = null;
      let currentFileContent = "";

      response.data.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || "";

              if (content) {
                fullContent += content;
                
                 if (onStream) {
                    onStream({
                      type: "execution_progress",
                      content: content
                    });
                 }

                // Process files
                processFilesInContent(
                  fullContent,
                  { files: generatedFiles },
                  onStream,
                  { currentFile, currentFileContent, processedFiles },
                  (newState) => {
                    currentFile = newState.currentFile;
                    currentFileContent = newState.currentFileContent;
                  }
                );
              }
            } catch (e) {
              // ignore parse errors
            }
          }
        }
      });

      response.data.on("end", () => {
         // Handle any unclosed file
        if (currentFile && currentFileContent) {
          const cleanCode = cleanFileContent(currentFileContent, currentFile);
          generatedFiles[currentFile] = cleanCode;
          
           if (onStream && !processedFiles.has(currentFile)) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: cleanCode,
            });
          }
        }
        
        resolve({
            files: generatedFiles,
            fullResponse: fullContent
        });
      });

      response.data.on("error", (err) => reject(err));
    });

  } catch (error) {
    console.error("Execution error:", error);
    throw error;
  }
}

async function executeStep({
  step,
  plan,
  reasoning,
  userPrompt,
  project = null,
  allPreviousSteps = [],
  onStream = null,
  model = DEFAULT_MODELS.agentV2,
}) {
  const API_KEY = process.env.OPENROUTER_API_KEY;
  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  if (onStream) {
    onStream({
      type: "step_start",
      step: {
        id: step.id,
        order: step.order,
        description: step.description,
        type: step.type,
      },
    });
  }

  // Build execution prompt for this specific step
  const executionPrompt = buildExecutionPrompt({
    step,
    plan,
    reasoning,
    userPrompt,
    existingFiles: project?.files || [],
    previousSteps: allPreviousSteps,
  });

  const messages = [
    {
      role: "system",
      content:
        "You are an expert React developer. Generate clean, production-ready code following best practices.",
    },
    {
      role: "user",
      content: executionPrompt,
    },
  ];

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model,
        messages: messages,
        stream: true,
        temperature: 0.4,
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

    return new Promise((resolve, reject) => {
      let buffer = "";
      let fullContent = "";
      let stepResult = {
        stepId: step.id,
        files: {},
        success: false,
        validation: [],
      };

      // File parsing state
      let currentFile = null;
      let currentFileContent = "";
      let processedFiles = new Set();

      response.data.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || "";

              if (content) {
                fullContent += content;

                // Stream progress
                if (onStream) {
                  onStream({
                    type: "step_progress",
                    stepId: step.id,
                    content: content,
                  });
                }

                // Parse files from content
                processFilesInContent(
                  fullContent,
                  stepResult,
                  onStream,
                  {
                    currentFile,
                    currentFileContent,
                    processedFiles,
                  },
                  (newState) => {
                    currentFile = newState.currentFile;
                    currentFileContent = newState.currentFileContent;
                  }
                );
              }
            } catch (e) {
              console.error("Parse error:", e);
            }
          }
        }
      });

      response.data.on("end", () => {
        // Handle any unclosed file
        if (currentFile && currentFileContent) {
          const cleanCode = cleanFileContent(currentFileContent, currentFile);
          stepResult.files[currentFile] = cleanCode;

          if (onStream && !processedFiles.has(currentFile)) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: cleanCode,
              stepId: step.id,
            });
          }
        }

        stepResult.success = true;
        stepResult.validation = validateStepOutput(step, stepResult);

        if (onStream) {
          onStream({
            type: "step_complete",
            stepId: step.id,
            result: stepResult,
          });
        }

        resolve(stepResult);
      });

      response.data.on("error", (error) => {
        console.error("❌ ExecutionEngine Stream Error:", error);
        stepResult.success = false;
        stepResult.error = error.message;

        if (onStream) {
          onStream({
            type: "step_error",
            stepId: step.id,
            error: error.message,
          });
        }

        reject(error);
      });
    });
  } catch (error) {
    console.error("❌ ExecutionEngine Error:", error.message);
    throw error;
  }
}

/**
 * Builds execution prompt for a specific step
 */
function buildExecutionPrompt({
  step,
  plan,
  reasoning,
  userPrompt,
  existingFiles,
  previousSteps,
}) {
  const existingFilesContext =
    existingFiles.length > 0
      ? `\nExisting project files:\n${existingFiles
          .map((f) => `- ${f.filename}`)
          .join("\n")}`
      : "\nThis is a new project.";

  const previousStepsContext =
    previousSteps.length > 0
      ? `\nPreviously completed steps:\n${previousSteps
          .map(
            (s) =>
              `- ${s.stepId}: ${s.description} (${
                Object.keys(s.files).length
              } files)`
          )
          .join("\n")}`
      : "";

  const filesToCreate = step.files.create || [];
  const filesToModify = step.files.modify || [];

  return `You are executing a specific step in a larger development plan.

ORIGINAL USER REQUEST: "${userPrompt}"

PROJECT CONTEXT:
${reasoning.userFriendlyExplanation}
${existingFilesContext}
${previousStepsContext}

CURRENT STEP TO EXECUTE:
Step ${step.order}: ${step.description}
Type: ${step.type}
Priority: ${step.priority}

FILES TO CREATE: ${filesToCreate.length > 0 ? filesToCreate.join(", ") : "none"}
FILES TO MODIFY: ${filesToModify.length > 0 ? filesToModify.join(", ") : "none"}

VALIDATION CRITERIA:
${step.validationCriteria.map((c, i) => `${i + 1}. ${c}`).join("\n")}

IMPORTANT INSTRUCTIONS:
1. Focus ONLY on this step - don't generate files not listed for this step
2. Generate complete, working code for each file
3. Use proper imports and exports
4. Follow React best practices
5. Use Tailwind CSS for styling (classes only, no config files)
6. Ensure code is production-ready
7. DO NOT generate duplicate files with different extensions (e.g., both App.js and App.jsx)
8. Use consistent file naming throughout the project

OUTPUT FORMAT:
For each file you create/modify, use this format:

FILE_START: filename.ext
[complete file content here]
FILE_END: filename.ext

Example:
FILE_START: App.jsx
import React from 'react';

function App() {
  return <div>Hello World</div>;
}

export default App;
FILE_END: App.jsx

CRITICAL FILE GENERATION RULES:

✅ FILES TO GENERATE:
- App.jsx (main application component - USE .jsx EXTENSION ONLY)
- index.js (entry point - USE .js EXTENSION ONLY)
- index.css (main styles - USE .css EXTENSION ONLY)
- components/*.jsx (all component files with .jsx extension)
- hooks/*.js (custom hooks with .js extension)
- contexts/*.jsx (context providers with .jsx extension)
- utils/*.js (utility functions with .js extension)

❌ FILES TO NEVER GENERATE:
- tailwind.config.js (already configured in base project)
- postcss.config.js (already configured in base project)
- vite.config.js (already configured in base project)
- package.json (already exists in base project)
- App.css (use index.css instead or inline Tailwind classes)
- public/index.html (already exists in base project)
- Any duplicate files (e.g., don't create both App.js and App.jsx)
- src/ folder files (use root-level structure: App.jsx at root, not src/App.jsx)

🎯 FILE NAMING CONVENTIONS:
- Main component: App.jsx (NOT App.js, NOT src/App.jsx, NOT src/App.js)
- Entry point: index.js (NOT main.jsx, NOT index.jsx)
- Styles: index.css (NOT App.css, NOT styles.css)
- Components: components/ComponentName.jsx (always .jsx for components)
- Hooks: hooks/useHookName.js (always .js for hooks)
- Utils: utils/utilityName.js (always .js for utilities)

⚠️ AVOID COMMON MISTAKES:
- Don't create both App.js and App.jsx - use ONLY App.jsx
- Don't create files in src/ folder - use root level structure
- Don't generate config files that already exist
- Don't create App.css - use index.css or Tailwind classes
- Ensure all imports use correct file paths (./components/Header, not ./src/components/Header)

EXAMPLE CORRECT PROJECT STRUCTURE:
Root/
  App.jsx (Main component at root level)
  index.js (Entry point)
  index.css (Global styles)
  components/
    Header.jsx (Component files)
    Footer.jsx
  hooks/
    useCounter.js (Custom hooks)
  contexts/
    ThemeContext.jsx (Context providers)

REQUIREMENTS:
- Use default exports for all components
- Use proper file extensions (.jsx for components, .js for utilities, .css for styles)
- Include all necessary imports at the top of each file
- Ensure no syntax errors
- Make code readable and well-structured
- Use Tailwind CSS classes for styling (NOT custom CSS files)
- Import React where needed
- Follow React hooks best practices

Generate ONLY the files specified for this step: ${[
    ...filesToCreate,
    ...filesToModify,
  ].join(", ")}

Remember: Generate each file ONCE with the correct extension. Do not create duplicate versions.`;
}

/**
 * Process files from streamed content
 */
function processFilesInContent(content, stepResult, onStream, state, setState) {
  const { currentFile, currentFileContent, processedFiles } = state;

  if (currentFile) {
    const endMarker = `FILE_END: ${currentFile}`;
    const endIndex = content.indexOf(endMarker);

    if (endIndex !== -1) {
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.indexOf(fileStartMarker);

      if (startIndex !== -1 && startIndex < endIndex) {
        const fileContent = content.substring(
          startIndex + fileStartMarker.length,
          endIndex
        );

        const cleanCode = cleanFileContent(fileContent, currentFile);
        stepResult.files[currentFile] = cleanCode;
        processedFiles.add(currentFile);

        if (onStream) {
          onStream({
            type: "file_complete",
            file: currentFile,
            code: cleanCode,
          });
        }

        setState({
          currentFile: null,
          currentFileContent: "",
        });
      }
    } else {
      // Still streaming this file
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.indexOf(fileStartMarker);

      if (startIndex !== -1) {
        const contentAfterStart = content.substring(
          startIndex + fileStartMarker.length
        );

        if (contentAfterStart.length > currentFileContent.length) {
          const newChunk = contentAfterStart.substring(
            currentFileContent.length
          );

          if (onStream && newChunk.trim()) {
            onStream({
              type: "code_chunk",
              file: currentFile,
              chunk: newChunk,
            });
          }

          setState({
            currentFile,
            currentFileContent: contentAfterStart,
          });
        }
      }
    }
  } else {
    // Look for new file start
    const fileStartRegex = /FILE_START:\s*([^\n\r]+)/g;
    let match;
    let lastValidMatch = null;

    while ((match = fileStartRegex.exec(content)) !== null) {
      const filename = match[1].trim();
      if (isValidFileName(filename) && !processedFiles.has(filename)) {
        lastValidMatch = filename;
      }
    }

    if (lastValidMatch) {
      setState({
        currentFile: lastValidMatch,
        currentFileContent: "",
      });

      if (onStream) {
        onStream({
          type: "file_start",
          file: lastValidMatch,
        });
      }
    }
  }
}

/**
 * Clean file content
 */
function cleanFileContent(content, filename) {
  let cleaned = content;
  cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
  cleaned = cleaned.replace(/FILE_END:.*$/m, "");
  cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
  cleaned = cleaned.replace(/\n```$/gm, "");
  cleaned = cleaned.trim();
  return cleaned;
}

/**
 * Validate file name
 */
function isValidFileName(fileName) {
  if (!fileName || fileName.length < 3) return false;
  if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) return false;
  if (fileName.includes("//")) return false;
  if (fileName.match(/^[\.\/]+$/) || fileName.match(/[<>:"|?*]/)) return false;
  return true;
}

/**
 * Validate step output
 */
function validateStepOutput(step, stepResult) {
  const validation = [];

  // Check if expected files were created
  const expectedFiles = [
    ...(step.files.create || []),
    ...(step.files.modify || []),
  ];
  const actualFiles = Object.keys(stepResult.files);

  for (const expectedFile of expectedFiles) {
    if (actualFiles.includes(expectedFile)) {
      validation.push({
        criterion: `File ${expectedFile} created`,
        status: "passed",
      });
    } else {
      validation.push({
        criterion: `File ${expectedFile} created`,
        status: "failed",
        message: `Expected file ${expectedFile} was not generated`,
      });
    }
  }

  // Check validation criteria
  for (const criterion of step.validationCriteria) {
    validation.push({
      criterion: criterion,
      status: "passed", // Basic validation - can be enhanced
    });
  }

  return validation;
}

module.exports = {
  executeStep,
  executePlan,
};
