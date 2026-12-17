/**
 * Unified AI Agent Service
 * Handles code generation, enhancement, iterative updates, and web cloning with streaming support
 */

const axios = require("axios");
const {
  getGenerationPrompt,
  getFullstackGenerationPrompt,
  getEnhancementPrompt,
  getIterativeUpdatePrompt,
  getErrorFixPrompt,
  getWebClonePrompt,
  detectOperationMode,
} = require("../utils/promptTemplates");
const { logUsageFromStream } = require("./TokenManagementService");
const { DEFAULT_MODELS } = require("../config/models");

/**
 * Main unified agent function
 * @param {Object} params - Parameters object
 * @param {string} params.userPrompt - User's request
 * @param {Object} params.project - Project document from database
 * @param {Array} params.conversationHistory - Previous messages from chat
 * @param {string} params.model - AI model to use (default: anthropic/claude-sonnet-4.5)
 * @param {Function} params.onStream - Streaming callback function
 * @param {Function} params.onFinal - Final callback function
 * @param {Object} params.webScrapeData - Web scraping data for web cloning mode (htmlContent, styles, screenshot, url)
 * @param {string} params.templateType - Template type: 'frontend' or 'fullstack' (default: 'frontend')
 */
const UnifiedAgent = async ({
  userPrompt,
  project = null,
  conversationHistory = [],
  model = DEFAULT_MODELS.unifiedAgent,
  onStream = null,
  onFinal = null,
  webScrapeData = null,
  userId = null,
  sessionId = null,
  templateType = "frontend",
}) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;

  if (!API_KEY) {
    console.error(
      "Error: Missing OPENROUTER_API_KEY in environment variables."
    );
    throw new Error("API key is missing");
  }

  const API_URL = `https://openrouter.ai/api/v1/chat/completions`;

  // Prepare existing files for context
  let existingFiles = {};
  if (project && project.files && project.files.length > 0) {
    existingFiles = project.files.reduce((acc, file) => {
      acc[file.filename] = { code: file.code };
      return acc;
    }, {});
  }

  // Prepare conversation history for context
  const historyMessages = conversationHistory || [];

  // Check if this is an error fix request
  const isErrorFixRequest =
    userPrompt.toLowerCase().includes("fix this compilation error") ||
    userPrompt.toLowerCase().includes("fix compilation error") ||
    (userPrompt.includes("File:") && userPrompt.includes("Line:"));

  // Detect operation mode (needed for later reference)
  let operationMode = "enhancement"; // default
  if (isErrorFixRequest) {
    operationMode = "error_fix";
  } else {
    operationMode = detectOperationMode(
      project,
      conversationHistory,
      userPrompt
    );
  }

  // Select appropriate prompt template
  let promptText = "";

  if (isErrorFixRequest) {
    // Extract error message from prompt
    // If prompt starts with "Fix this compilation error:", extract the error part
    let errorMessage = userPrompt;
    if (userPrompt.toLowerCase().startsWith("fix this compilation error:")) {
      errorMessage = userPrompt
        .substring("Fix this compilation error:".length)
        .trim();
    } else if (userPrompt.toLowerCase().startsWith("fix compilation error:")) {
      errorMessage = userPrompt
        .substring("Fix compilation error:".length)
        .trim();
    }

    promptText = getErrorFixPrompt(
      errorMessage,
      existingFiles,
      historyMessages
    );
  } else {
    switch (operationMode) {
      case "generation":
        // Use fullstack prompt if templateType is 'fullstack', otherwise use regular generation prompt
        if (templateType === "fullstack") {
          promptText = getFullstackGenerationPrompt(
            userPrompt,
            historyMessages
          );
        } else {
          promptText = getGenerationPrompt(userPrompt, historyMessages);
        }
        break;
      case "enhancement":
        promptText = getEnhancementPrompt(
          userPrompt,
          existingFiles,
          historyMessages
        );
        break;
      case "iterative_update":
        promptText = getIterativeUpdatePrompt(
          userPrompt,
          existingFiles,
          historyMessages
        );
        break;
      case "web_clone":
        if (webScrapeData) {
          promptText = getWebClonePrompt(
            userPrompt,
            webScrapeData.htmlContent,
            webScrapeData.styles,
            webScrapeData.screenshot,
            webScrapeData.url
          );
        } else {
          // Fallback to generation if scraping data not provided
          console.warn(
            "⚠️ Web clone mode detected but no scraping data provided, falling back to generation"
          );
          if (templateType === "fullstack") {
            promptText = getFullstackGenerationPrompt(
              userPrompt,
              historyMessages
            );
          } else {
            promptText = getGenerationPrompt(userPrompt, historyMessages);
          }
        }
        break;
      default:
        if (templateType === "fullstack") {
          promptText = getFullstackGenerationPrompt(
            userPrompt,
            historyMessages
          );
        } else {
          promptText = getGenerationPrompt(userPrompt, historyMessages);
        }
    }
  }

  // Build messages array with conversation history for context
  const messages = [];

  // Add conversation history (last 10 messages to avoid token limits)
  if (historyMessages.length > 0) {
    const recentHistory = historyMessages.slice(-10);
    recentHistory.forEach((msg) => {
      if (msg.role === "user" || msg.role === "assistant") {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    });
  }

// Add current user prompt
    messages.push({
      role: "user",
      content: promptText,
    });

  try {
    const response = await axios.post(
      API_URL,
      {
        model: model || DEFAULT_MODELS.unifiedAgent,
        messages: messages,
        stream: true,
        // Enable usage accounting to get real cost from OpenRouter
        usage: { include: true },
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
      let parsedData = {
        response: "",
        updates: [],
        projectTitle: "",
        explanation: "",
        files: {},
        setupInstructions: "",
        operationMode: operationMode,
      };

      // State tracking for file parsing
      let currentFile = null;
      let currentFileContent = "";
      let fullContent = "";
      let lastStreamedLength = 0;

      // Track metadata fields being streamed
      let currentMetaField = null; // 'intro', 'title', 'explanation', 'setup'
      let currentMetaContent = "";
      let lastMetaStreamedLength = 0;

      // Track what metadata we've already completed
      let completedMeta = {
        intro: false,
        title: false,
        explanation: false,
        setup: false,
      };
      let sentUpdates = new Set();
      let processedFiles = new Set();

      let usageData = null; // Track usage data from API response

      response.data.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);

            if (data === "[DONE]") {
              continue;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || "";

              // Capture usage data if available (usually in final chunk)
              if (parsed.usage) {
                usageData = parsed.usage;
              }

              if (content) {
                fullContent += content;

                // Process metadata fields first (INTRO, TITLE, EXPLANATION, SETUP)
                processMetadataWithMarkers(
                  fullContent,
                  parsedData,
                  onStream,
                  {
                    currentMetaField,
                    currentMetaContent,
                    lastMetaStreamedLength,
                    completedMeta,
                    sentUpdates,
                  },
                  (newState) => {
                    currentMetaField = newState.currentMetaField;
                    currentMetaContent = newState.currentMetaContent;
                    lastMetaStreamedLength = newState.lastMetaStreamedLength;
                  }
                );

                // Process files (only when not in metadata field)
                if (!currentMetaField) {
                  processFiles(
                    fullContent,
                    parsedData,
                    onStream,
                    {
                      currentFile,
                      currentFileContent,
                      processedFiles,
                      lastStreamedLength,
                    },
                    (newState) => {
                      currentFile = newState.currentFile;
                      currentFileContent = newState.currentFileContent;
                      lastStreamedLength = newState.lastStreamedLength;
                    }
                  );
                }
              }
            } catch (e) {
              console.error("Parse error:", e);
            }
          }
        }
      });

      response.data.on("end", async () => {
        if (buffer) {
          fullContent += buffer;
        }

        // Handle any unclosed metadata field
        if (currentMetaField && currentMetaContent) {
          finalizeMetaField(
            currentMetaField,
            currentMetaContent,
            parsedData,
            onStream
          );
        }

        // Handle any unclosed file
        if (currentFile && currentFileContent) {
          const cleanCode = cleanFileContent(currentFileContent, currentFile);
          parsedData.files[currentFile] = cleanCode;

          if (onStream && !processedFiles.has(currentFile)) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: cleanCode,
            });
          }
        }

        // Add usage data to parsedData
        if (usageData) {
          // Check if OpenRouter provided cost in response
          if (usageData.cost || usageData.total_cost || usageData.costUSD) {
            usageData.costUSD =
              usageData.cost || usageData.total_cost || usageData.costUSD;
          } else {
            usageData.costUSD = 0;
          }

          parsedData.usage = usageData;

          // Log token usage asynchronously
          const projectId = project ? project._id || project.id : null;
          logUsageFromStream(usageData, {
            userId: userId,
            model: model || DEFAULT_MODELS.unifiedAgent,
            projectId: projectId,
            sessionId: sessionId,
            requestType: operationMode || "generation",
            endpoint: "UnifiedAgent",
            metadata: {
              operationMode: operationMode,
              hasProject: !!project,
            },
          });
        }

        if (onStream) {
          onStream({
            type: "done",
            data: parsedData,
            usage: usageData,
          });
        }

        // Call onFinal callback if provided
        if (onFinal && typeof onFinal === "function") {
          try {
            await onFinal({
              ...parsedData,
              usage: usageData,
            });
          } catch (error) {
            console.error("Error in onFinal callback:", error);
          }
        }

        resolve({
          ...parsedData,
          usage: usageData,
        });
      });

      response.data.on("error", (error) => {
        console.error("❌ Stream Error:", error);
        if (onStream) {
          onStream({
            type: "error",
            message: error.message || "Stream failed",
          });
        }
        reject({
          error: "Streaming failed",
          details: error.message,
        });
      });
    });
  } catch (error) {
    console.error("❌ AI Service Error:", error.message);
    throw error;
  }
};

