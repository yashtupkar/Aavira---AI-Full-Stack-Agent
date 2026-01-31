import { useEffect, useRef, useCallback } from "react";
import { Terminal as EditorTerminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { webContainerSingleton } from "./Output";
import "@xterm/xterm/css/xterm.css";

export default function Terminal({ initialCommand, terminalId, isActive }) {
  const terminalContainerRef = useRef(null);
  const terminalRef = useRef(null);
  const fitAddonRef = useRef(null);
  const shellProcessRef = useRef(null);
  const initialCommandRef = useRef(initialCommand);
  const hasRunInitialCommandRef = useRef(false);

  useEffect(() => {
    initialCommandRef.current = initialCommand;
  }, [initialCommand]);

  useEffect(() => {
    if (!isActive) return;
    if (!fitAddonRef.current) return;
    setTimeout(() => {
      if (fitAddonRef.current) {
        fitAddonRef.current.fit();
        if (shellProcessRef.current?.resize && terminalRef.current) {
          shellProcessRef.current.resize({
            cols: terminalRef.current.cols,
            rows: terminalRef.current.rows,
          });
        }
      }
    }, 0);
  }, [isActive]);

  const startTerminal = useCallback(() => {
    if (!terminalContainerRef.current || terminalRef.current) {
      return;
    }

    try {
      const fitAddon = new FitAddon();
      fitAddonRef.current = fitAddon;

      terminalRef.current = new EditorTerminal({
        convertEol: true,
        fontSize: 12,
      });
      terminalRef.current.loadAddon(fitAddon);
      terminalRef.current.open(terminalContainerRef.current);

      setTimeout(() => {
        try {
          if (fitAddonRef.current) {
            fitAddonRef.current.fit();
            if (shellProcessRef.current?.resize && terminalRef.current) {
              shellProcessRef.current.resize({
                cols: terminalRef.current.cols,
                rows: terminalRef.current.rows,
              });
            }
          }
        } catch (error) {
          console.error("Error fitting terminal:", error);
        }
      }, 100);
    } catch (error) {
      console.error("Error starting terminal:", error);
    }
  }, []);

  useEffect(() => {
    if (!terminalContainerRef.current || !terminalRef.current) return;
    const handleResize = () => {
      if (fitAddonRef.current && terminalRef.current) {
        fitAddonRef.current.fit();
        if (shellProcessRef.current?.resize) {
          shellProcessRef.current.resize({
            cols: terminalRef.current.cols,
            rows: terminalRef.current.rows,
          });
        }
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(terminalContainerRef.current);
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const startShell = useCallback(async (terminal) => {
    if (!webContainerSingleton) {
      const checkInterval = setInterval(() => {
        if (webContainerSingleton && terminalRef.current) {
          clearInterval(checkInterval);
          startShell(terminalRef.current);
        }
      }, 100);
      setTimeout(() => clearInterval(checkInterval), 10000);
      return;
    }

    if (shellProcessRef.current) {
      try {
        shellProcessRef.current.kill();
      } finally {
        shellProcessRef.current = null;
      }
    }

    const runInitialCommand = (input) => {
      if (initialCommandRef.current && !hasRunInitialCommandRef.current) {
        input.write(`${initialCommandRef.current}\r`);
        hasRunInitialCommandRef.current = true;
      }
    };

    try {
      if (terminal.rows === 0 || terminal.cols === 0) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (terminal.rows === 0 || terminal.cols === 0) {
          console.warn("Terminal not ready, using default dimensions");
          const shellProcess = await webContainerSingleton.spawn("jsh", {
            terminal: {
              cols: 80,
              rows: 24,
            },
          });
          shellProcessRef.current = shellProcess;
          const input = setupShellIO(shellProcess, terminal);
          runInitialCommand(input);
          return;
        }
      }

      const shellProcess = await webContainerSingleton.spawn("jsh", {
        terminal: {
          cols: terminal.cols || 80,
          rows: terminal.rows || 24,
        },
      });

      shellProcessRef.current = shellProcess;
      const input = setupShellIO(shellProcess, terminal);
      runInitialCommand(input);
    } catch (error) {
      console.error("Error starting shell:", error);
    }
  }, []);

  const setupShellIO = (shellProcess, terminal) => {
    shellProcess.output.pipeTo(
      new WritableStream({
        write(data) {
          if (terminalRef.current) {
            terminalRef.current.write(data);
          }
        },
      }),
    );

    const input = shellProcess.input.getWriter();
    terminal.onData((data) => {
      input.write(data);
    });
    return input;
  };

  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      startTerminal();

      const waitForReady = async () => {
        let attempts = 0;
        while (attempts < 50) {
          if (webContainerSingleton && terminalRef.current && isMounted) {
            await new Promise((resolve) => setTimeout(resolve, 300));
            if (terminalRef.current && isMounted) {
              await startShell(terminalRef.current);
              break;
            }
          }
          await new Promise((resolve) => setTimeout(resolve, 100));
          attempts++;
        }
      };

      await waitForReady();
    };

    initialize();

    return () => {
      isMounted = false;
      if (terminalRef.current) {
        try {
          terminalRef.current.dispose();
        } finally {
          terminalRef.current = null;
        }
      }
      if (shellProcessRef.current) {
        try {
          shellProcessRef.current.kill();
        } finally {
          shellProcessRef.current = null;
        }
      }
    };
  }, [startTerminal, startShell]);

  return (
    <div
      ref={terminalContainerRef}
      id={terminalId ? `terminal-${terminalId}` : "terminal"}
      className="scrollbar-custom terminal-scrollbar  "
      style={{
        width: "100%",
        height: "98%",
        padding: "8px",
      }}
    />
  );
}
