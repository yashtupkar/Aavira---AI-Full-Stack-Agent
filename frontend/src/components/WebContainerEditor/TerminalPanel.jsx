import React, { useEffect, useRef, useState } from "react";
import {
  Terminal as TerminalIcon,
  X,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import "@xterm/xterm/css/xterm.css";

const TerminalPanel = ({ webContainer, isVisible, onToggle }) => {
  const terminalRef = useRef(null);
  const terminalInstanceRef = useRef(null);
  const fitAddonRef = useRef(null);
  const shellProcessRef = useRef(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    if (!webContainer || !terminalRef.current || !isVisible) return;

    const initTerminal = async () => {
      try {
        // Create terminal instance
        const terminal = new Terminal({
          theme: {
            background: "#000000",
            foreground: "#d4d4d4",
            cursor: "#aeafad",
            selection: "#3f3f46",
            black: "#000000",
            red: "#cd3131",
            green: "#0dbc79",
            yellow: "#e5e510",
            blue: "#2472c8",
            magenta: "#bc3fbc",
            cyan: "#11a8cd",
            white: "#e5e5e5",
            brightBlack: "#71717a",
            brightRed: "#f14c4c",
            brightGreen: "#23d18b",
            brightYellow: "#f5f543",
            brightBlue: "#3b8eea",
            brightMagenta: "#d670d6",
            brightCyan: "#29b8db",
            brightWhite: "#e5e5e5",
          },
          fontSize: 14,
          fontFamily: 'Consolas, "Courier New", monospace',
          cursorBlink: true,
          cursorStyle: "block",
          allowTransparency: true,
        });

        // Add fit addon
        const fitAddon = new FitAddon();
        terminal.loadAddon(fitAddon);
        fitAddonRef.current = fitAddon;

        // Add web links addon
        const webLinksAddon = new WebLinksAddon();
        terminal.loadAddon(webLinksAddon);

        // Open terminal in DOM
        terminal.open(terminalRef.current);
        terminalInstanceRef.current = terminal;

        // Fit terminal to container
        fitAddon.fit();

        // Spawn shell process (jsh is the WebContainer shell)
        const shellProcess = await webContainer.spawn("jsh", [], {
          terminal: {
            cols: terminal.cols,
            rows: terminal.rows,
          },
        });

        shellProcessRef.current = shellProcess;

        // Handle shell output
        shellProcess.output.pipeTo(
          new WritableStream({
            write(data) {
              terminal.write(data);
            },
          })
        );

        // Handle terminal input
        const input = shellProcess.input.getWriter();
        terminal.onData((data) => {
          input.write(data);
        });

        // Handle resize
        const handleResize = () => {
          if (fitAddonRef.current && terminalInstanceRef.current) {
            fitAddonRef.current.fit();
            if (shellProcessRef.current) {
              shellProcessRef.current.resize({
                cols: terminalInstanceRef.current.cols,
                rows: terminalInstanceRef.current.rows,
              });
            }
          }
        };

        window.addEventListener("resize", handleResize);
        const resizeObserver = new ResizeObserver(handleResize);
        if (terminalRef.current) {
          resizeObserver.observe(terminalRef.current);
        }

        // Cleanup function
        return () => {
          window.removeEventListener("resize", handleResize);
          resizeObserver.disconnect();
          terminal.dispose();
          if (shellProcessRef.current) {
            shellProcessRef.current.kill();
          }
        };
      } catch (error) {
        console.error("Error initializing terminal:", error);
        if (terminalRef.current) {
          terminalRef.current.innerHTML = `
            <div style="padding: 20px; color: #f14c4c;">
              Error initializing terminal: ${error.message}
            </div>
          `;
        }
      }
    };

    const cleanup = initTerminal();

    return () => {
      if (cleanup) {
        cleanup.then((cleanupFn) => {
          if (cleanupFn) cleanupFn();
        });
      }
    };
  }, [webContainer, isVisible]);

  if (!isVisible && isMinimized) return null;

  return (
    <div
      className={`bg-black border-t border-zinc-800 flex flex-col ${
        isMaximized ? "fixed inset-0 z-50" : isMinimized ? "h-8" : "h-64"
      }`}
    >
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <TerminalIcon size={16} className="text-zinc-400" />
          <span className="text-sm font-semibold text-zinc-300">Terminal</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsMinimized(!isMinimized);
              setIsMaximized(false);
            }}
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"
            title={isMinimized ? "Restore" : "Minimize"}
          >
            {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
          </button>
          <button
            onClick={() => {
              setIsMaximized(!isMaximized);
              setIsMinimized(false);
            }}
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
      {!isMinimized && (
        <div
          ref={terminalRef}
          className="flex-1 w-full bg-black"
          style={{ minHeight: "200px" }}
        />
      )}
    </div>
  );
};

export default TerminalPanel;
