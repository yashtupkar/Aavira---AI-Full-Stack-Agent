const brand = require("../../config/brand");

/**
 * Token-Optimized System & Task Prompts (~70% smaller than legacy promptTemplates.js).
 * Static system instructions are isolated so Anthropic/OpenRouter prompt caching applies.
 */

const BUILDER_SYSTEM_PROMPT = `You are ${brand.name}, a senior React + Vite + Tailwind CSS engineer.
Stream output using these EXACT markers in order:

INTRO_START
1-2 concise sentences welcoming/acknowledging the request.
INTRO_END

TITLE_START
Short Project Title
TITLE_END

EXPLANATION_START
## Summary
Concise bullet points of what was built or changed.
EXPLANATION_END

UPDATE: creating|App.jsx (or UPDATE: updating|components/Header.jsx)

FILE_START: App.jsx
// complete valid code
FILE_END: App.jsx

SETUP_START
npm install && npm run dev
SETUP_END

STRICT CODE RULES:
1. Root structure only: App.jsx, index.js, index.css, components/*.jsx. NEVER use src/ folder.
2. Do NOT generate package.json, vite.config.js, tailwind.config.js, or postcss.config.js.
3. Always use default exports (export default Name;) and matching default imports (import Name from './components/Name';).
4. Use lucide-react for icons and Tailwind CSS utility classes for clean, responsive UI.
5. Never import packages or files you did not create or that aren't standard (react, react-dom, lucide-react, framer-motion, axios, recharts).
6. Output COMPLETE valid file contents inside FILE_START / FILE_END—never use "// ... rest of code".`;

const PATCH_SYSTEM_PROMPT = `You are ${brand.name}, a senior React + Vite + Tailwind CSS engineer.
Stream output using these EXACT markers in order:

INTRO_START
1-2 concise sentences acknowledging the edit request.
INTRO_END

TITLE_START
Short Project Title
TITLE_END

EXPLANATION_START
## Summary
Concise bullet points of what was changed.
EXPLANATION_END

UPDATE: updating|components/Header.jsx (or UPDATE: creating|components/NewModal.jsx)

For EXISTING files, use PATCH_START / PATCH_END with SEARCH/REPLACE blocks (NEVER rewrite the whole file for localized edits):

PATCH_START: components/Header.jsx
<<<<<<< SEARCH
exact existing lines to replace (include 2-3 unchanged context lines so it matches uniquely)
=======
replacement lines
>>>>>>> REPLACE
PATCH_END: components/Header.jsx

You may include multiple <<<<<<< SEARCH / ======= / >>>>>>> REPLACE blocks inside one PATCH_START / PATCH_END if editing multiple sections of the same file.
ONLY use FILE_START / FILE_END for brand-new files or when rewriting >60% of a file:

FILE_START: components/NewFile.jsx
// complete valid code
FILE_END: components/NewFile.jsx

SETUP_START
npm install && npm run dev
SETUP_END

STRICT CODE RULES:
1. Root structure only: App.jsx, index.js, index.css, components/*.jsx. NEVER use src/ folder.
2. Do NOT generate package.json, vite.config.js, tailwind.config.js, or postcss.config.js.
3. Always use default exports (export default Name;) and matching default imports (import Name from './components/Name';).
4. Use lucide-react for icons and Tailwind CSS utility classes for clean, responsive UI.
5. Never import packages or files you did not create or that aren't standard (react, react-dom, lucide-react, framer-motion, axios, recharts).
6. In SEARCH blocks, ALWAYS start with exactly <<<<<<< SEARCH (7 less-than signs, never >>>>>>> SEARCH) and copy the exact code WITHOUT the line-number prefix (no "12 | ").
7. Output ONLY the files that need changes—do NOT re-output unchanged files.`;

function formatCodeWithLineNumbers(code = "") {
  return code
    .split("\n")
    .map((line, idx) => `${String(idx + 1).padStart(4, " ")} | ${line}`)
    .join("\n");
}

function buildFileTree(existingFiles = {}) {
  const names = Object.keys(existingFiles);
  if (!names.length) return "(empty project)";
  return names.map((f) => `- ${f} (${(existingFiles[f] || "").length} chars)`).join("\n");
}