// Process metadata fields with START/END markers
function processMetadataWithMarkers(
  content,
  parsedData,
  onStream,
  state,
  setState
) {
  const {
    currentMetaField,
    currentMetaContent,
    lastMetaStreamedLength,
    completedMeta,
    sentUpdates,
  } = state;

  // Check if we're currently in a metadata field
  if (currentMetaField) {
    const endMarker = `${currentMetaField.toUpperCase()}_END`;
    const endIndex = content.indexOf(endMarker);

    if (endIndex !== -1) {
      // Extract content between START and END
      const startMarker = `${currentMetaField.toUpperCase()}_START`;
      const startIndex = content.indexOf(startMarker);

      if (startIndex !== -1 && startIndex < endIndex) {
        const fieldContent = content
          .substring(startIndex + startMarker.length, endIndex)
          .trim();

        // Store in parsedData and send complete event
        finalizeMetaField(currentMetaField, fieldContent, parsedData, onStream);
        completedMeta[currentMetaField] = true;

        // Reset state
        setState({
          currentMetaField: null,
          currentMetaContent: "",
          lastMetaStreamedLength: 0,
          completedMeta,
          sentUpdates,
        });
      }
    } else {
      // Still accumulating - STREAM IT PROGRESSIVELY
      const startMarker = `${currentMetaField.toUpperCase()}_START`;
      const startIndex = content.indexOf(startMarker);

      if (startIndex !== -1) {
        const contentAfterStart = content
          .substring(startIndex + startMarker.length)
          .trim();

        // Stream only the NEW content (delta)
        if (contentAfterStart.length > lastMetaStreamedLength) {
          const newChunk = contentAfterStart.substring(lastMetaStreamedLength);

          if (onStream && newChunk.trim()) {
            onStream({
              type: `${currentMetaField}_chunk`,
              chunk: newChunk,
              totalLength: contentAfterStart.length,
            });
          }

          setState({
            currentMetaField,
            currentMetaContent: contentAfterStart,
            lastMetaStreamedLength: contentAfterStart.length,
            completedMeta,
            sentUpdates,
          });
        }
      }
    }
  } else {
    // Look for new metadata field start
    const metaFields = ["intro", "title", "explanation", "setup"];

    for (const field of metaFields) {
      if (!completedMeta[field]) {
        const startMarker = `${field.toUpperCase()}_START`;

        if (content.includes(startMarker)) {
          setState({
            currentMetaField: field,
            currentMetaContent: "",
            lastMetaStreamedLength: 0,
            completedMeta,
            sentUpdates,
          });

          if (onStream) {
            onStream({
              type: `${field}_start`,
            });
          }

          break; // Process one field at a time
        }
      }
    }

    // Process UPDATE lines (only when not in a metadata field)
    const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
    let match;

    while ((match = updateRegex.exec(content)) !== null) {
      const operation = match[1].trim().toLowerCase();
      const file = match[2].trim();

      let cleanFileName = file
        .replace(/^[\s\.]+|[\s\.]+$/g, "")
        .replace(/\s+/g, "")
        .replace(/\.{2,}/g, ".")
        .replace(/\/+/g, "/")
        .replace(/([^.])\/$/, "$1");

      if (isValidFileName(cleanFileName)) {
        const updateKey = `${operation}|${cleanFileName}`;

        if (!sentUpdates.has(updateKey)) {
          const update = {
            operation: operation,
            file: cleanFileName,
          };

          parsedData.updates.push(update);
          sentUpdates.add(updateKey);

          if (onStream) {
            onStream({
              type: "update",
              operation: update.operation,
              file: update.file,
            });
          }
        }
      }
    }
  }
}

