/**
 * Static & Import Verification Node
 * Validates generated/edited files before completing, catching missing local imports
 * or syntax/bracket mismatches so the self-healing FixerNode can repair them.
 */

function resolveRelativeImport(fromFile, importPath, allFiles) {
  const fromDir = fromFile.includes("/")
    ? fromFile.slice(0, fromFile.lastIndexOf("/"))
    : "";
  const rawParts = (fromDir ? `${fromDir}/${importPath}` : importPath).split("/");
  const stack = [];
  for (const part of rawParts) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  const base = stack.join("/");
  const candidates = [
    base,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.css`,
    `${base}/index.js`,
    `${base}/index.jsx`,
  ];
  return candidates.some((c) => Object.prototype.hasOwnProperty.call(allFiles, c));
}

function checkBalancedDelimiters(code) {
  let curly = 0;
  let paren = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (!inDouble && !inTemplate && ch === "'" && code[i - 1] !== "\\") {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"' && code[i - 1] !== "\\") {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === "`" && code[i - 1] !== "\\") {
      inTemplate = !inTemplate;
      continue;
    }
    if (inSingle || inDouble || inTemplate) continue;

    if (ch === "{") curly++;
    else if (ch === "}") curly--;
    else if (ch === "(") paren++;
    else if (ch === ")") paren--;
  }

  if (curly !== 0) return `Unbalanced curly braces (diff: ${curly})`;
  if (paren !== 0) return `Unbalanced parentheses (diff: ${paren})`;
  return null;
}

async function verifyNode(state, config) {
  const onStream = config?.configurable?.onStream;
  const { intent, existingFiles, modifiedFiles, patchErrors } = state;

  if (intent === "question_only") {
    return { buildErrors: [] };
  }

  if (onStream) {
    onStream({
      type: "agent_phase",
      phase: "verifying",
      message: "Verifying imports and syntax...",
    });
  }

  const mergedFiles = {
    ...(existingFiles || {}),
    ...(modifiedFiles || {}),
  };

  const errors = [...(patchErrors || [])];

  // Only validate files touched in this run (plus App.jsx)
  const filesToCheck = new Set(Object.keys(modifiedFiles || {}));
  if (mergedFiles["App.jsx"]) filesToCheck.add("App.jsx");

  for (const filename of filesToCheck) {
    if (!filename.match(/\.(js|jsx|ts|tsx)$/i)) continue;
    const code = mergedFiles[filename];
    if (!code || typeof code !== "string") continue;

    // 1. Check relative imports resolve to an existing file
    const importRegex = /import\s+(?:[\s\S]*?)\s+from\s+['"](\.[^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(code)) !== null) {
      const importPath = match[1];
      if (!resolveRelativeImport(filename, importPath, mergedFiles)) {
        errors.push(
          `File: ${filename} - Missing local import "${importPath}". Ensure the file exists or remove the broken import.`
        );
      }
    }

    // 2. Check balanced braces / parens (catches truncated output)
    const balanceErr = checkBalancedDelimiters(code);
    if (balanceErr) {
      errors.push(`File: ${filename} - Syntax error: ${balanceErr}`);
    }

    // 3. Ensure component files have an export
    if (
      (filename === "App.jsx" || filename.startsWith("components/")) &&
      !code.includes("export default") &&
      !code.includes("export {")
    ) {
      errors.push(
        `File: ${filename} - Missing export default statement.`
      );
    }
  }

  if (onStream && errors.length > 0) {
    onStream({
      type: "agent_verify_failed",
      errors,
      message: `Found ${errors.length} issue(s), auto-fixing...`,
    });
  }

  return { buildErrors: errors };
}

module.exports = { verifyNode };
