import React, { useState, useEffect, useCallback, useRef } from "react";
import { useAppTheme } from "../context/AppThemeContext";
import FileExplorer from "./WebContainerEditor/FileExplorer";
import EditorPanel from "./WebContainerEditor/EditorPanel";
import TerminalPanel from "./WebContainerEditor/TerminalPanel";
import PreviewPanel from "./WebContainerEditor/PreviewPanel";
import FileSearch from "./WebContainerEditor/FileSearch";
import {
  getWebContainer,
  getCurrentWebContainer,
  mountFiles,
  writeFile,
  deleteFile,
  createDirectory,
  getAllFiles,
  isWebContainerAvailable,
  isCrossOriginIsolated,
  getWebContainerCompatibilityError,
} from "./WebContainerEditor/utils/webcontainerUtils";
import {
  fetchProjectFiles,
  saveProjectFiles,
  convertToWebContainerFormat,
  convertToBackendFormat,
} from "./WebContainerEditor/utils/apiUtils";
import {
  normalizePath,
  getDirectoryPath,
} from "./WebContainerEditor/utils/fileUtils";
import {
  Terminal,
  Code,
  Eye,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";

const WebContainerEditor = ({
  sessionId,
  refetch,
  onError,
  currentGeneratingFile,
  isStreaming,
}) => {
  const { isDarkTheme } = useAppTheme();
  const [webContainer, setWebContainer] = useState(null);
  const [files, setFiles] = useState({});
  const [activeFile, setActiveFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showTerminal, setShowTerminal] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [showFileSearch, setShowFileSearch] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [saveStatus, setSaveStatus] = useState("saved"); // 'saved', 'saving', 'unsaved'

  const webContainerRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const filesWatcherRef = useRef(null);
  const loadedSessionIdRef = useRef(null);
  const initializationRef = useRef(false);

  // Load project files from backend
  const loadProjectFiles = useCallback(
    async (container, sessionIdToLoad) => {
      if (!sessionIdToLoad) {
        console.warn("No sessionId provided to loadProjectFiles");
        return;
      }

      if (!container) {
        console.error("WebContainer not available for loading files");
        setError("WebContainer not initialized");
        return;
      }

      try {
        console.log("Loading project files for session:", sessionIdToLoad);
        setLoading(true);
        setError(null);

        // Fetch files from backend - fetchProjectFiles already converts to object format
        const webContainerFiles = await fetchProjectFiles(sessionIdToLoad);
        console.log(
          "Fetched files from backend:",
          Object.keys(webContainerFiles),
          "Total files:",
          Object.keys(webContainerFiles).length
        );

        // Mount files to WebContainer (this will replace existing files)
        let finalFiles = {};
        if (Object.keys(webContainerFiles).length > 0) {
          console.log("Mounting files to WebContainer...");
          await mountFiles(container, webContainerFiles);
          console.log("Files mounted successfully");

          // After mounting, verify files are in WebContainer by reading them back
          // This ensures files are properly loaded
          const verifiedFiles = {};
          for (const filePath of Object.keys(webContainerFiles)) {
            try {
              const content = await container.fs.readFile(filePath, "utf-8");
              verifiedFiles[filePath] = content;
              console.log(
                `Verified file: ${filePath} (${content.length} chars)`
              );
            } catch (err) {
              console.warn(`Failed to verify file ${filePath}:`, err);
              // Use original content if verification fails
              verifiedFiles[filePath] = webContainerFiles[filePath];
            }
          }

          finalFiles = verifiedFiles;

          // Update state with verified files
          setFiles(verifiedFiles);
          console.log(
            "Files state updated with verified files:",
            Object.keys(verifiedFiles)
          );
        } else {
          console.warn("No files to mount - project might be empty");
          setFiles({});
        }

        // Set active file after files are loaded
        if (Object.keys(finalFiles).length > 0) {
          // Prioritize currentGeneratingFile if provided
          if (currentGeneratingFile) {
            // Try to find the file with normalized path
            const normalizedGeneratingFile = currentGeneratingFile.startsWith(
              "/"
            )
              ? currentGeneratingFile
              : `/${currentGeneratingFile}`;

            const matchingFile = Object.keys(finalFiles).find(
              (path) =>
                path === normalizedGeneratingFile ||
                path.endsWith(normalizedGeneratingFile)
            );
            if (matchingFile) {
              setActiveFile(matchingFile);
              console.log("Set active file to:", matchingFile);
              loadedSessionIdRef.current = sessionIdToLoad;
              setLoading(false);
              console.log("Files loaded successfully");
              return;
            }
          }

          // If no active file is set, choose the first meaningful file
          // Prioritize common entry points
          const entryPoints = [
            "/src/App.jsx",
            "/src/App.js",
            "/src/main.jsx",
            "/src/main.js",
            "/src/index.jsx",
            "/src/index.js",
            "/app.js",
            "/index.html",
            "/package.json",
          ];

          let firstFile = null;
          for (const entryPoint of entryPoints) {
            if (Object.keys(finalFiles).includes(entryPoint)) {
              firstFile = entryPoint;
              break;
            }
          }

          if (!firstFile) {
            firstFile = Object.keys(finalFiles)[0];
          }

          if (firstFile) {
            setActiveFile(firstFile);
            console.log("Set active file to first file:", firstFile);
          }
        }

        loadedSessionIdRef.current = sessionIdToLoad;
        setLoading(false);
        console.log("Files loaded successfully");
      } catch (err) {
        console.error("Error loading project files:", err);
        const errorMessage =
          err.response?.data?.error ||
          err.message ||
          "Failed to load project files";
        setError(errorMessage);
        setLoading(false);
        if (onError) {
          onError(err);
        }
      }
    },
    [currentGeneratingFile, onError]
  );

  // Initialize WebContainer
  useEffect(() => {
    let mounted = true;

    const initializeWebContainer = async () => {
      // First, check if there's an existing WebContainer instance globally
      const existingInstance = getCurrentWebContainer();
      if (existingInstance) {
        webContainerRef.current = existingInstance;
        setWebContainer(existingInstance);

        // If files are already loaded for this session, we're done
        if (loadedSessionIdRef.current === sessionId) {
          setLoading(false);
          setIsBooting(false);
          return;
        }

        // Otherwise, load files for this session
        if (sessionId) {
          await loadProjectFiles(existingInstance, sessionId);
        } else {
          setLoading(false);
          setIsBooting(false);
        }
        return;
      }

      // Prevent multiple simultaneous initializations
      if (initializationRef.current) {
        console.log(
          "WebContainer initialization already in progress, waiting..."
        );
        // Wait a bit and check if initialization completed
        await new Promise((resolve) => setTimeout(resolve, 500));
        const waitedInstance = getCurrentWebContainer();
        if (waitedInstance) {
          webContainerRef.current = waitedInstance;
          setWebContainer(waitedInstance);
          if (sessionId && loadedSessionIdRef.current !== sessionId) {
            await loadProjectFiles(waitedInstance, sessionId);
          }
          setLoading(false);
          setIsBooting(false);
        }
        return;
      }

      // Check if WebContainer is already initialized in this component and files are loaded for this session
      if (webContainerRef.current && loadedSessionIdRef.current === sessionId) {
        // WebContainer already exists and files are loaded for this session
        setWebContainer(webContainerRef.current);
        setLoading(false);
        setIsBooting(false);
        return;
      }

      // Check if WebContainer instance exists but files need to be reloaded
      if (webContainerRef.current && loadedSessionIdRef.current !== sessionId) {
        // WebContainer exists but session changed, reload files
        setWebContainer(webContainerRef.current);
        await loadProjectFiles(webContainerRef.current, sessionId);
        return;
      }

      // WebContainer doesn't exist, need to boot it
      // Double-check that we still need to boot (another component might have booted it)
      const doubleCheckInstance = getCurrentWebContainer();
      if (doubleCheckInstance) {
        webContainerRef.current = doubleCheckInstance;
        setWebContainer(doubleCheckInstance);
        if (sessionId) {
          await loadProjectFiles(doubleCheckInstance, sessionId);
        }
        setLoading(false);
        setIsBooting(false);
        return;
      }

      try {
        initializationRef.current = true;
        setIsBooting(true);
        setError(null);

        // Boot WebContainer (this will reuse existing instance if available)
        const container = await getWebContainer();

        if (!mounted) {
          initializationRef.current = false;
          return;
        }

        webContainerRef.current = container;
        setWebContainer(container);

        // Load files from backend
        if (sessionId) {
          await loadProjectFiles(container, sessionId);
        }

        setLoading(false);
        setIsBooting(false);
        initializationRef.current = false;
      } catch (err) {
        initializationRef.current = false;
        console.error("Error initializing WebContainer:", err);

        // Handle specific error messages
        let errorMessage = "Failed to initialize WebContainer";
        if (
          err.message &&
          err.message.includes("Unable to create more instances")
        ) {
          // Try to get existing instance one more time
          const existingInstance = getCurrentWebContainer();
          if (existingInstance) {
            webContainerRef.current = existingInstance;
            setWebContainer(existingInstance);
            if (sessionId) {
              await loadProjectFiles(existingInstance, sessionId);
            }
            setLoading(false);
            setIsBooting(false);
            return;
          }
          errorMessage =
            "WebContainer instance limit reached. Please refresh the page or close other tabs.";
        } else if (
          err.message &&
          (err.message.includes("SharedArrayBuffer") ||
            err.message.includes("crossOriginIsolated") ||
            err.message.includes("Cross-Origin Isolation") ||
            err.message.includes("postMessage"))
        ) {
          errorMessage =
            "WebContainer requires Cross-Origin Isolation. The server must set Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp headers. Please restart the Vite dev server after configuring these headers.";
        } else if (err.message) {
          errorMessage = err.message;
        }

        setError(errorMessage);
        setIsBooting(false);
        setLoading(false);
        if (onError) {
          onError(err);
        }
      }
    };

    initializeWebContainer();

    return () => {
      mounted = false;
      // Don't cleanup WebContainer instance as it's shared globally
      // Only cleanup component-specific state
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, loadProjectFiles]); // Include loadProjectFiles in dependencies

  // Save files to backend (debounced)
  const saveFiles = useCallback(
    async (filesToSave) => {
      if (!sessionId || !webContainer) return;

      try {
        setSaveStatus("saving");

        // Get all files from WebContainer
        const allFiles = await getAllFiles(webContainer, "/");

        // Save to backend
        await saveProjectFiles(sessionId, allFiles);

        setSaveStatus("saved");
        setFiles(allFiles);

        // Reset status after 2 seconds
        setTimeout(() => {
          setSaveStatus("unsaved");
        }, 2000);
      } catch (err) {
        console.error("Error saving files:", err);
        setSaveStatus("error");
        setError(err.message || "Failed to save files");
      }
    },
    [sessionId, webContainer]
  );

  // Handle file changes
  const handleFileChange = useCallback(
    async (filePath, content) => {
      if (!webContainer) return;

      try {
        // Update local state
        setFiles((prev) => ({
          ...prev,
          [filePath]: content,
        }));

        // Debounce save
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(() => {
          saveFiles();
        }, 2000);
      } catch (err) {
        console.error("Error handling file change:", err);
        setError(err.message || "Failed to update file");
      }
    },
    [webContainer, saveFiles]
  );

  // Handle file creation
  const handleFileCreate = useCallback(
    async (filePath, content = "") => {
      if (!webContainer) {
        setError("WebContainer not initialized");
        return;
      }

      try {
        const normalizedPath = normalizePath(filePath);

        // Check if file already exists
        if (files[normalizedPath]) {
          setError("File already exists");
          return;
        }

        // Create parent directory if it doesn't exist
        const dirPath = getDirectoryPath(normalizedPath);
        if (dirPath !== "/" && dirPath !== normalizedPath) {
          try {
            await webContainer.fs.mkdir(dirPath, { recursive: true });
          } catch (dirError) {
            // Directory might already exist, ignore error
            console.log("Directory creation:", dirError);
          }
        }

        await writeFile(webContainer, normalizedPath, content);

        setFiles((prev) => ({
          ...prev,
          [normalizedPath]: content,
        }));

        setActiveFile(normalizedPath);
        await saveFiles();
      } catch (err) {
        console.error("Error creating file:", err);
        const errorMessage = err.message || "Failed to create file";
        setError(errorMessage);
        if (onError) {
          onError(err);
        }
      }
    },
    [webContainer, files, saveFiles, onError]
  );

  // Handle file deletion
  const handleFileDelete = useCallback(
    async (filePath) => {
      if (!webContainer) {
        setError("WebContainer not initialized");
        return;
      }

      try {
        const normalizedPath = normalizePath(filePath);

        // Check if file exists
        if (!files[normalizedPath]) {
          setError("File not found");
          return;
        }

        await deleteFile(webContainer, normalizedPath);

        setFiles((prev) => {
          const newFiles = { ...prev };
          delete newFiles[normalizedPath];
          return newFiles;
        });

        if (activeFile === normalizedPath) {
          const remainingFiles = Object.keys(files).filter(
            (path) => path !== normalizedPath
          );
          setActiveFile(remainingFiles[0] || null);
        }

        await saveFiles();
      } catch (err) {
        console.error("Error deleting file:", err);
        const errorMessage = err.message || "Failed to delete file";
        setError(errorMessage);
        if (onError) {
          onError(err);
        }
      }
    },
    [webContainer, activeFile, files, saveFiles, onError]
  );

  // Handle file rename
  const handleFileRename = useCallback(
    async (oldPath, newPath) => {
      if (!webContainer) return;

      try {
        const normalizedOldPath = normalizePath(oldPath);
        const normalizedNewPath = normalizePath(newPath);

        // Read old file
        const content = files[normalizedOldPath] || "";

        // Create new file
        await writeFile(webContainer, normalizedNewPath, content);

        // Delete old file
        await deleteFile(webContainer, normalizedOldPath);

        // Update state
        setFiles((prev) => {
          const newFiles = { ...prev };
          newFiles[normalizedNewPath] = content;
          delete newFiles[normalizedOldPath];
          return newFiles;
        });

        if (activeFile === normalizedOldPath) {
          setActiveFile(normalizedNewPath);
        }

        await saveFiles();
      } catch (err) {
        console.error("Error renaming file:", err);
        setError(err.message || "Failed to rename file");
      }
    },
    [webContainer, files, activeFile, saveFiles]
  );

  // Handle folder creation
  const handleFolderCreate = useCallback(
    async (folderPath) => {
      if (!webContainer) return;

      try {
        const normalizedPath = normalizePath(folderPath);
        await createDirectory(webContainer, normalizedPath);
        await saveFiles();
      } catch (err) {
        console.error("Error creating folder:", err);
        setError(err.message || "Failed to create folder");
      }
    },
    [webContainer, saveFiles]
  );

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + P: Open file search
      if ((e.ctrlKey || e.metaKey) && e.key === "p") {
        e.preventDefault();
        setShowFileSearch(true);
      }

      // Ctrl/Cmd + `: Toggle terminal
      if ((e.ctrlKey || e.metaKey) && e.key === "`") {
        e.preventDefault();
        setShowTerminal(!showTerminal);
      }

      // Ctrl/Cmd + S: Save (handled by EditorPanel)
      // Ctrl/Cmd + B: Toggle sidebar (not implemented)
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showTerminal]);

  // Handle streaming file updates
  useEffect(() => {
    if (isStreaming && currentGeneratingFile && webContainer) {
      // File will be updated through the file change handler
      // This effect ensures the file is selected when streaming
      if (files[currentGeneratingFile]) {
        setActiveFile(currentGeneratingFile);
      }
    }
  }, [isStreaming, currentGeneratingFile, files, webContainer]);

  // Check if WebContainer is available and compatible
  const compatibilityError = getWebContainerCompatibilityError();
  if (compatibilityError) {
    const isCrossOriginIssue = compatibilityError.includes(
      "Cross-Origin Isolation"
    );

    return (
      <div className="h-full bg-black flex items-center justify-center">
        <div className="text-center text-white max-w-lg mx-auto p-6">
          <AlertCircle className="mx-auto mb-4 text-yellow-400" size={48} />
          <p className="text-xl mb-3 font-semibold text-yellow-400">
            WebContainer Compatibility Issue
          </p>
          <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
            {compatibilityError}
          </p>

          {isCrossOriginIssue && (
            <div className="text-left bg-zinc-900 p-4 rounded-lg mb-4 border border-zinc-800">
              <p className="text-xs font-semibold text-zinc-400 mb-2">
                Required HTTP Headers:
              </p>
              <code className="text-xs text-green-400 block mb-1">
                Cross-Origin-Opener-Policy: same-origin
              </code>
              <code className="text-xs text-green-400 block">
                Cross-Origin-Embedder-Policy: require-corp
              </code>
              <p className="text-xs text-zinc-500 mt-3">
                These headers have been configured in vite.config.js for
                development. If you're still seeing this error, try:
              </p>
              <ul className="text-xs text-zinc-500 mt-2 list-disc list-inside space-y-1">
                <li>Restarting the Vite dev server</li>
                <li>Clearing browser cache</li>
                <li>Using Chrome or Edge browser</li>
              </ul>
            </div>
          )}

          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded text-sm transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading || isBooting) {
    return (
      <div className="h-full bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <Loader2
            className="animate-spin mx-auto mb-4 text-zinc-400"
            size={32}
          />
          <p className="text-lg mb-2 text-zinc-200">
            {isBooting ? "Booting WebContainer..." : "Loading project..."}
          </p>
          <p className="text-sm text-zinc-400">Please wait</p>
          {isBooting && (
            <p className="text-xs text-zinc-500 mt-2">
              This may take a few seconds on first load
            </p>
          )}
        </div>
      </div>
    );
  }

  // Error state
  if (error && !webContainer) {
    return (
      <div className="h-full bg-black flex items-center justify-center">
        <div className="text-center text-white max-w-md">
          <AlertCircle className="mx-auto mb-4 text-red-400" size={32} />
          <p className="text-lg mb-2 text-red-400">Error</p>
          <p className="text-sm text-zinc-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded text-white transition-colors"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  const theme = isDarkTheme ? "vs-dark" : "light";

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFileSearch(true)}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-sm text-zinc-300 flex items-center gap-2 transition-colors"
            title="Search files (Ctrl+P)"
          >
            <Search size={14} />
            <span className="hidden md:inline">Search Files</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`px-3 py-1.5 rounded text-sm flex items-center gap-2 transition-colors ${
              showPreview
                ? "bg-zinc-700 text-white"
                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            }`}
            title="Toggle Preview"
          >
            <Eye size={14} />
            <span className="hidden md:inline">Preview</span>
          </button>
          <button
            onClick={() => setShowTerminal(!showTerminal)}
            className={`px-3 py-1.5 rounded text-sm flex items-center gap-2 transition-colors ${
              showTerminal
                ? "bg-zinc-700 text-white"
                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            }`}
            title="Toggle Terminal (Ctrl+`)"
          >
            <Terminal size={14} />
            <span className="hidden md:inline">Terminal</span>
          </button>
          <div className="px-3 py-1.5 text-xs text-zinc-400">
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "saved" && "Saved"}
            {saveStatus === "unsaved" && "Unsaved"}
            {saveStatus === "error" && "Error"}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* File Explorer */}
        <div className="w-64 border-r border-zinc-800 shrink-0 bg-zinc-950">
          <FileExplorer
            files={files}
            activeFile={activeFile}
            onFileSelect={setActiveFile}
            onFileCreate={handleFileCreate}
            onFileDelete={handleFileDelete}
            onFileRename={handleFileRename}
            onFolderCreate={handleFolderCreate}
            webContainer={webContainer}
          />
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col bg-black">
          <EditorPanel
            files={files}
            activeFile={activeFile}
            onFileSelect={setActiveFile}
            onFileChange={handleFileChange}
            onFileClose={(filePath) => {
              // File close is handled by EditorPanel internally
            }}
            webContainer={webContainer}
            theme={theme}
          />
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="w-1/2 border-l border-zinc-800 shrink-0 bg-zinc-950">
            <PreviewPanel
              webContainer={webContainer}
              files={files}
              isVisible={showPreview}
              onToggle={() => setShowPreview(false)}
              theme={theme}
            />
          </div>
        )}
      </div>

      {/* Terminal */}
      {showTerminal && (
        <TerminalPanel
          webContainer={webContainer}
          isVisible={showTerminal}
          onToggle={() => setShowTerminal(false)}
        />
      )}

      {/* File Search */}
      <FileSearch
        files={files}
        isOpen={showFileSearch}
        onClose={() => setShowFileSearch(false)}
        onFileSelect={setActiveFile}
      />

      {/* Error Banner */}
      {error && (
        <div className="px-4 py-2 bg-red-950/50 border-t border-red-900 text-red-200 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-300 hover:text-red-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default WebContainerEditor;