// Finalize metadata field
function finalizeMetaField(field, content, parsedData, onStream) {
  const cleanContent = content.trim();

  switch (field) {
    case "intro":
      parsedData.response = cleanContent;
      if (onStream) {
        onStream({ type: "intro", content: cleanContent });
      }
      break;
    case "title":
      parsedData.projectTitle = cleanContent;
      if (onStream) {
        onStream({ type: "title", content: cleanContent });
      }
      break;
    case "explanation":
      parsedData.explanation = cleanContent;
      if (onStream) {
        onStream({ type: "explanation", content: cleanContent });
      }
      break;
    case "setup":
      parsedData.setupInstructions = cleanContent;
      if (onStream) {
        onStream({ type: "setup", content: cleanContent });
      }
      break;
  }
}

// Process file content with progressive streaming
function processFiles(content, parsedData, onStream, state, setState) {
  const {
    currentFile,
    currentFileContent,
    processedFiles,
    lastStreamedLength,
  } = state;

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
        parsedData.files[currentFile] = cleanCode;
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
          processedFiles,
          lastStreamedLength: 0,
        });
      }
    } else {
      const fileStartMarker = `FILE_START: ${currentFile}`;
      const startIndex = content.indexOf(fileStartMarker);

      if (startIndex !== -1) {
        const contentAfterStart = content.substring(
          startIndex + fileStartMarker.length
        );

        if (contentAfterStart.length > lastStreamedLength) {
          const newChunk = contentAfterStart.substring(lastStreamedLength);

          if (onStream && newChunk.trim()) {
            onStream({
              type: "code_chunk",
              file: currentFile,
              chunk: newChunk,
              totalLength: contentAfterStart.length,
            });
          }

          setState({
            currentFile,
            currentFileContent: contentAfterStart,
            processedFiles,
            lastStreamedLength: contentAfterStart.length,
          });
        }
      }
    }
  } else {
    const fileStartRegex = /FILE_START:\s*([^\n\r]+)/g;
    let match;
    let lastValidMatch = null;

    while ((match = fileStartRegex.exec(content)) !== null) {
      const filename = match[1].trim();

      if (isValidFileName(filename)) {
        lastValidMatch = filename;
      }
    }

    if (lastValidMatch && !processedFiles.has(lastValidMatch)) {
      setState({
        currentFile: lastValidMatch,
        currentFileContent: "",
        processedFiles,
        lastStreamedLength: 0,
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

// Clean file content
function cleanFileContent(content, filename) {
  let cleaned = content;

  cleaned = cleaned.replace(/^(?:FILE_)?START:.*?\n/m, "");
  cleaned = cleaned.replace(/FILE_END:.*$/m, "");
  cleaned = cleaned.replace(/^```[\w]*\n/gm, "");
  cleaned = cleaned.replace(/\n```$/gm, "");
  cleaned = cleaned.trim();

  return cleaned;
}

// Validate file name
function isValidFileName(fileName) {
  if (!fileName || fileName.length < 3) return false;

  if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) {
    return false;
  }

  if (fileName.includes("//")) {
    return false;
  }

  if (fileName.includes("components/")) {
    const parts = fileName.split("/");
    if (parts.length !== 2) {
      return false;
    }

    const componentName = parts[1];
    const nameWithoutExt = componentName.replace(/\.[^/.]+$/, "");
    if (!nameWithoutExt || nameWithoutExt.length < 2) {
      return false;
    }
  }

  if (fileName.match(/^[\.\/]+$/) || fileName.match(/[<>:"|?*]/)) {
    return false;
  }

  return true;
}

module.exports = UnifiedAgent;
