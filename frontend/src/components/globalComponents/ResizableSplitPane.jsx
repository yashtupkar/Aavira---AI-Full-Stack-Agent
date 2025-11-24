import React, { useState, useRef, useEffect, useCallback } from "react";

const ResizableSplitPane = ({
  children,
  defaultLeftWidth = 35,
  minLeftWidth = 25,
  minRightWidth = 25,
  storageKey = null,
}) => {
  const [leftWidth, setLeftWidth] = useState(() => {
    if (storageKey && typeof window !== "undefined") {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = parseFloat(saved);
        if (
          !isNaN(parsed) &&
          parsed >= minLeftWidth &&
          parsed <= 100 - minRightWidth
        ) {
          return parsed;
        }
      }
    }
    return defaultLeftWidth;
  });

  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);
  const dividerRef = useRef(null);

  // Save to localStorage when width changes
  useEffect(() => {
    if (storageKey && typeof window !== "undefined") {
      localStorage.setItem(storageKey, leftWidth.toString());
    }
  }, [leftWidth, storageKey]);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDragging || !containerRef.current) return;

      const container = containerRef.current;
      const containerRect = container.getBoundingClientRect();
      const newLeftWidth =
        ((e.clientX - containerRect.left) / containerRect.width) * 100;

      // Enforce minimum widths
      const clampedWidth = Math.max(
        minLeftWidth,
        Math.min(100 - minRightWidth, newLeftWidth)
      );

      setLeftWidth(clampedWidth);
    },
    [isDragging, minLeftWidth, minRightWidth]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Prevent text selection while dragging
  useEffect(() => {
    if (isDragging) {
      document.body.style.userSelect = "none";
    } else {
      document.body.style.userSelect = "";
    }
    return () => {
      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  if (!children || !Array.isArray(children) || children.length !== 2) {
    console.warn("ResizableSplitPane expects exactly 2 children");
    return <div>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      className="flex w-full h-screen relative"
      style={{ userSelect: isDragging ? "none" : "auto" }}
    >
      {/* Left Panel */}
      <div
        className="shrink-0 overflow-visible"
        style={{
          width: `${leftWidth}%`,
          minWidth: `${minLeftWidth}%`,
          maxWidth: `${100 - minRightWidth}%`,
        }}
      >
        {children[0]}
      </div>

      {/* Divider */}
      <div
        ref={dividerRef}
        onMouseDown={handleMouseDown}
        className={`relative w-0.5 ml-2 cursor-col-resize rounded-full bg-gray-200 dark:bg-zinc-800 transition-all duration-200 ease-out group ${
          isDragging
            ? "bg-blue-500 dark:bg-blue-500"
            : "hover:bg-blue-500/60 dark:hover:bg-blue-500/60"
        }`}
        style={{
          userSelect: "none",
        }}
        role="separator"
        aria-label="Resize panels"
        aria-orientation="vertical"
      >
        {/* Hover / drag indicator */}
        <div className="absolute inset-y-0 -left-3 -right-3 flex items-center justify-center pointer-events-none">
          <div
            className={`rounded-full transition-all h-10 w-1  duration-200 ease-out shadow-none ${
              isDragging
                ? "h-10 w-1 bg-blue-500 dark:bg-blue-400 shadow-[0_0_0_1px_rgba(59,130,246,0.6)]"
                : "h-10 w-1   bg-zinc-700 hover:bg-blue-500/60 dark:hover:bg-blue-500/60"
            }`}
          />
        </div>
      </div>

      {/* Right Panel */}
      <div
        className="flex-1 overflow-hidden"
        style={{
          width: `${100 - leftWidth}%`,
          minWidth: `${minRightWidth}%`,
        }}
      >
        {children[1]}
      </div>
    </div>
  );
};

export default ResizableSplitPane;
