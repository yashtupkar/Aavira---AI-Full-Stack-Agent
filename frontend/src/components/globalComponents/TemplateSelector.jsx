import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Layout, Layers } from "lucide-react";

export default function TemplateSelector({ onTemplateSelect, selectedTemplate = "frontend" }) {
  const [isOpen, setIsOpen] = useState(false);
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
  ];

  const selectedTemplateData = templates.find((t) => t.id === selectedTemplate);

  const handleTemplateSelect = (templateId) => {
    setIsOpen(false);
    if (onTemplateSelect) {
      onTemplateSelect(templateId);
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
    <div className="relative flex justify-center md:justify-start" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="appearance-none text-sm px-4 py-3 shadow-lg rounded-full
                    text-gray-900 dark:text-zinc-300 font-medium
                   bg-gray-50 dark:bg-zinc-800
                   focus:outline-none
                    transition-all cursor-pointer
                   w-fit min-w-[60px] md:min-w-auto
                   flex items-center justify-center gap-2"
      >
        {selectedTemplateData?.icon && (() => {
          const IconComponent = selectedTemplateData.icon;
          return <IconComponent className="w-4 h-4 flex-shrink-0" />;
        })()}
        <span className="hidden md:block">{selectedTemplateData?.name || "Template"}</span>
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
          className="absolute bottom-full md:bottom-10 left-1/2 md:left-0 mt-2 w-[90vw] max-w-90
                      -translate-x-1/2 md:translate-x-0
                     bg-white dark:bg-zinc-900
                      border border-gray-200 dark:border-zinc-700
                      rounded-xl shadow-xl
                      overflow-hidden z-50
                     animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {/* Templates List */}
          <div className="max-h-[30vh] md:max-h-[400px] overflow-y-auto scrollbar-custom">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleTemplateSelect(template.id)}
                className={`w-full md:px-4 cursor-pointer px-2 py-1 md:py-3 text-left
                            hover:bg-gray-50 dark:hover:bg-zinc-800
                            transition-colors duration-150
                            flex items-start gap-3 group
                            ${
                              selectedTemplate === template.id
                                ? "bg-blue-50 dark:bg-blue-900/20"
                                : ""
                            }
                           `}
              >
                {/* Icon and Check Container */}
                <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center relative">
                  {template.icon && (() => {
                    const IconComponent = template.icon;
                    return <IconComponent className="w-5 h-5 text-gray-700 dark:text-gray-300" />;
                  })()}
                  {/* Check Icon Overlay */}
                  {selectedTemplate === template.id && (
                    <div className="absolute -top-1 -right-1 bg-blue-600 dark:bg-blue-400 rounded-full p-0.5">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* Template Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-gray-900 dark:text-white">
                      {template.name}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {template.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


