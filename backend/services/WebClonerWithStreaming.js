const axios = require("axios");
const { DEFAULT_MODELS } = require("../config/models");

/**
 * WebCloner Service with Streaming Support
 * Converts scraped HTML/CSS into a working React project via OpenRouter AI with real-time streaming.
 */
const WebClonerWithStreaming = async (
  htmlContent,
  styles,
  screenshot,
  url,
  model = DEFAULT_MODELS.webCloner,
  onStream,
  onFinal = null
) => {
  const API_KEY = process.env.OPENROUTER_API_KEY;

  if (!API_KEY) {
    console.error("❌ Missing OPENROUTER_API_KEY in environment variables.");
    throw new Error("API key is missing");
  }

  const API_URL = "https://openrouter.ai/api/v1/chat/completions";

  /**
   * Helper — safely convert input to string
   */
  const safeStringify = (input, maxLength = 5000) => {
    if (!input) return "Not provided";

    if (typeof input === "string") return input.substring(0, maxLength);

    if (typeof input === "object") {
      try {
        const json = JSON.stringify(input, null, 2);
        return json.substring(0, maxLength);
      } catch {
        return String(input).substring(0, maxLength);
      }
    }

    return String(input).substring(0, maxLength);
  };

  const htmlString = safeStringify(htmlContent, 7000);
  const stylesString = safeStringify(styles, 3000);
  const screenshotInfo = screenshot ? "Screenshot provided" : "No screenshot";

  /**
   * Prompt with streaming format instructions
   */
  const CODE_GEN_PROMPT = `
You are an expert HTML-to-React converter with advanced styling capabilities. Convert the provided HTML into a working React project with modern styling.

**INPUT:**
URL: ${url}
HTML Content: ${htmlString}
Styles: ${stylesString}
Screenshot: ${screenshotInfo}

# Streaming Response System

Generate a React project structure. You MUST stream your response in this exact format:

## STREAMING FORMAT (Output line by line as you generate):

1. First, output the conversational introduction with markers:
INTRO_START
[Short intro about the conversion, mentioning styling approach and image replacements]
INTRO_END

2. Then output the project title with markers:
TITLE_START
[Descriptive project title]
TITLE_END

3. Then output the explanation with markers:
EXPLANATION_START
[Explain conversion approach, styling decisions, and how you recreated the visual design]
EXPLANATION_END

4. Then, as you create each file, output updates in this EXACT format (with pipe separator):
UPDATE: creating|index.js
UPDATE: creating|App.js
UPDATE: creating|components/Header.jsx
UPDATE: creating|index.css

CRITICAL FORMAT RULES:
- Each UPDATE must be: "UPDATE: creating|filename"
- Use lowercase "creating" 
- Use the pipe "|" character as separator
- NO spaces around the pipe
- Include proper file extensions (.js, .jsx, .css, .html)
- For component files, use: components/ComponentName.jsx
- Make sure all the updates and the file generation in the sequential manner.

5. Finally, stream each file's code with clear markers:
FILE_START: index.js
import React from 'react';
// ... complete code ...
FILE_END: index.js

FILE_START: App.js
import React from 'react';
// ... complete code ...
export default App;
FILE_END: App.js

FILE_START: components/Header.jsx
import React from 'react';
// ... complete code ...
export default Header;
FILE_END: components/Header.jsx

6. End with setup instructions with markers:
SETUP_START
npm install && npm run dev

For Tailwind: Either use CDN (already included in index.html) or run:
npm install -D tailwindcss
npx tailwindcss init
SETUP_END

**REQUIREMENTS:**
1. **File Structure**
   - Root: index.js, App.js, index.css
   - components/ folder: for all .jsx components
   - assets/ folder: optional (for images, etc.)

2. **Conversion Guidelines**
   - Convert HTML → semantic JSX (class → className, for → htmlFor)
   - Split into logical components (Header, Footer, etc.)
   - Use React hooks (useState, useEffect) if needed
   - Preserve or modernize styling
   - Make reusable components (props)
   - Include accessibility (ARIA, semantic tags)
   - Use controlled components for forms

3. **Styling Strategy**
   - **If CSS is missing or incomplete**: Analyze the URL and screenshot to understand the visual design
   - **Use Tailwind CSS** to recreate the styling based on the site's appearance
   - For popular sites (Netflix, YouTube, etc.), replicate their signature design patterns:
     * Netflix: Dark theme, red accents, card-based layouts, hero sections
     * YouTube: White/light theme, red branding, grid layouts, thumbnails
     * Generic sites: Modern, clean design with appropriate color schemes
   - Add responsive design with Tailwind breakpoints (sm:, md:, lg:, xl:)
   - Include hover effects, transitions, and micro-interactions
   - Ensure proper spacing, typography hierarchy, and visual balance

4. **Image Handling**
   - **If images are broken or missing**: Replace with high-quality images from:
     * Unsplash: 'https://source.unsplash.com/featured/' (for random quality images)
     * Direct Unsplash URLs: 'https://images.unsplash.com/photo-[id]?w=800&q=80'
     * Pexels: Use descriptive URLs based on content context
   - Choose images that match the content theme and context
   - Use appropriate dimensions (hero: 1920x1080, thumbnails: 400x300, avatars: 200x200)
   - Add loading="lazy" for performance optimization
   - Include alt text for accessibility

**STRICT RULES:**
- Return only pure JSON (no markdown/code fences)
- All strings must be escaped properly (especially for JSX code)
- updates[] must be an array of objects
- Root file is App.js (not App.jsx)
- All other components are .jsx
- **If CSS is missing**: Use Tailwind to recreate the design based on URL/screenshot analysis
- **If images broken**: Replace with contextually relevant Pexels images
- Prioritize visual accuracy and modern design practices
- Make responsive (mobile-first approach)
- Add loading states and error boundaries where appropriate
- Use START/END markers for INTRO, TITLE, EXPLANATION, and SETUP
- Content should be between the markers
- Each marker should be on its own line
- Use EXACTLY "FILE_START:" not "START:" for file markers
- ALWAYS output UPDATE lines in format: "UPDATE: creating|filename"
- Stream output progressively - output each section immediately

Stream your response progressively. Output each section as soon as it's ready.
`;

  try {
    console.log("🚀 Sending streaming request to OpenRouter API...");

    const response = await axios.post(
      API_URL,
      {
        model: model || DEFAULT_MODELS.webCloner,
        messages: [{ role: "user", content: CODE_GEN_PROMPT }],
        temperature: 0.7,
        stream: true,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "HTTP-Referer": "https://www.devplex.in",
          "X-Title": "Devplex Cloner",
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
        conversionNotes: "",
        stylingApproach: "",
        imageReplacements: "",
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

                // Process UPDATE lines
                const updateRegex = /UPDATE:\s*(creating|updating|deleting)\|([^\n\r]+)/g;
                let updateMatch;
                while ((updateMatch = updateRegex.exec(fullContent)) !== null) {
                  const operation = updateMatch[1].toLowerCase();
                  const fileName = updateMatch[2].trim();

                  if (isValidFileName(fileName)) {
                    const updateKey = `${operation}|${fileName}`;

                    if (!sentUpdates.has(updateKey)) {
                      const update = {
                        operation: operation,
                        file: fileName,
                      };

                      parsedData.updates.push(update);
                      sentUpdates.add(updateKey);

                      if (onStream) {
                        onStream({
                          type: "update",
                          operation: operation,
                          file: fileName,
                        });
                      }

                      console.log(`✓ Update: ${operation} ${fileName}`);
                    }
                  }
                }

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
                    completedMeta = newState.completedMeta;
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

        console.log("Stream ended. Finalizing data...");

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
          parsedData.usage = usageData;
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

        console.log(`✓ ${currentMetaField.toUpperCase()} completed`);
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
      if (completedMeta[field]) continue;

      const startMarker = `${field.toUpperCase()}_START`;
      const startIndex = content.indexOf(startMarker);

      if (startIndex !== -1) {
        setState({
          currentMetaField: field,
          currentMetaContent: "",
          lastMetaStreamedLength: 0,
          completedMeta,
          sentUpdates,
        });
        break;
      }
    }
  }
}

function finalizeMetaField(field, content, parsedData, onStream) {
  switch (field) {
    case "intro":
      parsedData.response = content;
      if (onStream) {
        onStream({
          type: "intro",
          content: content,
        });
      }
      break;
    case "title":
      parsedData.projectTitle = content;
      if (onStream) {
        onStream({
          type: "title",
          content: content,
        });
      }
      break;
    case "explanation":
      parsedData.explanation = content;
      if (onStream) {
        onStream({
          type: "explanation",
          content: content,
        });
      }
      break;
    case "setup":
      parsedData.setupInstructions = content;
      if (onStream) {
        onStream({
          type: "setup",
          content: content,
        });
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

        console.log(`✓ File completed: ${currentFile}`);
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

      console.log(`✓ File started: ${lastValidMatch}`);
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

module.exports = WebClonerWithStreaming;

