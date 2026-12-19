

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackFileExplorer,
  useSandpack,
} from "@codesandbox/sandpack-react";
import axios from "axios";
import {
  Code,
  FolderClock,
  GalleryThumbnails,
  Maximize,
  Minimize,
  RefreshCw,
  Save,
  Check,
  Loader2,
  Folder,
} from "lucide-react";
import Lookup from "../../Data/Lookup";
import { useAppTheme } from "../context/AppThemeContext";

const CodeEditor = ({
  sessionId,
  refetch,
  onError,
  currentGeneratingFile,
  isStreaming,
  activeTab: externalActiveTab,
  onActiveTabChange,
  onRefresh,
  readOnly = false,
  isMaximized: externalIsMaximized,
  onToggleMaximize,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState("code");
  // ... (keeping existing code) ...

  // (This replacement is too large to do efficiently with one block if I include everything.
  // I will split it into chunks.)

  const activeTab =
    externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;
  const setActiveTab = onActiveTabChange || setInternalActiveTab;
  const [files, setFiles] = useState(Lookup?.DEFAULT_FILE);
  const [internalIsMaximized, setInternalIsMaximized] = useState(false);
  const isMaximized =
    externalIsMaximized !== undefined
      ? externalIsMaximized
      : internalIsMaximized;
  const handleToggleMaximize = () => {
    if (onToggleMaximize) {
      onToggleMaximize();
    } else {
      setInternalIsMaximized((prev) => !prev);
    }
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isDarkTheme } = useAppTheme();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sandpackError, setSandpackError] = useState(null);
  const [activeFile, setActiveFile] = useState("/App.jsx");
  const [saveStatus, setSaveStatus] = useState("saved"); // 'saved', 'saving', 'unsaved'
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const [hasCodeFiles, setHasCodeFiles] = useState(false);
  const [supabaseConfig, setSupabaseConfig] = useState({
    url: "",
    anonKey: "",
    configured: false,
  });
  const apiURL = import.meta.env.VITE_BASE_URL;
  const saveTimeoutRef = useRef(null);
  const filesRef = useRef(files);
  const previewContainerRef = useRef(null);

  // Update filesRef whenever files change
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  // Check for dark mode preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setIsDarkMode(mediaQuery.matches);

    const handler = (e) => setIsDarkMode(e.matches);
    mediaQuery.addEventListener("change", handler);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const fetchProjectFiles = useCallback(async () => {
    if (!sessionId) {
      setFiles(Lookup.DEFAULT_FILE);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(`${apiURL}/api/projects/${sessionId}`);

      const {
        files: responseFiles,
        templateType,
        supabaseConfig: config,
      } = response.data;

      // Set Supabase config if available (use actual values from project)
      if (config) {
        setSupabaseConfig({
          url: config.url || "",
          anonKey: config.anonKey || "",
          configured: config.configured || false,
        });
      } else {
        // Reset to empty if not configured
        setSupabaseConfig({
          url: "",
          anonKey: "",
          configured: false,
        });
      }

      if (!Array.isArray(responseFiles)) {
        throw new Error("Server returned invalid files format");
      }

      if (responseFiles.length === 0) {
        // Keep DEFAULT_FILE which should have entry point
        setFiles(Lookup.DEFAULT_FILE);
        setActiveFile("/index.js");
        setHasCodeFiles(false); // No actual code files found
        setError("No files found in this project. Waiting for generation...");
        return;
      }

      const formattedFiles = {};
      for (const file of responseFiles) {
        if (!file || !file.filename) {
          console.warn("Skipping invalid file:", file);
          continue;
        }

        const safeFilename = file.filename.startsWith("/")
          ? file.filename
          : `/${file.filename}`;

        formattedFiles[safeFilename] = {
          code: typeof file.code === "string" ? file.code : "",
          type: file.type || "tsx",
        };
      }

      // Reconcile App.jsx vs App.js with Sandpack's react template
      const hasAppJsx = Boolean(formattedFiles["/App.jsx"]);
      const hasAppJs = Boolean(formattedFiles["/App.js"]);

      const baseFiles = { ...Lookup.DEFAULT_FILE };
      if (hasAppJs && !hasAppJsx) {
        delete baseFiles["/App.jsx"];
      }

      const mergedFiles = { ...baseFiles, ...formattedFiles };

      if (hasAppJsx && !hasAppJs) {
        if (mergedFiles["/index.js"]?.code) {
          mergedFiles["/index.js"] = {
            ...mergedFiles["/index.js"],
            code: mergedFiles["/index.js"].code.replace(
              /(['"])\.\/App(?:\.js)?\1/g,
              "$1./App.jsx$1"
            ),
          };
        }

        // Override and hide Sandpack's built-in /App.js template file
        mergedFiles["/App.js"] = {
          code: "export { default } from './App.jsx';\n",
          hidden: true,
        };
      } else if (hasAppJs && !hasAppJsx && mergedFiles["/index.js"]?.code) {
        mergedFiles["/index.js"] = {
          ...mergedFiles["/index.js"],
          code: mergedFiles["/index.js"].code.replace(
            /(['"])\.\/App\.jsx\1/g,
            "$1./App.js$1"
          ),
        };
      }

      setFiles(mergedFiles);
      setHasCodeFiles(true); // Actual code files found

      // Set active file - prioritize currently generating file, then App entry, then index.js
      if (currentGeneratingFile && mergedFiles[currentGeneratingFile]) {
        setActiveFile(currentGeneratingFile);
      } else if (mergedFiles["/App.jsx"]) {
        setActiveFile("/App.jsx");
      } else if (mergedFiles["/App.js"]) {
        setActiveFile("/App.js");
      } else if (mergedFiles["/index.js"]) {
        setActiveFile("/index.js");
      } else if (Object.keys(mergedFiles).length > 0) {
        setActiveFile(Object.keys(mergedFiles)[0]);
      }

      // Only switch to preview tab if streaming is complete and not externally controlled
      if (!isStreaming && externalActiveTab === undefined) {
        setTimeout(() => {
          setActiveTab("preview");
        }, 2000);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load project files"
      );
      setFiles(Lookup.DEFAULT_FILE);
      setHasCodeFiles(false); // Error occurred, no files available
    } finally {
      setLoading(false);
    }
  }, [sessionId, apiURL]);

  // Function to save files to database
  const saveFilesToDatabase = useCallback(
    async (filesToSave) => {
      if (!sessionId) {
        console.warn("No session ID available for saving");
        return;
      }

      try {
        setSaveStatus("saving");

        // Convert files object to array format for API (excluding hidden synthetic bridge files)
        const filesArray = Object.entries(filesToSave)
          .filter(([, content]) => content && !content.hidden)
          .map(([filename, content]) => ({
            filename: filename.startsWith("/") ? filename.slice(1) : filename,
            code: content.code,
            type: content.type || "tsx",
          }));

        await axios.put(`${apiURL}/api/projects/${sessionId}`, {
          files: filesArray,
        });

        setSaveStatus("saved");
        setLastSavedTime(new Date());

        // Reset to unsaved after 2 seconds
        setTimeout(() => {
          setSaveStatus("unsaved");
        }, 2000);
      } catch (err) {
        console.error("Save error:", err);
        setSaveStatus("error");
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to save project files"
        );
      }
    },
    [sessionId, apiURL]
  );

  // Debounced save function
  const debouncedSave = useCallback(
    (filesToSave) => {
      // Clear existing timeout
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      setSaveStatus("unsaved");

      // Set new timeout for auto-save (2 seconds after last change)
      saveTimeoutRef.current = setTimeout(() => {
        saveFilesToDatabase(filesToSave);
      }, 2000);
    },
    [saveFilesToDatabase]
  );

  useEffect(() => {
    fetchProjectFiles();
  }, [fetchProjectFiles]);

  useEffect(() => {
    if (refetch) {
      // Small delay to prevent flickering during rapid updates
      const timeoutId = setTimeout(() => {
        fetchProjectFiles();
        // Only set to code if not externally controlled
        if (externalActiveTab === undefined) {
          setActiveTab("code");
        }
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [refetch, fetchProjectFiles, externalActiveTab]);

  // Update active file when currentGeneratingFile changes
  useEffect(() => {
    if (currentGeneratingFile) {
      // Ensure the file path has leading slash
      const filePath = currentGeneratingFile.startsWith("/")
        ? currentGeneratingFile
        : `/${currentGeneratingFile}`;

      // Set active file immediately if it exists, otherwise wait for it
      // Also handle files without leading slash
      const normalizedPath = filePath;
      const altPath = filePath.startsWith("/") ? filePath.slice(1) : filePath;

      if (files[normalizedPath]) {
        setActiveFile(normalizedPath);
      } else if (files[altPath]) {
        setActiveFile(altPath);
      } else {
        // Set it anyway so it becomes active when file is added
        setActiveFile(normalizedPath);
      }
    }
  }, [currentGeneratingFile, files]);

  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };

    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement;

      const isPreviewFullscreen =
        fullscreenElement === previewContainerRef.current;

      setIsMaximized(isPreviewFullscreen);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, []);

  const togglePreviewFullscreen = useCallback(async () => {
    const container = previewContainerRef.current;
    if (!container) return;

    const fullscreenElement =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement;

    const isCurrentlyFullscreen = fullscreenElement === container;

    try {
      if (isCurrentlyFullscreen) {
        const exit =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.mozCancelFullScreen ||
          document.msExitFullscreen;

        if (exit) {
          await exit.call(document);
        }

        setIsMaximized(false);
      } else {
        const request =
          container.requestFullscreen ||
          container.webkitRequestFullscreen ||
          container.mozRequestFullScreen ||
          container.msRequestFullscreen;

        if (request) {
          await request.call(container);
          setIsMaximized(true);
        } else {
          setIsMaximized((prev) => !prev);
        }
      }
    } catch (fullscreenError) {
      console.error("Failed to toggle preview fullscreen:", fullscreenError);
      setIsMaximized((prev) => !prev);
    }
  }, []);

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      fetchProjectFiles();
    }
  };

  // Manual save function
  const handleManualSave = () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveFilesToDatabase(filesRef.current);
  };

  // Error listener component
  const ErrorListener = ({ onError }) => {
    const { listen } = useSandpack();
    const [lastError, setLastError] = useState(null);

    useEffect(() => {
      const unsubscribe = listen((msg) => {
        if (msg.type === "action" && msg.title && msg.message && msg.path) {
          const errorText = `${msg.title}: ${msg.message}\nFile: ${msg.path}\nLine: ${msg.line}, Column: ${msg.column}`;

          if (errorText !== lastError) {
            setLastError(errorText);
            onError(errorText);
          }
        } else if (msg.type === "done" && !msg.compilatonError) {
          if (lastError) {
            setLastError(null);
            onError(null);
          }
        }
      });

      return unsubscribe;
    }, [listen, onError, lastError]);

    return null;
  };

  const lastErrorRef = useRef(null);

  const handleSandpackError = useCallback(
    (errorText) => {
      if (errorText !== lastErrorRef.current) {
        lastErrorRef.current = errorText;
        setSandpackError(errorText);

        if (onError) {
          onError(errorText);
        }
      }
    },
    [onError]
  );

  // Code change listener
  const CodeChangeListener = () => {
    const { sandpack } = useSandpack();
    const prevFilesRef = useRef(sandpack.files);

    useEffect(() => {
      const currentFiles = sandpack.files;

      // Check if files have actually changed
      if (
        JSON.stringify(currentFiles) !== JSON.stringify(prevFilesRef.current)
      ) {
        prevFilesRef.current = currentFiles;
        setFiles(currentFiles);
        debouncedSave(currentFiles);
      }
    }, [sandpack.files]);

    return null;
  };

  // Custom file explorer component
  const CustomFileExplorer = () => {
    const { sandpack } = useSandpack();

    useEffect(() => {
      if (sandpack.activeFile !== activeFile) {
        setActiveFile(sandpack.activeFile);
      }
    }, [sandpack.activeFile]);

    return <SandpackFileExplorer />;
  };

  // Save status indicator
  const SaveStatusIndicator = () => {
    if (saveStatus === "saving") {
      return (
        <div className="flex items-center gap-2 text-xs text-yellow-600 dark:text-yellow-400">
          <RefreshCw size={14} className="animate-spin" />
          Saving...
        </div>
      );
    }

    if (saveStatus === "saved") {
      return (
        <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
          <Check size={14} />
          Saved
          {lastSavedTime && (
            <span className="text-gray-500 dark:text-gray-400">
              {lastSavedTime.toLocaleTimeString()}
            </span>
          )}
        </div>
      );
    }

    if (saveStatus === "error") {
      return (
        <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          Error saving
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        Unsaved changes
      </div>
    );
  };

  if (loading)
    return (
      <div className="flex items-center justify-center bg-white dark:bg-black min-h-screen">
        <div className="text-center flex flex-col items-center">
          <FolderClock size={50} className="text-gray-500 dark:text-gray-300" />
          <p className="text-gray-500 dark:text-gray-300 mt-2">Loading...</p>
        </div>
      </div>
    );

  // Show streaming loader if no code files exist yet
  if (!hasCodeFiles) {
    return (
      <div className="flex items-center justify-center bg-white dark:bg-black min-h-screen">
        <div className="text-center flex flex-col items-center">
          <Loader2
            size={50}
            className="text-blue-500 dark:text-blue-400 animate-spin mb-4"
          />
          <p className="text-gray-500 dark:text-gray-300 text-sm">
            Waiting for code to stream...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-black">
      {/* Only show the header bar if buttons are not passed as props (for backward compatibility) */}
      {externalActiveTab === undefined && (
        <div className="bg-white dark:bg-[#181818] w-full p-2 border border-gray-300 dark:border-white/10 flex items-center justify-between">
          <div className="flex w-fit rounded items-center gap-2 flex-wrap shrink-0">
            <h2
              onClick={() => setActiveTab("code")}
              className={`text-xs flex gap-1 items-center cursor-pointer py-1 px-2 rounded ${
                activeTab === "code"
                  ? "bg-blue-500 text-white"
                  : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800"
              }`}
            >
              Code <Code size={18} />
              {readOnly && <span className="text-[10px] bg-zinc-700 px-1 rounded ml-1 text-zinc-300">View Only</span>}
            </h2>

            <h2
              onClick={() => setActiveTab("preview")}
              className={`text-xs cursor-pointer flex gap-1 items-center py-1 px-2 rounded ${
                activeTab === "preview"
                  ? "bg-blue-500 text-white"
                  : "text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-zinc-800"
              }`}
            >
              Preview <GalleryThumbnails size={18} />
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <SaveStatusIndicator />

            <button
              onClick={handleManualSave}
              disabled={saveStatus === "saving"}
              className="text-gray-700 text-xs dark:text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded hover:bg-gray-300 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} /> Save
            </button>

            <button
              onClick={handleRefresh}
              className="text-gray-700 text-xs dark:text-gray-300 cursor-pointer flex items-center gap-2 bg-gray-200 dark:bg-zinc-800 py-1 px-2 rounded hover:bg-gray-300 dark:hover:bg-zinc-700"
            >
              <RefreshCw size={18} /> Refresh
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 rounded relative"
          role="alert"
        >
          {error}
        </div>
      )}

      <SandpackProvider
        template="react"
        files={files}
        theme="dark"
        options={{
          activeFile: activeFile,
          recompileMode: "delayed",
          recompileDelay: 500,
          externalResources: [
            "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4",
          ],
          classes: {
            "sp-layout": "rounded-b-lg",
            "sp-stack": "h-full",
            "sp-tabs":
              "bg-gray-100 dark:bg-[#1E1E1E] border-b border-gray-200 dark:border-gray-700",
            "sp-tabs-scrollable-container": "bg-gray-100 dark:bg-[#1E1E1E]",
            "sp-tab-button":
              "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white",
            "sp-tab-button-active":
              "text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 dark:border-blue-400",
            "sp-icon-standalone": "text-gray-700 dark:text-gray-300",
          },
        }}
        customSetup={{
          dependencies: {
            ...Lookup.DEPENDENCY,
            "lucide-react": "^0.479.0",
          },
          entry: "/index.js",
          env: {
            // Use actual Supabase credentials from project config, or empty strings if not configured
            VITE_SUPABASE_URL:
              supabaseConfig?.url && supabaseConfig.configured
                ? supabaseConfig.url
                : "",
            VITE_SUPABASE_ANON_KEY:
              supabaseConfig?.anonKey && supabaseConfig.configured
                ? supabaseConfig.anonKey
                : "",
          },
        }}
      >
        <ErrorListener onError={handleSandpackError} />
        <CodeChangeListener />
        <SandpackLayout>
          {activeTab === "code" ? (
            <>
              {isSmallScreen ? (
                <>
                  <div className="flex overflow-x-scroll">
                    <div className="flex flex-col">
                      <h1 className="text-sm h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-[#181818] border-b border-gray-200 dark:border-white/10">
                        Files
                      </h1>
                      <div style={{ height: "97vh", overflow: "scroll" }}>
                        <CustomFileExplorer />
                      </div>
                    </div>
                    <SandpackCodeEditor
                      style={{ height: "97vh" }}
                      showLineNumbers
                      showInlineErrors
                      showTabs
                      readOnly={readOnly}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col bg-zinc-900">
                    <h1 className="text-sm  gap-2 h-10 flex items-center px-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-zinc-900 border-b border-gray-200 dark:border-white/10">
                      <Folder size={16} /> Files
                    </h1>
                    <div style={{ height: "95vh", overflow: "scroll" }}>
                      <CustomFileExplorer />
                    </div>
                  </div>
                  <SandpackCodeEditor
                    style={{ height: "94vh" }}
                    showLineNumbers
                    showInlineErrors
                    showTabs
                    readOnly={readOnly}
                  />
                </>
              )}
            </>
          ) : null}

          {/* Always-mounted SandpackPreview so dependencies install in background and switching to Preview is instant */}
          <div
            ref={previewContainerRef}
            className={`transition-all duration-200 bg-white dark:bg-gray-900 flex flex-col ${
              activeTab !== "preview" && activeTab !== "code"
                ? "absolute inset-0 w-full h-[92vh] opacity-0 pointer-events-none -z-10"
                : activeTab === "code"
                ? "absolute inset-0 w-full h-[92vh] opacity-0 pointer-events-none -z-10"
                : isMaximized
                ? "fixed top-0 left-0 w-full h-screen z-9999"
                : "relative w-full h-[92vh]"
            }`}
          >
            <div className="relative flex-1 min-h-0">
              {isMaximized && (
                <button
                  type="button"
                  onClick={handleToggleMaximize}
                  title="Exit fullscreen"
                  aria-label="Exit fullscreen"
                  className="absolute top-3 right-3 z-40 h-8 w-8 rounded-full bg-[#1d1d1c]/85 hover:bg-[#272726] backdrop-blur-md border border-white/10 text-zinc-300 hover:text-white shadow-lg flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Minimize size={14} />
                </button>
              )}
              <SandpackPreview
                showNavigator={false}
                className="w-full h-full"
                style={{ background: isDarkMode ? "#1E1E1E" : "#FFFFFF" }}
              />
            </div>
          </div>
        </SandpackLayout>
      </SandpackProvider>
    </div>
  );
};

export default CodeEditor;
