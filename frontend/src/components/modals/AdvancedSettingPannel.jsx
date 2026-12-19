import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronDown,
  Database,
  Globe,
  Zap,
  Image,
  Shield,
  Layout,
  SlidersHorizontal,
  CreditCard,
} from "lucide-react";
import { useSettings } from "../../hooks/useSettings";

export default function AdvancedSettingPanel({ isOpen, onClose }) {
  const { advancedSettings, setAdvancedSettings } = useSettings();

  // Local state for inputs to avoid excessive re-renders/writes, or just use the hook directly.
  // Using hook directly for simplicity as it's local storage synced.

  const handleSettingChange = (key, value) => {
    setAdvancedSettings({ [key]: value });
  };

  const templates = [
    "Full Stack Template",
    "Frontend Template",
    "Basic Coding",
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-2xl max-h-[85vh] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md">
                <SlidersHorizontal className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
              </div>
              <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
                Advanced Controls
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700 scrollbar-track-transparent">
            {/* Project Configuration */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                <Layout className="w-3.5 h-3.5" />
                Project Configuration
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
                    Default Template
                  </label>
                  <div className="relative">
                    <select
                      value={advancedSettings.defaultTemplate}
                      onChange={(e) =>
                        handleSettingChange("defaultTemplate", e.target.value)
                      }
                      className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 appearance-none transition-all"
                    >
                      {templates.map((template) => (
                        <option key={template} value={template}>
                          {template}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </section>

            {/* Backend & Infrastructure */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                <Database className="w-3.5 h-3.5" />
                Backend & Infrastructure
              </h3>

              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group">
                  <span className="flex items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                    <Database className="w-4 h-4 text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-400 dark:group-hover:text-zinc-200" />
                    Enable Supabase
                  </span>
                  <input
                    type="checkbox"
                    checked={advancedSettings.supabaseEnabled}
                    onChange={(e) =>
                      handleSettingChange("supabaseEnabled", e.target.checked)
                    }
                    className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:checked:bg-white dark:checked:text-black"
                  />
                </label>

                <AnimatePresence>
                  {advancedSettings.supabaseEnabled && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="space-y-3 overflow-hidden"
                    >
                      <div className="grid gap-3 p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg border border-zinc-200 dark:border-zinc-800">
                        <div>
                          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
                            Supabase URL
                          </label>
                          <input
                            type="text"
                            value={advancedSettings.supabaseUrl}
                            onChange={(e) =>
                              handleSettingChange("supabaseUrl", e.target.value)
                            }
                            placeholder="https://your-project.supabase.co"
                            className="w-full px-3 py-2 bg-white dark:bg-zinc-950 rounded-md border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 dark:text-zinc-200 placeholder-zinc-400"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5 block">
                            Supabase Anon Key
                          </label>
                          <input
                            type="password"
                            value={advancedSettings.supabaseKey}
                            onChange={(e) =>
                              handleSettingChange("supabaseKey", e.target.value)
                            }
                            placeholder="your-anon-key"
                            className="w-full px-3 py-2 bg-white dark:bg-zinc-950 rounded-md border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 dark:text-zinc-200 placeholder-zinc-400"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* Features & Integrations */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" />
                Features & Integrations
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { key: "includeAuth", label: "Authentication", icon: Shield },
                  { key: "includeAnalytics", label: "Analytics", icon: Globe },
                  {
                    key: "includePayments",
                    label: "Payments",
                    icon: CreditCard,
                  },
                  { key: "includeSEO", label: "SEO Optimization", icon: Globe },
                  { key: "includeAnimations", label: "Animations", icon: Zap },
                  {
                    key: "imageOptimization",
                    label: "Image Optimization",
                    icon: Image,
                  },
                ].map((feature) => (
                  <label
                    key={feature.key}
                    className="flex items-center justify-between px-3 py-2.5 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group"
                  >
                    <span className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                      <feature.icon className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-400 dark:group-hover:text-zinc-200" />
                      {feature.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={advancedSettings[feature.key]}
                      onChange={(e) =>
                        handleSettingChange(feature.key, e.target.checked)
                      }
                      className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:checked:bg-white dark:checked:text-black"
                    />
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 backdrop-blur-sm flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium rounded-lg hover:opacity-90 transition-opacity shadow-sm"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
