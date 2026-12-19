/**
 * Incremental SSE Marker Parser
 * Parses INTRO_START/END, TITLE_START/END, EXPLANATION_START/END,
 * SETUP_START/END, UPDATE: op|file, FILE_START/END, and PATCH_START/END markers from LLM streams.
 */

const { applyPatch } = require("./patchApplier");

function findExistingFile(existingFiles = {}, targetName = "") {
  if (!targetName) return undefined;
  const normalized = targetName.replace(/^\//, "");
  if (Object.prototype.hasOwnProperty.call(existingFiles, targetName)) {
    return existingFiles[targetName];
  }
  if (Object.prototype.hasOwnProperty.call(existingFiles, normalized)) {
    return existingFiles[normalized];
  }
  if (Object.prototype.hasOwnProperty.call(existingFiles, `/${normalized}`)) {
    return existingFiles[`/${normalized}`];
  }
  return undefined;
}

function cleanPatchContent(content) {
  return content
    .replace(/^```[\w]*\n/gm, "")
    .replace(/\n```$/gm, "")
    .trim();
}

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

function createStreamParser(onStream, operationMode = "generation", existingFiles = {}) {
  const parsedData = {
    response: "",
    updates: [],
    projectTitle: "",
    explanation: "",
    files: {},
    patchErrors: [],
    setupInstructions: "",
    operationMode,
  };

  let fullContent = "";
  let currentFile = null;
  let currentFileMode = null; // "file" | "patch"
  let currentFileStartIdx = 0;
  let scanFromIndex = 0;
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

  function ensureUpdateRecorded(file, op) {
    const cleanFile = file.replace(/^\//, "");
    const alreadyRecorded = parsedData.updates.some(
      (u) => u.file.replace(/^\//, "") === cleanFile
    );
    if (!alreadyRecorded && isValidFileName(cleanFile)) {
      const update = { operation: op, file: cleanFile };
      parsedData.updates.push(update);
      sentUpdates.add(`${op}|${cleanFile}`);
      if (onStream) {
        onStream({ type: "update", operation: op, file: cleanFile });
      }
    }
  }

  function finalizeCurrentBlock(rawBody) {
    if (currentFileMode === "patch") {
      const cleanPatch = cleanPatchContent(rawBody);
      const originalCode = findExistingFile(existingFiles, currentFile);
      if (originalCode === undefined) {
        const errMsg = `File: ${currentFile} - Cannot apply PATCH_START/PATCH_END because file does not exist. Use FILE_START/FILE_END for new files.`;
        parsedData.patchErrors.push(errMsg);
        if (onStream) {
          onStream({
            type: "file_complete",
            file: currentFile,
            code: "",
            isPatch: true,
            patchFailed: true,
            patchDiff: cleanPatch,
            error: errMsg,
          });
        }
      } else {
        const result = applyPatch(originalCode, cleanPatch, currentFile);
        if (result.success) {
          parsedData.files[currentFile] = result.patchedCode;
          ensureUpdateRecorded(currentFile, "updating");
          if (onStream) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: result.patchedCode,
              isPatch: true,
              patchDiff: cleanPatch,
              appliedCount: result.appliedCount,
            });
          }
        } else {
          parsedData.patchErrors.push(...result.errors);
          if (onStream) {
            onStream({
              type: "file_complete",
              file: currentFile,
              code: originalCode,
              isPatch: true,
              patchFailed: true,
              patchDiff: cleanPatch,
              error: result.errors.join("; "),
            });
          }
        }
      }
    } else {
      const cleanCode = cleanFileContent(rawBody);
      parsedData.files[currentFile] = cleanCode;
      const op =
        findExistingFile(existingFiles, currentFile) !== undefined
          ? "updating"
          : "creating";
      ensureUpdateRecorded(currentFile, op);
      if (onStream) {
        onStream({
          type: "file_complete",
          file: currentFile,
          code: cleanCode,
        });
      }
    }
  }

  function processFiles() {
    if (currentFile) {
      const prefix = currentFileMode === "patch" ? "PATCH" : "FILE";
      const escapedFile = currentFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const startRegex = new RegExp(`${prefix}_START:\\s*${escapedFile}\\s*\\r?\\n`);
      const startMatch = startRegex.exec(fullContent.slice(currentFileStartIdx));
      const startIndex = startMatch ? currentFileStartIdx + startMatch.index : -1;
      const bodyStartIndex = startMatch ? startIndex + startMatch[0].length : -1;

      const endRegex = new RegExp(`(?:${prefix}_END:\\s*${escapedFile}|${prefix}_END)\\b`);
      const endMatch =
        bodyStartIndex !== -1
          ? endRegex.exec(fullContent.slice(bodyStartIndex))
          : null;
      const endIndex = endMatch ? bodyStartIndex + endMatch.index : -1;

      if (endIndex !== -1) {
        const rawBody = fullContent.substring(bodyStartIndex, endIndex);
        finalizeCurrentBlock(rawBody);
        processedFiles.add(currentFile);
        scanFromIndex = endIndex + endMatch[0].length;
        currentFile = null;
        currentFileMode = null;
        currentFileContent = "";
        lastStreamedLength = 0;
        // Check immediately if another FILE_START or PATCH_START follows in the same chunk
        processFiles();
      } else if (bodyStartIndex !== -1) {
        const afterStart = fullContent.substring(bodyStartIndex);
        if (afterStart.length > lastStreamedLength) {
          const newChunk = afterStart.substring(lastStreamedLength);
          if (onStream && newChunk.trim()) {
            onStream({
              type: "code_chunk",
              file: currentFile,
              chunk: newChunk,
              totalLength: afterStart.length,
              isPatch: currentFileMode === "patch",
            });
          }
          currentFileContent = afterStart;
          lastStreamedLength = afterStart.length;
        }
      }
    } else {
      const markerRegex = /(FILE_START|PATCH_START):\s*([^\n\r]+)(?:\r?\n)/g;
      markerRegex.lastIndex = scanFromIndex;
      let match;
      while ((match = markerRegex.exec(fullContent)) !== null) {
        const markerType = match[1];
        const filename = match[2].trim();
        if (isValidFileName(filename) && !processedFiles.has(filename)) {
          currentFile = filename;
          currentFileMode = markerType === "PATCH_START" ? "patch" : "file";
          currentFileStartIdx = match.index;
          currentFileContent = "";
          lastStreamedLength = 0;
          if (onStream) {
            onStream({
              type: "file_start",
              file: filename,
              isPatch: currentFileMode === "patch",
            });
          }
          processFiles();
          break;
        }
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
        finalizeCurrentBlock(currentFileContent);
        processedFiles.add(currentFile);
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
