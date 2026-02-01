import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  RefreshCw,
  ExternalLink,
  Maximize2,
  Minimize2,
  X,
  AlertCircle,
} from "lucide-react";
import { detectProjectType, getStartCommand } from "./utils/webcontainerUtils";

const PreviewPanel = ({
  webContainer,
  files,
  isVisible,
  onToggle,
  theme = "dark",
}) => {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [serverProcess, setServerProcess] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [serverLogs, setServerLogs] = useState([]);
  const [isMaximized, setIsMaximized] = useState(false);
  const [serverPort, setServerPort] = useState(null);
  const iframeRef = useRef(null);
  const serverProcessRef = useRef(null);

  // Detect project type and start server
  useEffect(() => {
    if (
      !webContainer ||
      !isVisible ||
      !files ||
      Object.keys(files).length === 0
    ) {
      return;
    }

    let checkServerReadyInterval = null;
    let fallbackTimeout = null;
    let mounted = true;

    const startServer = async () => {
      try {
        // Reset state when starting new server
        setPreviewUrl(null);
        setServerPort(null);
        setError(null);
        setServerLogs([]);
        setIsLoading(true);

        // Check if package.json exists
        if (!files["/package.json"]) {
          setError(
            "No package.json found. Please create one to run the project.",
          );
          setIsLoading(false);
          return;
        }

        // Parse package.json to get scripts
        let packageJson;
        try {
          packageJson = JSON.parse(files["/package.json"]);
        } catch (parseError) {
          setError("Invalid package.json file.");
          setIsLoading(false);
          return;
        }

        // Install dependencies first
        setServerLogs((prev) => [...prev, "Installing dependencies..."]);
        const installProcess = await webContainer.spawn("npm", ["install"], {
          output: true,
        });

        installProcess.output.pipeTo(
          new WritableStream({
            write(data) {
              setServerLogs((prev) => [...prev, data]);
            },
          }),
        );

        const installExitCode = await installProcess.exit;
        if (installExitCode !== 0 && !mounted) {
          return;
        }

        // Determine start command and project type
        const projectTypeForPort = detectProjectType(files);
        let startCommand = "npm start";
        let startArgs = [];

        if (packageJson.scripts) {
          if (packageJson.scripts.dev) {
            startCommand = "npm";
            startArgs = ["run", "dev"];
          } else if (packageJson.scripts.start) {
            startCommand = "npm";
            startArgs = ["start"];
          } else if (packageJson.scripts.serve) {
            startCommand = "npm";
            startArgs = ["run", "serve"];
          }
        }

        // Start the server
        setServerLogs((prev) => [
          ...prev,
          `Starting server with: ${startCommand} ${startArgs.join(" ")}`,
        ]);

        const process = await webContainer.spawn(startCommand, startArgs, {
          output: true,
        });

        serverProcessRef.current = process;
        setServerProcess(process);

        // Create a ref to track if URL was set from logs
        let urlSetFromLogs = false;
        const clearIntervalIfNeeded = () => {
          if (urlSetFromLogs && checkServerReadyInterval) {
            clearInterval(checkServerReadyInterval);
          }
        };

        // Handle server output and detect port
        process.output.pipeTo(
          new WritableStream({
            write(data) {
              if (!mounted) return;
              const log = data.trim();
              if (log) {
                setServerLogs((prev) => [...prev, log]);
              }

              // Try to detect port from various log patterns
              let detectedPort = null;
              let detectedUrl = null;

              // Pattern 1: Generic port detection
              const portMatch = log.match(
                /(?:port|listening|serving|running|Local:)\s+(?:on|at|:)?\s*(?:https?:\/\/[^:]+:)?(\d+)/i,
              );
              if (portMatch) {
                detectedPort = parseInt(portMatch[1]);
              }

              // Pattern 2: Full URL detection
              const urlMatch = log.match(
                /(https?:\/\/localhost:\d+|https?:\/\/127\.0\.0\.1:\d+|http:\/\/localhost:\d+|https?:\/\/0\.0\.0\.0:\d+)/,
              );
              if (urlMatch) {
                detectedUrl = urlMatch[1]
                  .replace("0.0.0.0", "localhost")
                  .replace("127.0.0.1", "localhost");
                detectedPort = parseInt(
                  detectedUrl.match(/:(\d+)/)?.[1] || "0",
                );
              }

              // Pattern 3: Vite dev server
              const viteMatch = log.match(/Local:\s+(https?:\/\/[^\s]+)/);
              if (viteMatch && !detectedUrl) {
                detectedUrl = viteMatch[1]
                  .replace("0.0.0.0", "localhost")
                  .replace("127.0.0.1", "localhost");
                detectedPort = parseInt(
                  detectedUrl.match(/:(\d+)/)?.[1] || "0",
                );
              }

              // Pattern 4: Next.js dev server
              const nextMatch = log.match(/- Local:\s+(https?:\/\/[^\s]+)/);
              if (nextMatch && !detectedUrl) {
                detectedUrl = nextMatch[1]
                  .replace("0.0.0.0", "localhost")
                  .replace("127.0.0.1", "localhost");
                detectedPort = parseInt(
                  detectedUrl.match(/:(\d+)/)?.[1] || "0",
                );
              }

              // Set URL and port if detected
              if (detectedUrl) {
                urlSetFromLogs = true;
                setPreviewUrl((prevUrl) => {
                  if (!prevUrl) {
                    setIsLoading(false);
                    setTimeout(clearIntervalIfNeeded, 100);
                    return detectedUrl;
                  }
                  return prevUrl;
                });
              }

              // Update port state if detected
              if (detectedPort) {
                setServerPort((prevPort) => {
                  if (!prevPort) {
                    return detectedPort;
                  }
                  return prevPort;
                });
              }
            },
          }),
        );

        // Wait for process to exit (if it does)
        process.exit.then((code) => {
          if (!mounted) return;
          if (code !== 0) {
            setError(`Server exited with code ${code}`);
            setIsLoading(false);
          }
        });

        // Fallback: Poll for port detection if URL wasn't set from logs
        checkServerReadyInterval = setInterval(() => {
          if (!mounted) {
            clearInterval(checkServerReadyInterval);
            return;
          }

          setServerPort((currentPort) => {
            if (currentPort) {
              setPreviewUrl((prevUrl) => {
                if (!prevUrl) {
                  const url = `http://localhost:${currentPort}`;
                  setIsLoading(false);
                  clearInterval(checkServerReadyInterval);
                  return url;
                }
                return prevUrl;
              });
            }
            return currentPort;
          });
        }, 1000);

        // Fallback: set default port after timeout if no port detected
        fallbackTimeout = setTimeout(() => {
          if (!mounted) return;

          setServerPort((currentPort) => {
            if (!currentPort) {
              const defaultPorts = {
                react: 3000,
                vite: 5173,
                nextjs: 3000,
                node: 3000,
                vue: 5173,
              };
              const port = defaultPorts[projectTypeForPort] || 3000;
              if (!mounted) return currentPort;
              setPreviewUrl(`http://localhost:${port}`);
              setIsLoading(false);
              return port;
            }
            return currentPort;
          });
          if (checkServerReadyInterval) {
            clearInterval(checkServerReadyInterval);
          }
        }, 10000);
      } catch (err) {
        if (!mounted) return;
        console.error("Error starting server:", err);
        setError(err.message || "Failed to start server");
        setIsLoading(false);
        setServerLogs((prev) => [
          ...prev,
          `Error: ${err.message || "Failed to start server"}`,
        ]);
      }
    };

    startServer();

    // Cleanup function
    return () => {
      mounted = false;
      if (checkServerReadyInterval) {
        clearInterval(checkServerReadyInterval);
      }
      if (fallbackTimeout) {
        clearTimeout(fallbackTimeout);
      }
      if (serverProcessRef.current) {
        try {
          serverProcessRef.current.kill();
        } catch (err) {
          console.error("Error killing server process:", err);
        }
      }
    };
  }, [webContainer, isVisible, files]);

  const handleRefresh = useCallback(() => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  }, []);

  const handleOpenInNewTab = useCallback(() => {
    if (previewUrl) {
      window.open(previewUrl, "_blank");
    }
  }, [previewUrl]);

  if (!isVisible) return null;

  return (
    <div
      className={`bg-zinc-950 flex flex-col ${
        isMaximized ? "fixed inset-0 z-50" : "h-full"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-zinc-300">Preview</span>
          {isLoading && (
            <RefreshCw size={14} className="text-zinc-400 animate-spin" />
          )}
          {error && (
            <AlertCircle size={14} className="text-red-400" title={error} />
          )}
        </div>
        <div className="flex items-center gap-2">
          {previewUrl && (
            <>
              <button
                onClick={handleRefresh}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>
              <button
                onClick={handleOpenInNewTab}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"
                title="Open in new tab"
              >
                <ExternalLink size={14} />
              </button>
            </>
          )}
          <button
            onClick={() => setIsMaximized(!isMaximized)}
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"
            title={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"
            title="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative bg-white">
        {isLoading && !previewUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950">
            <div className="text-center text-white">
              <RefreshCw
                className="animate-spin mx-auto mb-4 text-zinc-400"
                size={32}
              />
              <p className="text-lg mb-2 text-zinc-200">Starting server...</p>
              <p className="text-sm text-zinc-400">Please wait</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 p-4">
            <div className="text-center text-white max-w-md">
              <AlertCircle className="mx-auto mb-4 text-red-400" size={32} />
              <p className="text-lg mb-2 text-red-400">Error</p>
              <p className="text-sm text-zinc-400 mb-4">{error}</p>
              <div className="bg-zinc-900 border border-zinc-800 rounded p-4 text-left text-xs text-zinc-300 max-h-64 overflow-y-auto">
                <p className="font-semibold mb-2">Server Logs:</p>
                {serverLogs.map((log, index) => (
                  <div key={index} className="mb-1 font-mono">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {previewUrl && !error && (
          <iframe
            ref={iframeRef}
            src={previewUrl}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
            title="Preview"
          />
        )}

        {!previewUrl && !isLoading && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950">
            <div className="text-center text-white">
              <p className="text-lg mb-2 text-zinc-200">No preview available</p>
              <p className="text-sm text-zinc-400">
                Start a server to see the preview
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Server Logs (collapsible) */}
      {serverLogs.length > 0 && (
        <div className="bg-zinc-900 border-t border-zinc-800 max-h-32 overflow-y-auto">
          <div className="px-4 py-2 text-xs text-zinc-400 font-mono">
            {serverLogs.map((log, index) => (
              <div key={index} className="mb-1">
                {log}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviewPanel;