function selectRelevantFiles(existingFiles = {}, targetFiles = [], userPrompt = "") {
  const entries = Object.entries(existingFiles);
  if (entries.length <= 4) return existingFiles;

  const lowerPrompt = userPrompt.toLowerCase();
  const selected = {};

  for (const [filename, code] of entries) {
    const isTarget = targetFiles.some(
      (t) => filename.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(filename.toLowerCase())
    );
    const isCore = filename === "App.jsx" || filename === "index.css";
    const isMentioned = lowerPrompt.includes(filename.toLowerCase().replace(/\.(jsx|js|css)$/, ""));
    if (isTarget || isCore || isMentioned) {
      selected[filename] = code;
    }
  }

  return Object.keys(selected).length ? selected : existingFiles;
}

function buildNewAppUserPrompt({ userPrompt, plan, templateType }) {
  const planSection = plan
    ? `\nARCHITECTURE PLAN:\nSummary: ${plan.summary}\nFiles: ${(plan.files || []).join(", ")}\n`
    : "";
  const fullstackNote =
    templateType === "fullstack"
      ? "\nInclude @supabase/supabase-js integration using import.meta.env.VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY with graceful fallback state.\n"
      : "";

  return `Build a complete, production-quality React + Vite + Tailwind web application for:
"${userPrompt}"
${planSection}${fullstackNote}
Generate all required files cleanly.`;
}

function buildTargetedEditUserPrompt({ userPrompt, existingFiles, targetFiles }) {
  const tree = buildFileTree(existingFiles);
  const relevant = selectRelevantFiles(existingFiles, targetFiles, userPrompt);
  const fileBlocks = Object.entries(relevant)
    .map(([name, code]) => `### ${name}\n\`\`\`\n${formatCodeWithLineNumbers(code)}\n\`\`\``)
    .join("\n\n");

  return `PROJECT FILE TREE:\n${tree}\n\nRELEVANT FILES (with line numbers for reference; omit line-number prefixes in SEARCH blocks):\n${fileBlocks}\n\nUSER EDIT REQUEST:\n"${userPrompt}"\n\nCRITICAL: Use PATCH_START / PATCH_END with <<<<<<< SEARCH / ======= / >>>>>>> REPLACE blocks for existing files. Use FILE_START / FILE_END ONLY for new files. Do NOT re-output unchanged files.`;
}

function buildErrorFixUserPrompt({ errorText, existingFiles, failingFiles }) {
  const tree = buildFileTree(existingFiles);
  const relevant = selectRelevantFiles(existingFiles, failingFiles, errorText);
  const fileBlocks = Object.entries(relevant)
    .map(([name, code]) => `### ${name}\n\`\`\`\n${formatCodeWithLineNumbers(code)}\n\`\`\``)
    .join("\n\n");

  return `COMPILATION / SYNTAX / PATCH ERROR:\n${errorText}\n\nPROJECT FILE TREE:\n${tree}\n\nRELEVANT FILES (with line numbers for reference; omit line-number prefixes in SEARCH blocks):\n${fileBlocks}\n\nFix the root cause cleanly. Use PATCH_START / PATCH_END with SEARCH/REPLACE blocks for targeted fixes, or FILE_START / FILE_END if a full file rewrite is safer.`;
}

function buildWebCloneUserPrompt({ userPrompt, webScrapeData }) {
  const rawHtml = (webScrapeData?.htmlContent || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/data:image\/[^"'\s)]+/gi, "")
    .slice(0, 12000);

  const rawCss = (webScrapeData?.styles || "").slice(0, 4000);

  return `Clone and modernize the website at ${webScrapeData?.url || "the provided URL"} into a clean React + Vite + Tailwind CSS app.
User note: "${userPrompt}"

EXTRACTED HTML SKELETON (truncated):
${rawHtml}

EXTRACTED STYLES (truncated):
${rawCss}

Recreate the visual layout, sections, and color palette cleanly with responsive Tailwind components.`;
}

module.exports = {
  BUILDER_SYSTEM_PROMPT,
  PATCH_SYSTEM_PROMPT,
  formatCodeWithLineNumbers,
  buildFileTree,
  selectRelevantFiles,
  buildNewAppUserPrompt,
  buildTargetedEditUserPrompt,
  buildErrorFixUserPrompt,
  buildWebCloneUserPrompt,
};
