/**
 * WebContainer utility functions
 */
import { WebContainer } from "@webcontainer/api";

// Use window object to persist across hot reloads in development
const getGlobalState = () => {
  if (typeof window !== "undefined") {
    if (!window.__webcontainerState) {
      window.__webcontainerState = {
        instance: null,
        bootingPromise: null,
        bootError: null,
      };
    }
    return window.__webcontainerState;
  }
  // Fallback for SSR or non-browser environments
  return {
    instance: null,
    bootingPromise: null,
    bootError: null,
  };
};

/**
 * Get or create WebContainer instance
 * @returns {Promise<WebContainer>} WebContainer instance
 */
export const getWebContainer = async () => {
  const state = getGlobalState();

  // If we already have an instance, return it
  if (state.instance) {
    return state.instance;
  }

  // If we're already booting, wait for that to complete
  if (state.bootingPromise) {
    try {
      return await state.bootingPromise;
    } catch (error) {
      // If booting failed, allow retry after a delay
      state.bootingPromise = null;
      state.bootError = error;
      throw error;
    }
  }

  // Check for cross-origin isolation before booting
  if (!isCrossOriginIsolated()) {
    throw new Error(
      "WebContainer requires Cross-Origin Isolation. The server must set Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy headers."
    );
  }

  // If there was a previous error, check if it's the "Unable to create more instances" error
  // In that case, wait a bit and try to reuse if instance exists
  if (state.bootError) {
    if (
      state.bootError.message &&
      state.bootError.message.includes("Unable to create more instances")
    ) {
      // Wait a moment and check if instance was created by another component
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (state.instance) {
        state.bootError = null;
        return state.instance;
      }
      throw new Error(
        "WebContainer instance limit reached. Please refresh the page or close other tabs."
      );
    }

    // Check for cross-origin isolation errors
    if (
      state.bootError.message &&
      (state.bootError.message.includes("SharedArrayBuffer") ||
        state.bootError.message.includes("crossOriginIsolated"))
    ) {
      throw new Error(
        "WebContainer requires Cross-Origin Isolation. The server must set Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp headers."
      );
    }

    throw new Error(
      `WebContainer boot failed: ${state.bootError.message}. Please refresh the page.`
    );
  }

  // Start booting
  state.bootingPromise = WebContainer.boot()
    .then((instance) => {
      state.instance = instance;
      state.bootingPromise = null;
      state.bootError = null;
      return instance;
    })
    .catch((error) => {
      state.bootingPromise = null;
      state.bootError = error;
      // Don't throw immediately - allow other components to check
      throw error;
    });

  try {
    return await state.bootingPromise;
  } catch (error) {
    // Re-throw the error
    throw error;
  }
};

/**
 * Reset WebContainer instance (for testing or cleanup)
 */
export const resetWebContainer = () => {
  const state = getGlobalState();
  state.instance = null;
  state.bootingPromise = null;
  state.bootError = null;
};

/**
 * Get current WebContainer instance if it exists
 * @returns {WebContainer|null} WebContainer instance or null
 */
export const getCurrentWebContainer = () => {
  const state = getGlobalState();
  return state.instance;
};

/**
 * Check if WebContainer is available
 * @returns {boolean} True if WebContainer is available
 */
export const isWebContainerAvailable = () => {
  return typeof WebContainer !== "undefined" && WebContainer !== null;
};

/**
 * Check if cross-origin isolation is enabled (required for WebContainer)
 * @returns {boolean} True if cross-origin isolation is enabled
 */
export const isCrossOriginIsolated = () => {
  if (typeof window === "undefined") {
    return false;
  }
  // Check if crossOriginIsolated is available (Chrome 92+)
  // This is the most reliable check
  if (typeof window.crossOriginIsolated !== "undefined") {
    return window.crossOriginIsolated === true;
  }
  // Fallback: Check if SharedArrayBuffer is available
  // Note: SharedArrayBuffer might exist but not be usable without cross-origin isolation
  try {
    return typeof SharedArrayBuffer !== "undefined";
  } catch (e) {
    return false;
  }
};

/**
 * Get WebContainer compatibility error message
 * @returns {string|null} Error message if incompatible, null if compatible
 */
export const getWebContainerCompatibilityError = () => {
  if (!isWebContainerAvailable()) {
    return "WebContainer API is not available. Please use a modern browser.";
  }

  if (!isCrossOriginIsolated()) {
    return "WebContainer requires Cross-Origin Isolation to be enabled. This requires specific HTTP headers (Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy) to be set by the server.";
  }

  return null;
};

/**
 * Mount files to WebContainer
 * @param {WebContainer} container - WebContainer instance
 * @param {Object} files - Files object
 * @returns {Promise<void>}
 */
