/**
 * API utility functions for WebContainer Editor
 */
import axios from "axios";

const apiURL = import.meta.env.VITE_BASE_URL;

/**
 * Fetch project files from backend
 * @param {string} sessionId - Project session ID
 * @returns {Promise<Object>} Files object
 */
export const fetchProjectFiles = async (sessionId) => {
  try {
    console.log("Fetching project files for sessionId:", sessionId);
    const response = await axios.get(`${apiURL}/api/projects/${sessionId}`);
    console.log("API Response:", response.data);

    const { files: responseFiles } = response.data;

    if (!responseFiles) {
      console.warn("No files in response, returning empty object");
      return {};
    }

    if (!Array.isArray(responseFiles)) {
      console.error("Server returned invalid files format:", responseFiles);
      throw new Error("Server returned invalid files format");
    }

    if (responseFiles.length === 0) {
      console.warn("No files found in project");
      return {};
    }

    // Convert array format to object format for WebContainer
    const filesObject = {};
    responseFiles.forEach((file) => {
      if (file && file.filename) {
        const path = file.filename.startsWith("/")
          ? file.filename
          : `/${file.filename}`;
        filesObject[path] = file.code || "";
        console.log(`Loaded file: ${path} (${(file.code || "").length} chars)`);
      }
    });

    console.log("Converted files object:", Object.keys(filesObject));
    return filesObject;
  } catch (error) {
    console.error("Error fetching project files:", error);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    throw error;
  }
};

/**
 * Save project files to backend
 * @param {string} sessionId - Project session ID
 * @param {Object} files - Files object from WebContainer
 * @returns {Promise<void>}
 */
export const saveProjectFiles = async (sessionId, files) => {
  try {
    // Convert WebContainer files object to array format for API
    const filesArray = Object.entries(files).map(([filename, code]) => ({
      filename: filename.startsWith("/") ? filename.slice(1) : filename,
      code: typeof code === "string" ? code : code.code || "",
    }));

    await axios.put(`${apiURL}/api/projects/${sessionId}`, {
      files: filesArray,
    });
  } catch (error) {
    console.error("Error saving project files:", error);
    throw error;
  }
};

/**
 * Convert WebContainer file format to backend format
 * @param {Object} webContainerFiles - Files from WebContainer
 * @returns {Array} Files array for backend
 */
export const convertToBackendFormat = (webContainerFiles) => {
  return Object.entries(webContainerFiles).map(([filename, content]) => ({
    filename: filename.startsWith("/") ? filename.slice(1) : filename,
    code: typeof content === "string" ? content : content.code || "",
  }));
};

/**
 * Convert backend format to WebContainer format
 * @param {Array} backendFiles - Files from backend
 * @returns {Object} Files object for WebContainer
 */
export const convertToWebContainerFormat = (backendFiles) => {
  const filesObject = {};
  if (Array.isArray(backendFiles)) {
    backendFiles.forEach((file) => {
      if (file && file.filename) {
        const path = file.filename.startsWith("/")
          ? file.filename
          : `/${file.filename}`;
        filesObject[path] = file.code || "";
      }
    });
  }
  return filesObject;
};
