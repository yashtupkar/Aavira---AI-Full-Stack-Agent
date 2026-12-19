import React, { useState, useCallback, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { X, Circle } from "lucide-react";
import { getLanguageFromFilename } from "./utils/fileUtils";

const EditorPanel = ({
  files,
  activeFile,
  onFileSelect,
  onFileChange,
  onFileClose,
  webContainer,
  theme = "vs-dark",
}) => {
  const [openTabs, setOpenTabs] = useState([]);
  const [editorContent, setEditorContent] = useState({});
  const editorRefs = useRef({});
  const saveTimeoutRef = useRef(null);

  // Initialize open tabs with active file
  useEffect(() => {
    if (activeFile) {
      setOpenTabs((prev) => {
        if (!prev.includes(activeFile)) {
          return [...prev, activeFile];
        }
        return prev;
      });
    }
  }, [activeFile]);

  // Load file content when files change or when file is opened
  useEffect(() => {
    const loadFileContent = async (filePath) => {
      // If file exists in files state, use it
      if (files[filePath] !== undefined) {
        setEditorContent((prev) => {
          // Only update if content is different to avoid unnecessary re-renders
          if (prev[filePath] !== files[filePath]) {
            return {
              ...prev,
              [filePath]: files[filePath],
            };
          }
          return prev;
        });
      } else if (webContainer) {
        // Try to load from WebContainer if not in state
        try {
          const content = await webContainer.fs.readFile(filePath, "utf-8");
          setEditorContent((prev) => ({
            ...prev,
            [filePath]: content,
          }));
          console.log(`Loaded file ${filePath} from WebContainer`);
        } catch (error) {
          console.error(
            `Error loading file ${filePath} from WebContainer:`,
            error
          );
        }
      }
    };

    // Load content for all open tabs
    openTabs.forEach((tab) => {
      if (!editorContent[tab] || files[tab] !== editorContent[tab]) {
        loadFileContent(tab);
      }
    });
  }, [openTabs, files, webContainer]);

  const handleEditorChange = useCallback(
    (value, filePath) => {
      setEditorContent((prev) => ({
        ...prev,
        [filePath]: value || "",
      }));

      // Debounced save
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        if (webContainer && filePath) {
          try {
            await webContainer.fs.writeFile(filePath, value || "", "utf-8");
            if (onFileChange) {
              onFileChange(filePath, value || "");
            }
          } catch (error) {
            console.error(`Error saving file ${filePath}:`, error);
          }
        }
      }, 1000);
    },
    [webContainer, onFileChange]
  );

  const handleEditorDidMount = useCallback((editor, monaco, filePath) => {
    editorRefs.current[filePath] = editor;

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      const content = editor.getValue();
      handleEditorChange(content, filePath);
    });

    // Format document
    editor.addCommand(
      monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF,
      () => {
        editor.getAction("editor.action.formatDocument")?.run();
      }
    );
  }, []);

  const handleTabClose = useCallback(
    (e, filePath) => {
      e.stopPropagation();
      setOpenTabs((prev) => prev.filter((tab) => tab !== filePath));
      if (activeFile === filePath && openTabs.length > 1) {
        const currentIndex = openTabs.indexOf(filePath);
        const newActiveFile =
          currentIndex > 0
            ? openTabs[currentIndex - 1]
            : openTabs[currentIndex + 1];
        onFileSelect(newActiveFile);
      } else if (activeFile === filePath && openTabs.length === 1) {
        onFileSelect(null);
      }
      if (onFileClose) {
        onFileClose(filePath);
      }
    },
    [activeFile, openTabs, onFileSelect, onFileClose]
  );

  const getFileName = (path) => {
    const parts = path.split("/").filter(Boolean);
    return parts[parts.length - 1] || path;
  };

  const hasUnsavedChanges = (filePath) => {
    return (
      editorContent[filePath] !== undefined &&
      files[filePath] !== editorContent[filePath]
    );
  };

  if (!activeFile) {
    return (
      <div className="h-full bg-black flex items-center justify-center text-zinc-500">
        <div className="text-center">
          <p className="text-lg mb-2 text-zinc-400">No file open</p>
          <p className="text-sm text-zinc-500">
            Select a file from the explorer to start editing
          </p>
        </div>
      </div>
    );
  }

  const currentContent =
    editorContent[activeFile] !== undefined
      ? editorContent[activeFile]
      : files[activeFile] || "";

  return (
    <div className="h-full bg-black flex flex-col">
      {/* Tabs */}
      <div className="flex items-center bg-zinc-900 border-b border-zinc-800 overflow-x-auto">
        {openTabs.map((filePath) => (
          <div
            key={filePath}
            onClick={() => onFileSelect(filePath)}
            className={`flex items-center gap-2 px-4 py-2 cursor-pointer border-r border-zinc-800 transition-colors ${
              activeFile === filePath
                ? "bg-black text-white"
                : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800"
            }`}
          >
            <span className="text-sm whitespace-nowrap">
              {getFileName(filePath)}
            </span>
            {hasUnsavedChanges(filePath) && (
              <Circle size={8} className="fill-yellow-500 text-yellow-500" />
            )}
            <button
              onClick={(e) => handleTabClose(e, filePath)}
              className="ml-2 hover:bg-zinc-700 rounded p-0.5 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={getLanguageFromFilename(activeFile)}
          value={currentContent}
          theme={theme}
          onChange={(value) => handleEditorChange(value, activeFile)}
          onMount={(editor, monaco) =>
            handleEditorDidMount(editor, monaco, activeFile)
          }
          options={{
            fontSize: 14,
            minimap: { enabled: true },
            lineNumbers: "on",
            renderLineHighlight: "all",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: "on",
            formatOnPaste: true,
            formatOnType: true,
            suggestOnTriggerCharacters: true,
            acceptSuggestionOnEnter: "on",
            snippetSuggestions: "top",
            wordBasedSuggestions: "all",
            quickSuggestions: {
              other: true,
              comments: true,
              strings: true,
            },
          }}
        />
      </div>
    </div>
  );
};

export default EditorPanel;
