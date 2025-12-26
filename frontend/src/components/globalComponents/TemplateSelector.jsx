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
        onClick={() => setIsOpen(!isOpen)}
        className={`appearance-none text-sm px-4 py-3 shadow-lg rounded-full
                    font-medium
                    focus:outline-none
                    transition-all cursor-pointer
                    w-fit min-w-[60px] md:min-w-auto
                    flex items-center justify-center gap-2
                    ${
                      theme === "light"
                        ? "bg-white/70 text-gray-900 hover:bg-white"
                        : "bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10 text-white"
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
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute bottom-full md:bottom-10 left-1/2 md:left-0 mt-2 w-[70vw] max-w-70
                      -translate-x-1/2 md:translate-x-0
                      ${
                        theme === "light"
                          ? "bg-white border-gray-200"
                          : "bg-zinc-900 border-zinc-700"
                      }
                      border
                      rounded-xl shadow-xl
                      overflow-hidden z-50
                     animate-in fade-in slide-in-from-top-2 duration-200`}
        >
          <div
            className={`flex items-center justify-between px-3 py-2 border-b ${
              theme === "light" ? "border-gray-200" : "border-zinc-700"
            }`}
          >
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-800">Templates</p>
            </div>
          </div>
          {/* Templates List */}
          {autoMode ? (
            <div
              className={`px-4 py-6 text-center text-sm ${
                theme === "light" ? "text-gray-700" : "text-zinc-300"
              }`}
            >
              Devplex helps to select best templates
            </div>
          ) : (
            <div className="max-h-[22vh] md:max-h-[280px] overflow-y-auto scrollbar-custom">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  className={`w-full md:px-3 cursor-pointer px-2 py-1 md:py-2 text-left
                              ${
                                theme === "light"
                                  ? "hover:bg-gray-50"
                                  : "hover:bg-zinc-800"
                              }
                              transition-colors duration-150
                              flex items-start gap-3 group
                              ${
                                selectedTemplate === template.id
                                  ? theme === "light"
                                    ? "bg-blue-50"
                                    : "bg-blue-900/20"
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
                          theme === "light" ? "bg-blue-600" : "bg-blue-400"
                        }`}
                      >
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center  ">
                      <span
                        className={`font-semibold text-sm ${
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
