import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, MessageSquare, Infinity as InfinityIcon } from "lucide-react";

export default function AgentModeSelector({
  selectedMode = "agent",
  onModeSelect,
  theme = "dark",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const modes = [
    {
      id: "agent",
      name: "Agent",
      description: "Implement features",
      icon: InfinityIcon,
      color: "text-blue-400",
    },
    {
      id: "chat",
      name: "Chat",
      description: "Explore & plan",
      icon: MessageSquare,
      color: "text-green-400", // Using green to differentiate, or maybe white/gray
    },
  ];

  const currentMode = modes.find((m) => m.id === selectedMode) || modes[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative group text-sm px-3 h-8 shadow-lg rounded-lg
            focus:outline-none
            transition-all cursor-pointer
            flex items-center justify-center gap-2
            ${
              theme === "light"
                ? "bg-white/70 text-gray-900 hover:bg-white"
                : "bg-zinc-900 backdrop-blur-sm border border-zinc-700 text-white hover:bg-zinc-800"
            }`}
      >
        <currentMode.icon size={16}  />
        <span className="font-medium text-xs">{currentMode.name}</span>
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute bottom-full left-0 mb-2 w-60
              ${
                theme === "light"
                  ? "bg-white border-gray-200"
                  : "bg-zinc-900 border-zinc-800"
              }
              border rounded-xl shadow-xl
              overflow-hidden z-50
              animate-in fade-in slide-in-from-bottom-2 duration-200`}
        >
          <div className="p-1.5 flex flex-col gap-1">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => {
                  onModeSelect(mode.id);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left rounded-lg
                    transition-colors duration-150
                    flex items-start gap-3 group
                    ${
                      theme === "light"
                        ? "hover:bg-gray-100 text-gray-900"
                        : "hover:bg-zinc-800 text-white"
                    }
                    ${
                      selectedMode === mode.id
                        ? theme === "light"
                          ? "bg-gray-100"
                          : "bg-zinc-800"
                        : ""
                    }
                   `}
              >
                <mode.icon
                  size={18}
                  className={`mt-0.5 `}
                />
                <div className="flex flex-col">
                  <span className="text-xs font-medium leading-none mb-1">
                    {mode.name}
                  </span>
                  <span
                    className={`text-xs ${
                      theme === "light" ? "text-gray-500" : "text-zinc-400"
                    }`}
                  >
                    {mode.description}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
