/**
 * Search/Replace Patch Applier
 * Parses <<<<<<< SEARCH / ======= / >>>>>>> REPLACE hunks and applies them
 * to existing file contents using exact match with a line-trimmed fallback.
 */

function normalizeNewlines(str) {
  return (str || "").replace(/\r\n/g, "\n");
}

/**
 * Parse SEARCH/REPLACE blocks from raw patch text using a line state machine.
 * @param {string} rawPatch
 * @returns {Array<{ search: string, replace: string }>}
 */
function parseSearchReplaceBlocks(rawPatch) {
  const lines = normalizeNewlines(rawPatch).split("\n");
  const blocks = [];
  let mode = "NONE"; // NONE | SEARCH | REPLACE
  let searchLines = [];
  let replaceLines = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "<<<<<<< SEARCH") {
      mode = "SEARCH";
      searchLines = [];
      replaceLines = [];
      continue;
    }
    if (mode === "SEARCH" && trimmed === "=======") {
      mode = "REPLACE";
      continue;
    }
    if (mode === "REPLACE" && trimmed === ">>>>>>> REPLACE") {
      blocks.push({
        search: searchLines.join("\n"),
        replace: replaceLines.join("\n"),
      });
      mode = "NONE";
      searchLines = [];
      replaceLines = [];
      continue;
    }

    if (mode === "SEARCH") {
      searchLines.push(line);
    } else if (mode === "REPLACE") {
      replaceLines.push(line);
    }
  }

  return blocks;
}

/**
 * Apply a single SEARCH/REPLACE hunk to code.
 * Tier 1: Exact substring match.
 * Tier 2: Line-trimmed match (tolerant of minor indentation differences).
 */
function applyHunk(code, search, replace) {
  const normCode = normalizeNewlines(code);
  const normSearch = normalizeNewlines(search);
  const normReplace = normalizeNewlines(replace);

  if (normSearch === "") {
    if (normCode === "") {
      return { ok: true, code: normReplace };
    }
    return {
      ok: false,
      error: "Empty SEARCH block cannot be applied to a non-empty file.",
    };
  }

  // Tier 1: Exact match
  const exactIdx = normCode.indexOf(normSearch);
  if (exactIdx !== -1) {
    const patched =
      normCode.slice(0, exactIdx) +
      normReplace +
      normCode.slice(exactIdx + normSearch.length);
    return { ok: true, code: patched };
  }

  // Tier 2: Line-trimmed match
  const codeLines = normCode.split("\n");
  const searchLines = normSearch.split("\n");
  const trimmedSearch = searchLines.map((l) => l.trim());

  if (searchLines.length > 0 && searchLines.length <= codeLines.length) {
    for (let i = 0; i <= codeLines.length - searchLines.length; i++) {
      let matched = true;
      for (let j = 0; j < searchLines.length; j++) {
        if (codeLines[i + j].trim() !== trimmedSearch[j]) {
          matched = false;
          break;
        }
      }
      if (matched) {
        const replaceLines = normReplace === "" ? [] : normReplace.split("\n");
        const updatedLines = [
          ...codeLines.slice(0, i),
          ...replaceLines,
          ...codeLines.slice(i + searchLines.length),
        ];
        return { ok: true, code: updatedLines.join("\n") };
      }
    }
  }

  const preview = normSearch.split("\n").slice(0, 2).join(" | ").slice(0, 100);
  return {
    ok: false,
    error: `Could not find matching code block starting with: "${preview}"`,
  };
}

/**
 * Apply all SEARCH/REPLACE blocks in rawPatch to originalCode.
 * @param {string} originalCode
 * @param {string} rawPatch
 * @param {string} filename
 * @returns {{ success: boolean, patchedCode: string, appliedCount: number, totalCount: number, errors: string[] }}
 */
function applyPatch(originalCode, rawPatch, filename = "") {
  const blocks = parseSearchReplaceBlocks(rawPatch);
  if (blocks.length === 0) {
    return {
      success: false,
      patchedCode: originalCode || "",
      appliedCount: 0,
      totalCount: 0,
      errors: [
        `File: ${filename} - No valid <<<<<<< SEARCH / ======= / >>>>>>> REPLACE blocks found inside PATCH_START/PATCH_END.`,
      ],
    };
  }

  let currentCode = normalizeNewlines(originalCode || "");
  let appliedCount = 0;
  const errors = [];

  for (let i = 0; i < blocks.length; i++) {
    const { search, replace } = blocks[i];
    const result = applyHunk(currentCode, search, replace);
    if (result.ok) {
      currentCode = result.code;
      appliedCount++;
    } else {
      errors.push(
        `File: ${filename} (hunk ${i + 1}/${blocks.length}) - ${result.error}`
      );
    }
  }

  return {
    success: errors.length === 0,
    patchedCode: currentCode,
    appliedCount,
    totalCount: blocks.length,
    errors,
  };
}

module.exports = {
  parseSearchReplaceBlocks,
  applyHunk,
  applyPatch,
};
