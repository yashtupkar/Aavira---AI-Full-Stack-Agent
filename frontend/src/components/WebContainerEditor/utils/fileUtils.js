/**
 * Utility functions for file operations
 */

/**
 * Build a tree structure from flat file paths
 * @param {Object} files - Object with file paths as keys
 * @returns {Object} Tree structure
 */
export const buildFileTree = (files) => {
  const tree = {};

  Object.keys(files).forEach((path) => {
    const parts = path.split("/").filter(Boolean);
    let current = tree;

    parts.forEach((part, index) => {
      if (!current[part]) {
        current[part] = {
          name: part,
          path: "/" + parts.slice(0, index + 1).join("/"),
          type: index === parts.length - 1 ? "file" : "folder",
          children: index === parts.length - 1 ? null : {},
        };
      }
      if (index < parts.length - 1) {
        current = current[part].children;
      }
    });
  });

  return tree;
};

/**
 * Convert tree structure to array for rendering
 * @param {Object} tree - Tree structure
 * @param {number} level - Current nesting level
 * @returns {Array} Flat array of tree items
 */
export const treeToArray = (tree, level = 0) => {
  const result = [];
  const entries = Object.values(tree).sort((a, b) => {
    // Folders first, then files, both alphabetically
    if (a.type !== b.type) {
      return a.type === "folder" ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });

  entries.forEach((item) => {
    result.push({ ...item, level });
    if (item.children && Object.keys(item.children).length > 0) {
      result.push(...treeToArray(item.children, level + 1));
    }
  });

  return result;
};

/**
 * Get file extension from filename
 * @param {string} filename - File name
 * @returns {string} File extension
 */
export const getFileExtension = (filename) => {
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
};

/**
 * Get language from file extension
 * @param {string} filename - File name
 * @returns {string} Language identifier for Monaco Editor
 */
export const getLanguageFromFilename = (filename) => {
  const ext = getFileExtension(filename);
  const langMap = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    java: "java",
    cpp: "cpp",
    c: "c",
    css: "css",
    html: "html",
    json: "json",
    xml: "xml",
    md: "markdown",
    sh: "shell",
    sql: "sql",
    php: "php",
    rb: "ruby",
    go: "go",
    rs: "rust",
    vue: "vue",
    svelte: "svelte",
    yaml: "yaml",
    yml: "yaml",
    toml: "toml",
    env: "plaintext",
  };
  return langMap[ext] || "plaintext";
};

/**
 * Check if file is a binary file
 * @param {string} filename - File name
 * @returns {boolean} True if binary file
 */
export const isBinaryFile = (filename) => {
  const binaryExtensions = [
    "png",
    "jpg",
    "jpeg",
    "gif",
    "svg",
    "ico",
    "webp",
    "pdf",
    "zip",
    "tar",
    "gz",
    "mp3",
    "mp4",
    "avi",
    "mov",
    "woff",
    "woff2",
    "ttf",
    "eot",
  ];
  return binaryExtensions.includes(getFileExtension(filename));
};

/**
 * Normalize file path
 * @param {string} path - File path
 * @returns {string} Normalized path
 */
export const normalizePath = (path) => {
  if (!path) return "/";
  if (!path.startsWith("/")) return "/" + path;
  return path;
};

/**
 * Get directory path from file path
 * @param {string} filePath - File path
 * @returns {string} Directory path
 */
export const getDirectoryPath = (filePath) => {
  const normalized = normalizePath(filePath);
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length === 0) return "/";
  parts.pop();
  return "/" + parts.join("/");
};

/**
 * Get filename from path
 * @param {string} path - File path
 * @returns {string} Filename
 */
export const getFilename = (path) => {
  const normalized = normalizePath(path);
  const parts = normalized.split("/").filter(Boolean);
  return parts[parts.length - 1] || "";
};

/**
 * Check if path is a directory
 * @param {string} path - Path to check
 * @param {Object} files - Files object
 * @returns {boolean} True if directory
 */
export const isDirectory = (path, files) => {
  const normalized = normalizePath(path);
  return Object.keys(files).some((filePath) => {
    const normalizedFile = normalizePath(filePath);
    return (
      normalizedFile.startsWith(normalized + "/") &&
      normalizedFile !== normalized
    );
  });
};
