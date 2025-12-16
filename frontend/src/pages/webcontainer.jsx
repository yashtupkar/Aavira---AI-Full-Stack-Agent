import React, { useEffect, useRef, useState } from "react";
import { WebContainer } from "@webcontainer/api";
import Editor from "@monaco-editor/react";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import "@xterm/xterm/css/xterm.css";

const initialFiles = {
  "package.json": {
    file: {
      contents: JSON.stringify(
        {
          name: "wc-react-app",
          type: "module",
          scripts: {
            dev: "vite",
            build: "vite build",
          },
          dependencies: {
            react: "^18.2.0",
            "react-dom": "^18.2.0",
            vite: "^5.0.0",
            "@vitejs/plugin-react": "^4.2.0",
          },
        },
        null,
        2
      ),
    },
  },
  "vite.config.js": {
    file: {
      contents: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});`,
    },
  },
  "index.html": {
    file: {
      contents: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.jsx"></script>
  </body>
</html>`,
    },
  },
  "main.jsx": {
    file: {
      contents: `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
    },
  },
  "App.jsx": {
    file: {
      contents: `import React, { useState } from "react";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div style={{
      fontFamily: 'system-ui',
      padding: '2rem',
      maxWidth: '600px',
      margin: '0 auto'
    }}>
      <h1>Hello from WebContainer! 🚀</h1>
      <p>Edit this file to see live updates.</p>
      <div style={{ marginTop: '2rem' }}>
        <button
          onClick={() => setCount(count + 1)}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '1rem',
            borderRadius: '4px',
            border: 'none',
            background: '#007bff',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          Count: {count}
        </button>
      </div>
    </div>
  );
}

