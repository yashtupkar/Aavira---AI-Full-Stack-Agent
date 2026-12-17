import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  Check,
  Layout,
  Layers,
  Code2,
  Bot,
  ShoppingCart,
  FileText,
} from "lucide-react";

export default function TemplateSelector({
  onTemplateSelect,
  selectedTemplate = "frontend",
  theme = "light",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [maxMode, setMaxMode] = useState(false);
  const dropdownRef = useRef(null);

  const templates = [
    {
      id: "frontend",
      name: "Frontend",
      description: "React frontend application",
      icon: Layout,
    },
    {
      id: "fullstack",
      name: "Fullstack",
      description: "React + Supabase backend",
      icon: Layers,
    },

    {
      id: "landing",
      name: "Landing Page",
      description: "HTML + CSS Full Landing page",
      icon: FileText,
    },

  ];

  const selectedTemplateData = templates.find((t) => t.id === selectedTemplate);

  const handleTemplateSelect = (templateId) => {
    setIsOpen(false);
    if (onTemplateSelect) {
      onTemplateSelect(templateId);
    }
  };

  const getAutoTemplate = () => {
    if (maxMode) return "fullstack";
    return "frontend";
  };

  useEffect(() => {
    const am =
      typeof window !== "undefined"
        ? window.localStorage.getItem("templateAutoMode")
        : null;
    const mm =
      typeof window !== "undefined"
        ? window.localStorage.getItem("templateMaxMode")
        : null;
    if (am !== null) setAutoMode(am === "true");
    if (mm !== null) setMaxMode(mm === "true");
  }, []);

  useEffect(() => {
    if (autoMode && onTemplateSelect) {
      const next = getAutoTemplate();
      if (next && next !== selectedTemplate) {
        onTemplateSelect(next);
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem("selectedTemplate", next);
        }
      }
    }
  }, [autoMode, maxMode]);

  const toggleAutoMode = () => {
    const v = !autoMode;
    setAutoMode(v);
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("templateAutoMode", String(v));
    }
  };

  const toggleMaxMode = () => {
    const v = !maxMode;
    setMaxMode(v);
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem("templateMaxMode", String(v));
    }
  };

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
    <div
      className="relative flex justify-center md:justify-start"
      ref={dropdownRef}
    >
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative group text-xs px-3 h-8 rounded-full
                    font-medium
                    focus:outline-none
                    transition-colors cursor-pointer
                    w-fit
                    flex items-center justify-center gap-1.5
                    ${
                      theme === "light"
                        ? "bg-white/80 text-zinc-900 hover:bg-white border border-zinc-200"
                        : "bg-white/5 border border-white/10 text-zinc-200 hover:bg-white/10 hover:text-white"
                    }`}
      >
        {selectedTemplateData?.icon &&
          (() => {
            const IconComponent = selectedTemplateData.icon;
            return <IconComponent className="w-3 h-3 flex-shrink-0" />;
          })()}
        <span className="hidden text-xs md:block">
          {selectedTemplateData?.name || "Template"}
        </span>
        <span className="md:hidden">Template</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 dark:bg-zinc-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-40">
          Switch templates
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800 dark:border-t-zinc-700"></div>
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute bottom-full md:bottom-10 left-1/2 md:left-0 mt-2 w-[64vw] max-w-60
                      -translate-x-1/2 md:translate-x-0
                      ${
                        theme === "light"
                          ? "bg-white border-zinc-200"
                          : "bg-[#1f1f1e] border-zinc-700/70"
                      }
                      border
                      rounded-2xl shadow-2xl
                      overflow-hidden z-50 p-1.5`}
        >
          <div
            className={`flex items-center justify-between px-2.5 py-1.5 mb-1 border-b ${
              theme === "light" ? "border-zinc-200" : "border-zinc-800"
            }`}
          >
            <p className={`text-[11px] font-medium ${theme === "light" ? "text-zinc-600" : "text-zinc-400"}`}>
              Templates
            </p>
          </div>
          {/* Templates List */}
          {autoMode ? (
            <div
              className={`px-4 py-6 text-center text-xs ${
                theme === "light" ? "text-zinc-700" : "text-zinc-300"
              }`}
            >
              Devplex helps to select best templates
            </div>
          ) : (
            <div className="max-h-[22vh] md:max-h-[280px] overflow-y-auto scrollbar-custom space-y-0.5">
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleTemplateSelect(template.id)}
                  className={`w-full px-2.5 py-2 rounded-xl cursor-pointer text-left
                              ${
                                theme === "light"
                                  ? "hover:bg-zinc-100"
                                  : "hover:bg-white/5"
                              }
                              transition-colors duration-150
                              flex items-start gap-2.5 group
                              ${
                                selectedTemplate === template.id
                                  ? theme === "light"
                                    ? "bg-zinc-100"
                                    : "bg-white/10"
                                  : ""
                              }
                             `}
                >
                  <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center relative">
                    {template.icon &&
                      (() => {
                        const IconComponent = template.icon;
                        return (
                          <IconComponent
                            className={`w-4 h-4 ${
                              theme === "light"
                                ? "text-gray-700"
                                : "text-gray-300"
                            }`}
                          />
                        );
                      })()}
                    {selectedTemplate === template.id && (
                      <div
                        className={`absolute -top-1 -right-1 rounded-full p-0.5 ${
                          theme === "light" ? "bg-emerald-600" : "bg-emerald-500"
                        }`}
                      >
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center  ">
                      <span
                        className={`text-xs ${
                          theme === "light" ? "text-gray-900" : "text-white"
                        }`}
                      >
                        {template.name}
                      </span>
                    </div>
                    <p
                      className={`text-xs ${
                        theme === "light" ? "text-gray-600" : "text-gray-400"
                      } leading-relaxed`}
                    >
                      {template.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
