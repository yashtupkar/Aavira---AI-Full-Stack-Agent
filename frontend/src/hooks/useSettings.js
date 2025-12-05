import { useState, useEffect, useCallback } from "react";

/**
 * Custom hook to access and manage user settings from localStorage
 * Settings are synced across all components using this hook
 */
export function useSettings() {
  const [showTokenUsage, setShowTokenUsageState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("settings_showTokenUsage");
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  const [codeCompletion, setCodeCompletionState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("settings_codeCompletion");
      return saved ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [formatOnSave, setFormatOnSaveState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("settings_formatOnSave");
      return saved ? JSON.parse(saved) : true;
    }
    return true;
  });

  const [fontFamily, setFontFamilyState] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("settings_fontFamily") || "Inter";
    }
    return "Inter";
  });

  // Wrapped setters that also save to localStorage
  const setShowTokenUsage = useCallback((value) => {
    setShowTokenUsageState(value);
    if (typeof window !== "undefined") {
      localStorage.setItem("settings_showTokenUsage", JSON.stringify(value));
    }
  }, []);

  const setCodeCompletion = useCallback((value) => {
    setCodeCompletionState(value);
    if (typeof window !== "undefined") {
      localStorage.setItem("settings_codeCompletion", JSON.stringify(value));
    }
  }, []);

  const setFormatOnSave = useCallback((value) => {
    setFormatOnSaveState(value);
    if (typeof window !== "undefined") {
      localStorage.setItem("settings_formatOnSave", JSON.stringify(value));
    }
  }, []);

  const setFontFamily = useCallback((value) => {
    setFontFamilyState(value);
    if (typeof window !== "undefined") {
      localStorage.setItem("settings_fontFamily", value);
      document.documentElement.style.setProperty("--font-family", value);
    }
  }, []);

  const [advancedSettings, setAdvancedSettingsState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("settings_advanced");
      return saved ? JSON.parse(saved) : {
        defaultTemplate: "Full Stack Template",
        supabaseEnabled: false,
        includeAuth: false,
        includeAnalytics: false,
        includePayments: false,
        includeSEO: false,
        includeAnimations: true,
        imageOptimization: false,
        supabaseUrl: "",
        supabaseKey: ""
      };
    }
    return {
      defaultTemplate: "Full Stack Template",
      supabaseEnabled: false,
      includeAuth: false,
      includeAnalytics: false,
      includePayments: false,
      includeSEO: false,
      includeAnimations: true,
      imageOptimization: false,
      supabaseUrl: "",
      supabaseKey: ""
    };
  });

  const setAdvancedSettings = useCallback((newSettings) => {
    setAdvancedSettingsState(prev => {
      const updated = { ...prev, ...newSettings };
      if (typeof window !== "undefined") {
        localStorage.setItem("settings_advanced", JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  // Listen for storage events to sync across tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "settings_showTokenUsage") {
        setShowTokenUsageState(e.newValue ? JSON.parse(e.newValue) : false);
      } else if (e.key === "settings_codeCompletion") {
        setCodeCompletionState(e.newValue ? JSON.parse(e.newValue) : true);
      } else if (e.key === "settings_formatOnSave") {
        setFormatOnSaveState(e.newValue ? JSON.parse(e.newValue) : true);
      } else if (e.key === "settings_fontFamily") {
        setFontFamilyState(e.newValue || "Inter");
        document.documentElement.style.setProperty(
          "--font-family",
          e.newValue || "Inter"
        );
      } else if (e.key === "settings_advanced") {
        setAdvancedSettingsState(e.newValue ? JSON.parse(e.newValue) : {
          defaultTemplate: "Full Stack Template",
          supabaseEnabled: false,
          includeAuth: false,
          includeAnalytics: false,
          includePayments: false,
          includeSEO: false,
          includeAnimations: true,
          imageOptimization: false,
          supabaseUrl: "",
          supabaseKey: ""
        });
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return {
    showTokenUsage,
    setShowTokenUsage,
    codeCompletion,
    setCodeCompletion,
    formatOnSave,
    setFormatOnSave,
    fontFamily,
    setFontFamily,
    advancedSettings,
    setAdvancedSettings
  };
}