export const mountFiles = async (container, files) => {
  try {
    await container.mount(files);
  } catch (error) {
    console.error("Error mounting files to WebContainer:", error);
    throw error;
  }
};

/**
 * Write file to WebContainer
 * @param {WebContainer} container - WebContainer instance
 * @param {string} path - File path
 * @param {string} content - File content
 * @returns {Promise<void>}
 */
export const writeFile = async (container, path, content) => {
  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    await container.fs.writeFile(normalizedPath, content, "utf-8");
  } catch (error) {
    console.error("Error writing file to WebContainer:", error);
    throw error;
  }
};

/**
 * Read file from WebContainer
 * @param {WebContainer} container - WebContainer instance
 * @param {string} path - File path
 * @returns {Promise<string>} File content
 */
export const readFile = async (container, path) => {
  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const file = await container.fs.readFile(normalizedPath, "utf-8");
    return file;
  } catch (error) {
    console.error("Error reading file from WebContainer:", error);
    throw error;
  }
};

/**
 * Delete file from WebContainer
 * @param {WebContainer} container - WebContainer instance
 * @param {string} path - File path
 * @returns {Promise<void>}
 */
export const deleteFile = async (container, path) => {
  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    await container.fs.rm(normalizedPath, { recursive: true });
  } catch (error) {
    console.error("Error deleting file from WebContainer:", error);
    throw error;
  }
};

/**
 * Create directory in WebContainer
 * @param {WebContainer} container - WebContainer instance
 * @param {string} path - Directory path
 * @returns {Promise<void>}
 */
export const createDirectory = async (container, path) => {
  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    await container.fs.mkdir(normalizedPath, { recursive: true });
  } catch (error) {
    console.error("Error creating directory in WebContainer:", error);
    throw error;
  }
};

/**
 * Read directory from WebContainer
 * @param {WebContainer} container - WebContainer instance
 * @param {string} path - Directory path
 * @returns {Promise<Object>} Directory contents
 */
export const readDirectory = async (container, path) => {
  try {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return await container.fs.readdir(normalizedPath, { withFileTypes: true });
  } catch (error) {
    console.error("Error reading directory from WebContainer:", error);
    throw error;
  }
};

/**
 * Get all files from WebContainer recursively
 * @param {WebContainer} container - WebContainer instance
 * @param {string} dir - Directory path
 * @returns {Promise<Object>} Files object
 */
export const getAllFiles = async (container, dir = "/") => {
  const files = {};
  const entries = await readDirectory(container, dir);

  for (const entry of entries) {
    const fullPath = dir === "/" ? `/${entry.name}` : `${dir}/${entry.name}`;

    if (entry.isFile()) {
      try {
        files[fullPath] = await readFile(container, fullPath);
      } catch (error) {
        console.warn(`Error reading file ${fullPath}:`, error);
      }
    } else if (entry.isDirectory()) {
      const subFiles = await getAllFiles(container, fullPath);
      Object.assign(files, subFiles);
    }
  }

  return files;
};

/**
 * Detect project type from files
 * @param {Object} files - Files object
 * @returns {string} Project type (react, vue, node, etc.)
 */
export const detectProjectType = (files) => {
  // Check for package.json
  if (files["/package.json"]) {
    try {
      const packageJson = JSON.parse(files["/package.json"]);
      const dependencies = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies,
      };

      if (dependencies.react || dependencies["react-dom"]) {
        return "react";
      }
      if (dependencies.vue) {
        return "vue";
      }
      if (dependencies.next) {
        return "nextjs";
      }
      if (dependencies.express) {
        return "node";
      }
    } catch (error) {
      console.error("Error parsing package.json:", error);
    }
  }

  // Check for vite.config
  if (files["/vite.config.js"] || files["/vite.config.ts"]) {
    return "vite";
  }

  // Check for webpack.config
  if (files["/webpack.config.js"] || files["/webpack.config.ts"]) {
    return "webpack";
  }

  return "unknown";
};

/**
 * Get start command for project
 * @param {Object} files - Files object
 * @returns {string} Start command
 */
export const getStartCommand = (files) => {
  if (files["/package.json"]) {
    try {
      const packageJson = JSON.parse(files["/package.json"]);
      if (packageJson.scripts && packageJson.scripts.start) {
        return "npm start";
      }
      if (packageJson.scripts && packageJson.scripts.dev) {
        return "npm run dev";
      }
    } catch (error) {
      console.error("Error parsing package.json:", error);
    }
  }

  // Default commands based on project type
  const projectType = detectProjectType(files);
  switch (projectType) {
    case "react":
      return "npm start";
    case "vite":
      return "npm run dev";
    case "node":
      return "node server.js";
    default:
      return "npm start";
  }
};
