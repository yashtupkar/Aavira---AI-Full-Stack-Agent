/**
 * Incremental SSE Marker Parser
 * Parses INTRO_START/END, TITLE_START/END, EXPLANATION_START/END,
 * SETUP_START/END, UPDATE: op|file, and FILE_START/END markers from LLM streams.
 */

function isValidFileName(fileName) {
  if (!fileName || fileName.length < 3) return false;
  if (!fileName.match(/\.(js|jsx|css|html|json|ts|tsx)$/i)) return false;
  if (fileName.includes("//")) return false;
  if (fileName.match(/^[\.\/]+$/) || fileName.match(/[<>:"|?*]/)) return false;
  return true;
}

function cleanFileContent(content) {
  return content
    .replace(/^(?:FILE_)?START:.*?\n/m, "")
    .replace(/FILE_END:.*$/m, "")
    .replace(/^```[\w]*\n/gm, "")
    .replace(/\n```$/gm, "")
    .trim();
}

function finalizeMetaField(field, content, parsedData, onStream) {
  const cleanContent = content.trim();
  const map = {
    intro: "response",
    title: "projectTitle",
    explanation: "explanation",
    setup: "setupInstructions",
  };
  const key = map[field];
  if (key) {
    parsedData[key] = cleanContent;
    if (onStream) onStream({ type: field, content: cleanContent });
  }
}

function createStreamParser(onStream, operationMode = "generation") {
  const parsedData = {
    response: "",
    updates: [],
    projectTitle: "",
    explanation: "",
    files: {},
    setupInstructions: "",
    operationMode,
  };

  let fullContent = "";
  let currentFile = null;
  let currentFileContent = "";
  let lastStreamedLength = 0;

  let currentMetaField = null;
  let currentMetaContent = "";
  let lastMetaStreamedLength = 0;

  const completedMeta = {
    intro: false,
    title: false,
    explanation: false,
    setup: false,
  };
  const sentUpdates = new Set();
  const processedFiles = new Set();

  function processMetadata() {
    if (currentMetaField) {
      const endMarker = `${currentMetaField.toUpperCase()}_END`;
      const endIndex = fullContent.indexOf(endMarker);

      if (endIndex !== -1) {
        const startMarker = `${currentMetaField.toUpperCase()}_START`;
        const startIndex = fullContent.indexOf(startMarker);
        if (startIndex !== -1 && startIndex < endIndex) {
          const fieldContent = fullContent
            .substring(startIndex + startMarker.length, endIndex)
            .trim();
          finalizeMetaField(currentMetaField, fieldContent, parsedData, onStream);
          completedMeta[currentMetaField] = true;
          currentMetaField = null;
          currentMetaContent = "";
          lastMetaStreamedLength = 0;
        }
      } else {
        const startMarker = `${currentMetaField.toUpperCase()}_START`;
        const startIndex = fullContent.indexOf(startMarker);
        if (startIndex !== -1) {
          const contentAfterStart = fullContent
            .substring(startIndex + startMarker.length)
            .trim();
          if (contentAfterStart.length > lastMetaStreamedLength) {
            const newChunk = contentAfterStart.substring(lastMetaStreamedLength);
            if (onStream && newChunk.trim()) {
              onStream({
                type: `${currentMetaField}_chunk`,
                chunk: newChunk,
                totalLength: contentAfterStart.length,
              });
            }
            currentMetaContent = contentAfterStart;
            lastMetaStreamedLength = contentAfterStart.length;
          }
        }
      }
      return;
    }

    const metaFields = ["intro", "title", "explanation", "setup"];
    for (const field of metaFields) {
      if (!completedMeta[field]) {
        const startMarker = `${field.toUpperCase()}_START`;
        if (fullContent.includes(startMarker)) {
          currentMetaField = field;
          currentMetaContent = "";
          lastMetaStreamedLength = 0;
          if (onStream) onStream({ type: `${field}_start` });
          break;
        }
      }
    }

    const updateRegex = /UPDATE:\s*([^|\n]+)\|([^\n]+)/gi;
    let match;
    while ((match = updateRegex.exec(fullContent)) !== null) {
      const operation = match[1].trim().toLowerCase();
      const rawFile = match[2].trim();
      const cleanFile = rawFile
        .replace(/^[\s\.]+|[\s\.]+$/g, "")
        .replace(/\s+/g, "")
        .replace(/\.{2,}/g, ".")
        .replace(/\/+/g, "/")
        .replace(/([^.])\/$/, "$1");

      if (isValidFileName(cleanFile)) {
        const key = `${operation}|${cleanFile}`;
        if (!sentUpdates.has(key)) {
          const update = { operation, file: cleanFile };
          parsedData.updates.push(update);
          sentUpdates.add(key);
          if (onStream) {
            onStream({ type: "update", operation, file: cleanFile });
          }
        }
      }
    }
  }

  function processFiles() {
    if (currentFile) {
      const endMarker = `FILE_END: ${currentFile}`;
      const endIndex = fullContent.indexOf(endMarker);

      if (endIndex !== -1) {
        const startMarker = `FILE_START: ${currentFile}`;
        const startIndex = fullContent.indexOf(startMarker);
        if (startIndex !== -1 && startIndex < endIndex) {
          const rawCode = fullContent.substring(
            startIndex + startMarker.length,
            endIndex
          );
          const cleanCode = cleanFileContent(rawCode);
          parsedData.files[currentFile] = cleanCode;
          processedFiles.add(currentFile);
          if (onStream) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: cleanCode,
            });
          }
          currentFile = null;
          currentFileContent = "";
          lastStreamedLength = 0;
        }
      } else {
        const startMarker = `FILE_START: ${currentFile}`;
        const startIndex = fullContent.indexOf(startMarker);
        if (startIndex !== -1) {
          const afterStart = fullContent.substring(
            startIndex + startMarker.length
          );
          if (afterStart.length > lastStreamedLength) {
            const newChunk = afterStart.substring(lastStreamedLength);
            if (onStream && newChunk.trim()) {
              onStream({
                type: "code_chunk",
                file: currentFile,
                chunk: newChunk,
                totalLength: afterStart.length,
              });
            }
            currentFileContent = afterStart;
            lastStreamedLength = afterStart.length;
          }
        }
      }
    } else {
      const fileStartRegex = /FILE_START:\s*([^\n\r]+)/g;
      let match;
      let lastValid = null;
      while ((match = fileStartRegex.exec(fullContent)) !== null) {
        const filename = match[1].trim();
        if (isValidFileName(filename)) lastValid = filename;
      }

      if (lastValid && !processedFiles.has(lastValid)) {
        currentFile = lastValid;
        currentFileContent = "";
        lastStreamedLength = 0;
        if (onStream) onStream({ type: "file_start", file: lastValid });
      }
    }
  }

  return {
    push(chunk) {
      if (!chunk) return;
      fullContent += chunk;
      processMetadata();
      if (!currentMetaField) processFiles();
    },
    finalize() {
      if (currentMetaField && currentMetaContent) {
        finalizeMetaField(
          currentMetaField,
          currentMetaContent,
          parsedData,
          onStream
        );
      }
      if (currentFile && currentFileContent && !processedFiles.has(currentFile)) {
        const cleanCode = cleanFileContent(currentFileContent);
        parsedData.files[currentFile] = cleanCode;
        if (onStream) {
          onStream({
            type: "file_complete",
            file: currentFile,
            code: cleanCode,
          });
        }
      }
      return parsedData;
    },
  };
}

module.exports = {
  createStreamParser,
  isValidFileName,
  cleanFileContent,
};