export default App;`,
    },
  },
};

const DB_NAME = "wc-cache";
const STORE_NAME = "npm-cache";
const NM_KEY = "node_modules_tree";
const META_KEY = "cache_meta";
const LOCK_KEY = "lockfile_data";
const LOCK_NAME_KEY = "lockfile_name";

const openDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const idbGet = async (key) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
};

const idbPut = async (key, value) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
};

const idbDelete = async (key) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
};

// Global WebContainer boot promise to prevent multiple boots
let webcontainerPromise = null;

export default function WebContainerPlayground() {
  const [wc, setWc] = useState(null);
  const [selectedFile, setSelectedFile] = useState("App.jsx");
  const [files, setFiles] = useState(initialFiles);
  const [terminalOutput, setTerminalOutput] = useState("");
  const [isBooting, setIsBooting] = useState(true);
  const [serverUrl, setServerUrl] = useState("");
  const iframeRef = useRef(null);
  const terminalRef = useRef(null);
  const hasInitialized = useRef(false);
  const terminalTextRef = useRef("");
  const xtermContainerRef = useRef(null);
  const xtermRef = useRef(null);
  const fitAddonRef = useRef(null);
  const [explorerPaths, setExplorerPaths] = useState([]);
  const [expandedDirs, setExpandedDirs] = useState({});

  useEffect(() => {
    // Prevent double initialization in Strict Mode
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    let devServerProcess = null;
    if (!xtermRef.current) {
      try {
        const term = new XTerm({
          convertEol: true,
          fontFamily: "monospace",
          fontSize: 12,
          theme: { background: "#000000", foreground: "#ffffff" },
        });
        const fit = new FitAddon();
        const links = new WebLinksAddon();
        term.loadAddon(fit);
        term.loadAddon(links);
        xtermRef.current = term;
        fitAddonRef.current = fit;
        if (xtermContainerRef.current) {
          term.open(xtermContainerRef.current);
          try {
            fit.fit();
          } catch {}
        }
        const onResize = () => {
          try {
            fit.fit();
          } catch {}
        };
        window.addEventListener("resize", onResize);
      } catch {}
    }
    const detectPackageManager = async (instance) => {
      try {
        const root = await instance.fs.readdir("/");
        if (root?.includes("yarn.lock")) {
          return {
            program: "yarn",
            installArgs: ["install"],
            devArgs: ["run", "dev"],
          };
        }
        if (root?.includes("pnpm-lock.yaml")) {
          return {
            program: "pnpm",
            installArgs: ["install"],
            devArgs: ["run", "dev"],
          };
        }
      } catch {}
      return {
        program: "npm",
        installArgs: ["install"],
        devArgs: ["run", "dev"],
      };
    };

    const init = async () => {
      try {
        appendToTerminal("🔄 Booting WebContainer...\n");

        // Ensure single boot instance
        if (!webcontainerPromise) {
          try {
            if (navigator.storage && navigator.storage.persist) {
              navigator.storage.persist().catch(() => {});
            }
          } catch {}
          webcontainerPromise = WebContainer.boot({
            workdirName: "wc-react-app",
          });
        }
        const instance = await webcontainerPromise;
        setWc(instance);
        appendToTerminal("✅ WebContainer booted\n");

        appendToTerminal("📦 Mounting files...\n");
        await instance.mount(initialFiles);
        appendToTerminal("✅ Files mounted\n");
try {
  await refreshExplorer(instance);
} catch {}

let installedFromSnapshot = false;
try {
  const snapshotUrl = window.__WC_SNAPSHOT_URL__;
  if (snapshotUrl) {
    appendToTerminal("📦 Restoring from snapshot...\n");
    const res = await fetch(snapshotUrl, { headers: { Accept: "application/octet-stream" } });
    if (res.ok) {
      const buf = await res.arrayBuffer();
      await instance.mount(buf);
      installedFromSnapshot = true;
      appendToTerminal("✅ Snapshot mounted\n");
    }
  }
} catch {}

const pkgContent = initialFiles["package.json"]?.file?.contents ?? "";
const pm = await detectPackageManager(instance);
const meta = (await idbGet(META_KEY)) || null;
const cachedTree = !installedFromSnapshot && meta && meta.pkg === pkgContent ? await idbGet(NM_KEY) : null;

if (cachedTree) {
  appendToTerminal("📦 Restoring dependencies from cache...\n");
  await instance.mount(cachedTree);
  try {
    const lockData = await idbGet(LOCK_KEY);
    const lockName = await idbGet(LOCK_NAME_KEY);
    if (lockData && lockName) {
      await instance.fs.writeFile("/" + lockName, lockData);
    }
  } catch {}
  appendToTerminal("✅ Dependencies restored\n");
} else if (!installedFromSnapshot) {
  appendToTerminal("📥 Installing dependencies...\n");
  let installArgs = pm.installArgs.slice();
  try {
    const hasPkgLock = await instance.fs.readdir("/").then(r => r.includes("package-lock.json")).catch(() => false);
    if (pm.program === "npm" && hasPkgLock) installArgs = ["ci"];
    if (pm.program === "pnpm") installArgs = ["install", "--frozen-lockfile", "--prefer-offline"];
    if (pm.program === "yarn") installArgs = ["install", "--prefer-offline"];
  } catch {}
  const installProcess = await instance.spawn(pm.program, installArgs);

  // Properly handle stream
  const installReader = installProcess.output.getReader();
  const installDecoder = new TextDecoder();
  const readInstallOutput = async () => {
    try {
      while (true) {
        const { done, value } = await installReader.read();
        if (done) break;
        if (typeof value === "string") {
          appendToTerminal(value);
        } else if (value) {
          appendToTerminal(installDecoder.decode(value, { stream: true }));
        }
      }
    } catch (err) {
      console.error("Install output error:", err);
    }
  };
  readInstallOutput();

  const installCode = await installProcess.exit;

  if (installCode !== 0) {
    appendToTerminal("❌ Installation failed\n");
    setIsBooting(false);
    return;
  }

  appendToTerminal("✅ Dependencies installed\n");
  try {
    const nmTree = await instance.export("/node_modules", {
      format: "json",
    });
    await idbPut(NM_KEY, nmTree);
    await idbPut(META_KEY, { pkg: pkgContent });
    for (const name of ["pnpm-lock.yaml", "yarn.lock", "package-lock.json"]) {
      try {
        const data = await instance.fs.readFile("/" + name, "utf-8");
        if (data) {
          const text = typeof data === "string" ? data : new TextDecoder().decode(data);
          await idbPut(LOCK_KEY, text);
          await idbPut(LOCK_NAME_KEY, name);
          break;
        }
      } catch {}
    }
  } catch {}
}
appendToTerminal("🚀 Starting dev server...\n");
        try {
          devServerProcess = await instance.spawn(pm.program, pm.devArgs);
        } catch (e) {
          appendToTerminal(`\n❌ Failed to start dev server: ${e.message}\n`);
          appendToTerminal(
            `Try manually: ${pm.program} ${pm.devArgs.join(" ")}\n`
          );
          setIsBooting(false);
          return;
        }

        // Properly handle dev server stream
        const devReader = devServerProcess.output.getReader();
        const devDecoder = new TextDecoder();
        const readDevOutput = async () => {
          try {
            while (true) {
              const { done, value } = await devReader.read();
              if (done) break;
              if (typeof value === "string") {
                appendToTerminal(value);
              } else if (value) {
                appendToTerminal(devDecoder.decode(value, { stream: true }));
              }
            }
          } catch (err) {
            console.error("Dev server output error:", err);
          }
        };
        readDevOutput();
        (async () => {
          try {
            const code = await devServerProcess.exit;
            if (code !== 0) {
              appendToTerminal(`\n❌ Dev server exited with code ${code}\n`);
              setIsBooting(false);
            }
          } catch {}
        })();

        instance.on("server-ready", (port, url) => {
          setServerUrl(url);
          if (iframeRef.current) {
            iframeRef.current.src = url;
          }
          appendToTerminal(`\n✅ Server ready at ${url}\n`);
          setIsBooting(false);
        });
      } catch (error) {
        console.error("Init error:", error);
        appendToTerminal(`\n❌ Error: ${error.message}\n`);
        setIsBooting(false);
      }
    };

    init();

    return () => {
      if (devServerProcess) {
        devServerProcess.kill().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  const appendToTerminal = (data) => {
    const toString = (d) => {
      if (d == null) return "";
      return typeof d === "string" ? d : String(d);
    };
    const raw = toString(data);
    try {
      if (xtermRef.current) {
        xtermRef.current.write(raw);
      }
    } catch {}
    const translateAnsiToCR = (s) =>
      s
        .replace(/\x1B\[(?:\d+)?G/g, "\r")
        .replace(/\x1B\[\d+;\d+H/g, "\r")
        .replace(/\x1B\[(?:0|1|2)?K/g, "")
        .replace(/\x1B\][^\x07]*(?:\x07|\x1B\\)/g, "");
    const stripRemainingAnsi = (s) =>
      s.replace(/\x1B[@-_][0-?]*[ -/]*[@-~]/g, "");
    const input = stripRemainingAnsi(translateAnsiToCR(raw));
    let text = terminalTextRef.current;
    const parts = input.split("\r");
    if (parts.length > 0) {
      text += parts[0];
      for (let i = 1; i < parts.length; i++) {
        const seg = parts[i];
        const idx = text.lastIndexOf("\n");
        const head = idx >= 0 ? text.slice(0, idx + 1) : "";
        text = head + seg;
      }
    } else {
      text += input;
    }
    terminalTextRef.current = text;
    setTerminalOutput(text);
  };

  const handleSelectFile = async (path) => {
    setSelectedFile(path);
    if (!files[path]) {
      try {
        const content = await wc.fs.readFile(path, "utf-8");
        const value =
          typeof content === "string"
            ? content
            : new TextDecoder().decode(content);
        setFiles((prev) => ({
          ...prev,
          [path]: { file: { contents: value } },
        }));
      } catch {}
    }
  };

  const handleCodeChange = async (value) => {
    if (!wc || value === undefined) return;

    setFiles((prev) => ({
      ...prev,
      [selectedFile]: {
        file: {
          contents: value,
        },
      },
    }));

    try {
      await wc.fs.writeFile(selectedFile, value);
    } catch (error) {
      appendToTerminal(`\n❌ Error writing file: ${error.message}\n`);
    }
  };

  const runCommand = async (cmd) => {
    if (!wc || !cmd.trim()) return;

    appendToTerminal(`\n$ ${cmd}\n`);
    const args = cmd.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
    const program = args[0];
    const commandArgs = args.slice(1).map((arg) => arg.replace(/^"|"$/g, ""));

    try {
      const proc = await wc.spawn(program, commandArgs);

      // Properly handle command output stream
      const reader = proc.output.getReader();
      const decoder = new TextDecoder();
      const readOutput = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (typeof value === "string") {
              appendToTerminal(value);
            } else if (value) {
              appendToTerminal(decoder.decode(value, { stream: true }));
            }
          }
        } catch (err) {
          appendToTerminal(`\nError reading output: ${err.message}\n`);
        }
      };
      readOutput();

      const exitCode = await proc.exit;
      appendToTerminal(`\n[Process exited with code ${exitCode}]\n`);
      try {
        await refreshExplorer(wc);
      } catch {}
    } catch (error) {
      appendToTerminal(`\n❌ Error: ${error.message}\n`);
    }
  };

  const listFilesRecursive = async (instance, base) => {
    const out = [];
    const walk = async (p) => {
      let entries = [];
      try {
        entries = await instance.fs.readdir(p, { withFileTypes: true });
      } catch {
        entries = await instance.fs.readdir(p);
      }
      for (const e of entries) {
        let name = e?.name ?? e;
        const full = p.endsWith("/") ? p + name : p + "/" + name;
        if (name === "node_modules") continue;
        let isDir = false;
        if (e && typeof e.isDirectory === "function") {
          isDir = e.isDirectory();
        } else {
          try {
            const s = await instance.fs.stat(full);
            isDir = s?.type === "dir" || s?.isDirectory?.();
          } catch {}
        }
        if (isDir) {
          await walk(full);
        } else {
          out.push(full.replace(/^\//, ""));
        }
      }
    };
    await walk(base);
    return out;
  };

  const refreshExplorer = async (instance) => {
    const paths = await listFilesRecursive(instance, "/");
    setExplorerPaths(paths);
  };

  const fileList = Object.keys(files);
  const visiblePaths = explorerPaths.length ? explorerPaths : fileList;
  const iconFor = (path) =>
    path.endsWith(".jsx") || path.endsWith(".js")
      ? "📄"
      : path.endsWith(".json")
      ? "⚙️"
      : path.endsWith(".html")
      ? "🌐"
      : "📄";
  const isExpanded = (p) => !!expandedDirs[p];
  const toggleDir = (p) =>
    setExpandedDirs((prev) => ({ ...prev, [p]: !prev[p] }));
  const buildTree = (paths) => {
    const root = { name: "", type: "dir", children: {} };
    for (const p of paths) {
      const parts = p.split("/").filter(Boolean);
      let node = root;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const last = i === parts.length - 1;
        if (!node.children[part]) {
          node.children[part] = last
            ? { name: part, type: "file" }
            : { name: part, type: "dir", children: {} };
        }
        node = node.children[part];
      }
    }
    return root;
  };
  const renderTree = (node, base = "", depth = 0) => {
    if (!node || !node.children) return null;
    const values = Object.values(node.children);
    const dirs = values
      .filter((v) => v.type === "dir")
      .sort((a, b) => a.name.localeCompare(b.name));
    const filesOnly = values
      .filter((v) => v.type === "file")
      .sort((a, b) => a.name.localeCompare(b.name));
    return (
      <>
        {dirs.map((d) => {
          const full = (base ? base + "/" : "") + d.name;
          const expanded = isExpanded(full);
          const arrow = expanded ? "▾" : "▸";
          return (
            <div key={full}>
              <button
                onClick={() => toggleDir(full)}
                className={`w-full text-left px-3 py-1.5 text-sm hover:bg-[#2a2d2e] transition-colors ${
                  selectedFile === full ? "bg-[#37373d]" : ""
                }`}
                style={{ paddingLeft: depth * 12 }}
              >
                <span className="inline-block w-4 mr-2">{arrow}</span>
                <span className="inline-block w-4 mr-2">📁</span>
                {d.name}
              </button>
              {expanded ? renderTree(d, full, depth + 1) : null}
            </div>
          );
        })}
        {filesOnly.map((f) => {
          const full = (base ? base + "/" : "") + f.name;
          return (
            <button
              key={full}
              onClick={() => handleSelectFile(full)}
              className={`w-full text-left px-3 py-1.5 text-sm hover:bg-[#2a2d2e] transition-colors ${
                selectedFile === full ? "bg-[#37373d]" : ""
              }`}
              style={{ paddingLeft: depth * 12 }}
            >
              <span className="inline-block w-4 mr-2">{iconFor(full)}</span>
              {f.name}
            </button>
          );
        })}
      </>
    );
  };

  return (
    <div className="h-screen w-screen bg-[#1e1e1e] text-white flex flex-col">
      {/* Top bar */}
      <div className="h-10 bg-[#323233] border-b border-[#1e1e1e] flex items-center px-4">
        <span className="text-sm font-semibold">WebContainer IDE</span>
        {isBooting && (
          <span className="ml-4 text-xs text-yellow-400">⏳ Starting...</span>
        )}
        {serverUrl && (
          <span className="ml-4 text-xs text-green-400">✓ Running</span>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 bg-[#252526] border-r border-[#1e1e1e] flex flex-col">
          <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Explorer
          </div>
          <div className="flex-1 overflow-y-auto">
            {renderTree(buildTree(visiblePaths))}
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor and Preview */}
          <div className="flex-1 flex overflow-hidden">
            {/* Editor */}
            <div className="flex-1 flex flex-col border-r border-[#1e1e1e]">
              <div className="h-10 bg-[#252526] border-b border-[#1e1e1e] flex items-center px-4">
                <span className="text-sm">{selectedFile}</span>
              </div>
              <div className="flex-1">
                <Editor
                  language={
                    selectedFile.endsWith(".jsx") ||
                    selectedFile.endsWith(".js")
                      ? "javascript"
                      : selectedFile.endsWith(".json")
                      ? "json"
                      : selectedFile.endsWith(".html")
                      ? "html"
                      : "plaintext"
                  }
                  value={files[selectedFile]?.file.contents || ""}
                  onChange={handleCodeChange}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                  }}
                />
              </div>
            </div>

            {/* Preview */}
            <div className="flex-1 flex flex-col bg-white">
              <div className="h-10 bg-[#252526] border-b border-[#1e1e1e] flex items-center px-4">
                <span className="text-sm text-white">Preview</span>
                {serverUrl && (
                  <a
                    href={serverUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto text-xs text-blue-600 hover:underline"
                  >
                    Open in new tab ↗
                  </a>
                )}
              </div>
              <div className="flex-1 relative">
                {isBooting ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <div className="text-4xl mb-4">⏳</div>
                      <div className="text-gray-700">
                        Starting development server...
                      </div>
                    </div>
                  </div>
                ) : (
                  <iframe
                    ref={iframeRef}
                    className="w-full h-full border-0"
                    title="Preview"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Terminal */}
          <div className="h-48 border-t border-[#1e1e1e] flex flex-col bg-[#1e1e1e]">
            <div className="h-10 bg-[#252526] border-b border-[#1e1e1e] flex items-center px-4">
              <span className="text-sm">Terminal</span>
            </div>
            <div ref={terminalRef} className="flex-1 overflow-hidden bg-black">
              <div ref={xtermContainerRef} className="w-full h-full" />
            </div>
            <CommandInput onRun={runCommand} disabled={!wc} />
          </div>
        </div>
      </div>
    </div>
  );
}

function CommandInput({ onRun, disabled }) {
  const [value, setValue] = useState("");

  const handleSubmit = () => {
    if (!value.trim() || disabled) return;
    onRun(value.trim());
    setValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-[#1e1e1e] flex items-center px-2 py-2 bg-[#1e1e1e]">
      <span className="mr-2 text-green-400 font-mono text-sm">$</span>
      <input
        className="bg-transparent flex-1 outline-none font-mono text-sm"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder='Try: "ls", "node -v", "cat package.json"'
        disabled={disabled}
      />
      <button
        onClick={handleSubmit}
        disabled={disabled}
        className="ml-2 px-3 py-1 rounded text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Run
      </button>
    </div>
  );
}
