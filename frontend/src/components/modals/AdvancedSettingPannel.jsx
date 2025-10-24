import React, { useState } from "react";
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
} from "lucide-react";
import { FaGear, FaGears } from "react-icons/fa6";

export default function AdvancedSettingPanel({ isOpen, onClose }) {
  const [selectedTemplate, setSelectedTemplate] = useState(
    "Full Stack Template"
  );
  const [supabaseEnabled, setSupabaseEnabled] = useState(false);
  const [includeAuth, setIncludeAuth] = useState(false);
  const [includeAnalytics, setIncludeAnalytics] = useState(false);
  const [includePayments, setIncludePayments] = useState(false);
  const [includeSEO, setIncludeSEO] = useState(false);
  const [includeAnimations, setIncludeAnimations] = useState(true);
  const [imageOptimization, setImageOptimization] = useState(false);

  // Supabase credentials
  const [supabaseUrl, setSupabaseUrl] = useState("");
  const [supabaseKey, setSupabaseKey] = useState("");

  const templates = [
      "Full Stack Template",
      "Frontend Template",
      "Basic Coding"
  ];

  const handleSaveSupabaseCredentials = () => {
    console.log("Saving Supabase credentials:", { supabaseUrl, supabaseKey });
    // Add your save logic here
    alert("Supabase credentials saved!");
  };

  if (!isOpen) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br z-50 from-gray-900 via-gray-800 to-gray-900 p-8 flex items-center justify-center">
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
                      Template
                    </label>
                    <div className="relative">
                      <select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="w-full bg-white dark:bg-zinc-800 shadow-lg rounded-full px-4 py-3 border-0 outline-0 text-gray-600 dark:text-gray-300 appearance-none cursor-pointer transition-all hover:shadow-xl"
                      >
                        {templates.map((template) => (
                          <option key={template} value={template}>
                            {template}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-start text-gray-600 dark:text-gray-400 mb-2 block">
                      Hosting Platform
                    </label>
                    <div className="relative">
                      <div className="w-full bg-white  dark:bg-zinc-800 shadow-lg rounded-full px-4 py-3 border-0 outline-0 text-gray-600 dark:text-gray-300 cursor-not-allowed">
                        Netlify
                      </div>
                      <Globe className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    <p className="text-xs text-start text-gray-500 dark:text-gray-400 mt-2 ml-1">
                      Currently only Netlify hosting is supported
                    </p>
                  </div>
                </div>
              </div>

              {/* Backend & Hosting */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Backend & Infrastructure
                </h3>
                <div className="space-y-4 ">
                  {/* Supabase Toggle */}
                  <label className="flex items-center shadow-lg justify-between px-5 py-4 bg-white dark:bg-zinc-800 rounded-full cursor-pointer hover:shadow-xl dark:hover:bg-zinc-700 transition-all">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Database className="w-4 h-4" />
                      Supabase Database
                    </span>
                    <input
                      type="checkbox"
                      checked={supabaseEnabled}
                      onChange={(e) => setSupabaseEnabled(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>
                </div>
              </div>

              {/* Supabase Configuration */}
              {supabaseEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6"
                >
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <Key className="w-4 h-4" />
                    Supabase Configuration
                  </h3>
                  <div className="bg-white shadow-lg dark:bg-zinc-800 rounded-2xl p-4 space-y-4">
                    <div>
                      <label className="text-sm text-start text-gray-600 dark:text-gray-400 mb-2 block">
                        Supabase URL
                      </label>
                      <input
                        type="text"
                        value={supabaseUrl}
                        onChange={(e) => setSupabaseUrl(e.target.value)}
                        placeholder="https://xxxxx.supabase.co"
                        className="w-full bg-white dark:bg-zinc-900 rounded-lg px-4 py-3 border border-gray-200 dark:border-zinc-700 outline-none text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:border-cyan-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-start text-gray-600 dark:text-gray-400 mb-2 block">
                        Supabase Anon Key
                      </label>
                      <input
                        type="password"
                        value={supabaseKey}
                        onChange={(e) => setSupabaseKey(e.target.value)}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                        className="w-full bg-white dark:bg-zinc-900 rounded-lg px-4 py-3 border border-gray-200 dark:border-zinc-700 outline-none text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:border-cyan-500 transition-colors"
                      />
                    </div>
                    <button
                      onClick={handleSaveSupabaseCredentials}
                      className="w-full px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all shadow-md hover:shadow-lg"
                    >
                      Save Credentials
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Features Toggle */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Features & Integrations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between px-5 py-3 bg-white shadow-lg dark:bg-zinc-800 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Shield className="w-4 h-4" />
                      Authentication
                    </span>
                    <input
                      type="checkbox"
                      checked={includeAuth}
                      onChange={(e) => setIncludeAuth(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>

                  <label className="flex items-center justify-between px-5 py-3 bg-white shadow-lg dark:bg-zinc-800 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Zap className="w-4 h-4" />
                      Analytics
                    </span>
                    <input
                      type="checkbox"
                      checked={includeAnalytics}
                      onChange={(e) => setIncludeAnalytics(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>

                  <label className="flex items-center justify-between px-5 py-3 bg-white shadow-lg dark:bg-zinc-800 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Database className="w-4 h-4" />
                      Payment Integration
                    </span>
                    <input
                      type="checkbox"
                      checked={includePayments}
                      onChange={(e) => setIncludePayments(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>

                  <label className="flex items-center justify-between px-5 py-3 bg-white shadow-lg dark:bg-zinc-800 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Globe className="w-4 h-4" />
                      SEO Optimization
                    </span>
                    <input
                      type="checkbox"
                      checked={includeSEO}
                      onChange={(e) => setIncludeSEO(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>

                  <label className="flex items-center justify-between px-5 py-3 bg-white shadow-lg dark:bg-zinc-800 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Zap className="w-4 h-4" />
                      Animations
                    </span>
                    <input
                      type="checkbox"
                      checked={includeAnimations}
                      onChange={(e) => setIncludeAnimations(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>

                  <label className="flex items-center justify-between px-5 py-3 bg-white shadow-lg dark:bg-zinc-800 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors">
                    <span className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Image className="w-4 h-4" />
                      Image Optimization
                    </span>
                    <input
                      type="checkbox"
                      checked={imageOptimization}
                      onChange={(e) => setImageOptimization(e.target.checked)}
                      className="w-5 h-5 rounded accent-cyan-500"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Action Buttons - Fixed at bottom */}
            <div className="flex gap-3 p-6 pt-4 border-t border-gray-200 dark:border-zinc-700 flex-shrink-0">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 rounded-full font-medium hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  console.log("Settings applied:", {
                    selectedTemplate,
                    supabaseEnabled,
                    includeAuth,
                    includeAnalytics,
                    includePayments,
                    includeSEO,
                    includeAnimations,
                    imageOptimization,
                    ...(supabaseEnabled && {
                      supabaseUrl,
                      supabaseKey,
                    }),
                  });
                  onClose();
                }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-full font-medium hover:from-cyan-600 hover:to-blue-600 transition-all shadow-lg hover:shadow-xl"
              >
                Apply Settings
              </button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </div>
  );
}
