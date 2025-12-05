import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench,
  X,
  ChevronDown,
  Database,
  Globe,
  Zap,
  Code,
  Image,
  Shield,
  Layout,
  Key,
  SlidersHorizontal,
  CreditCard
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
    "Basic Coding"
  ];

  if (!isOpen) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br z-50 from-gray-900 via-gray-800 to-gray-900 p-8 flex items-center justify-center fixed inset-0">
      <AnimatePresence>
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-20 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="w-full max-w-3xl h-[600px] bg-gray-50 dark:bg-zinc-900 backdrop-blur-sm border border-gray-300 dark:border-zinc-700 rounded-2xl md:rounded-3xl shadow-lg dark:shadow-2xl mx-auto relative flex flex-col"
          >
            {/* Header - Fixed */}
            <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-200 dark:border-zinc-700 flex-shrink-0">
              <div className="flex items-center gap-3">
                <SlidersHorizontal className="w-6 h-6 text-gray-800 dark:text-white" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                  Advanced Controls
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-thin scrollbar-thumb-gray-400 dark:scrollbar-thumb-zinc-600 scrollbar-track-transparent">
              {/* Template & Project Type */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Layout className="w-4 h-4" />
                  Project Configuration
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-start text-gray-600 dark:text-gray-400 mb-2 block">
                      Default Template
                    </label>
                    <div className="relative">
                      <select
                        value={advancedSettings.defaultTemplate}
                        onChange={(e) => handleSettingChange("defaultTemplate", e.target.value)}
                        className="w-full bg-white dark:bg-zinc-800 shadow-lg rounded-full px-4 py-3 border-0 outline-0 text-gray-600 dark:text-gray-300 appearance-none cursor-pointer transition-all hover:shadow-xl"
                      >
                        {templates.map((template) => (
                          <option key={template} value={template}>
                            {template}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Backend & Infrastructure */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Backend & Infrastructure
                </h3>
                
                <div className="space-y-4">
                  <label className="flex items-center shadow-lg justify-between px-5 py-3 bg-white dark:bg-zinc-800 rounded-full cursor-pointer hover:shadow-xl dark:hover:bg-zinc-700 transition-all">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Database className="w-4 h-4" />
                      Enable Supabase
                    </span>
                    <input
                      type="checkbox"
                      checked={advancedSettings.supabaseEnabled}
                      onChange={(e) => handleSettingChange("supabaseEnabled", e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>

                  {advancedSettings.supabaseEnabled && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3 pl-4 border-l-2 border-gray-200 dark:border-zinc-700"
                    >
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">
                          Supabase URL
                        </label>
                        <input
                          type="text"
                          value={advancedSettings.supabaseUrl}
                          onChange={(e) => handleSettingChange("supabaseUrl", e.target.value)}
                          placeholder="https://your-project.supabase.co"
                          className="w-full px-4 py-2 bg-white dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">
                          Supabase Anon Key
                        </label>
                        <input
                          type="password"
                          value={advancedSettings.supabaseKey}
                          onChange={(e) => handleSettingChange("supabaseKey", e.target.value)}
                          placeholder="your-anon-key"
                          className="w-full px-4 py-2 bg-white dark:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:text-white"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Features & Integrations */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Features & Integrations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { key: "includeAuth", label: "Authentication", icon: Shield },
                    { key: "includeAnalytics", label: "Analytics", icon: Globe },
                    { key: "includePayments", label: "Payments", icon: CreditCard },
                    { key: "includeSEO", label: "SEO Optimization", icon: Globe },
                    { key: "includeAnimations", label: "Animations", icon: Zap }, // Changed icon to Zap as Sparkles wasn't imported in original list but used in SettingsPage. Using Zap or similar.
                    { key: "imageOptimization", label: "Image Optimization", icon: Image },
                  ].map((feature) => (
                    <label key={feature.key} className="flex items-center shadow-lg justify-between px-5 py-3 bg-white dark:bg-zinc-800 rounded-full cursor-pointer hover:shadow-xl dark:hover:bg-zinc-700 transition-all">
                      <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <feature.icon className="w-4 h-4" />
                        {feature.label}
                      </span>
                      <input
                        type="checkbox"
                        checked={advancedSettings[feature.key]}
                        onChange={(e) => handleSettingChange(feature.key, e.target.checked)}
                        className="w-5 h-5 rounded accent-cyan-500"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="p-6 border-t border-gray-200 dark:border-zinc-700 flex justify-end">
               <button
                onClick={onClose}
                className="px-6 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full font-medium hover:opacity-90 transition-opacity"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </div>
  );
}
