import React, { useState } from "react";
import {
  Database,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";
import { RiSupabaseLine } from "react-icons/ri";


export default function SupabasePanel({
  initialUrl = "",
  initialKey = "",
  isConfigured = false,
  onSave,
}) {
  const [supabaseUrl, setSupabaseUrl] = useState(initialUrl);
  const [supabaseKey, setSupabaseKey] = useState(initialKey);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [showConfigForm, setShowConfigForm] = useState(!isConfigured);

  const validateForm = () => {
    const newErrors = {};

    if (!supabaseUrl.trim()) {
      newErrors.url = "Supabase URL is required";
    } else if (!supabaseUrl.match(/^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/)) {
      newErrors.url = "Invalid Supabase URL format";
    }

    if (!supabaseKey.trim()) {
      newErrors.key = "Supabase Anon Key is required";
    } else if (supabaseKey.length < 50) {
      newErrors.key = "Invalid Supabase Anon Key";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setIsSaving(true);
    try {
      await onSave({
        url: supabaseUrl.trim(),
        anonKey: supabaseKey.trim(),
        configured: true,
      });
      setShowConfigForm(false);
    } catch (error) {
      console.error("Error saving Supabase credentials:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    setSupabaseUrl("");
    setSupabaseKey("");
    setErrors({});
    setShowConfigForm(true);
    try {
      await onSave({ url: "", anonKey: "", configured: false });
    } catch (error) {
      console.error("Error clearing Supabase credentials:", error);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0a0a0a] dark:to-[#111111] rounded-xl overflow-hidden shadow-lg">
      {/* Header */}
      <div className="relative px-6 py-3 bg-white/80 dark:bg-white/5 backdrop-blur-sm border-b border-gray-200/50 dark:border-white/10">
        <div className="absolute inset-0 bg-zinc-800"></div>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-zinc-900 ">
              <RiSupabaseLine size={20} className="text-green-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Supabase
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Backend Configuration
              </p>
            </div>
          </div>
          {isConfigured && !showConfigForm ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-900/50 border border-green-700 text-green-500 ">
              <CheckCircle size={12} /> Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25">
              <AlertCircle size={12} /> Setup Required
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {/* Intro / Help */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200/50 dark:border-blue-800/50 rounded-xl p-4 shadow-sm">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/10 dark:bg-blue-400/5 rounded-full blur-3xl"></div>
          <div className="relative space-y-2">
            <div className="flex items-start gap-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 mt-0.5">
                <AlertCircle
                  size={14}
                  className="text-blue-600 dark:text-blue-400"
                />
              </div>
              <div className="flex-1">
                <p className="text-[13px] text-blue-900 dark:text-blue-100 leading-relaxed">
                  Configure Supabase to unlock fullstack features. Your
                  credentials are securely injected as environment variables for
                  preview and code execution.
                </p>
              </div>
            </div>
            <a
              href="https://app.supabase.com/project/_/settings/api"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 transition-colors group"
            >
              Get your credentials{" "}
              <ExternalLink
                size={12}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </a>
          </div>
        </div>

        {/* Configuration Form */}
        {showConfigForm ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  1
                </span>
                Supabase URL
              </label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => {
                  setSupabaseUrl(e.target.value);
                  if (errors.url) setErrors({ ...errors, url: "" });
                }}
                placeholder="https://xxxxx.supabase.co"
                className={`w-full px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-all ${
                  errors.url
                    ? "border-red-300 dark:border-red-800 focus:ring-red-500"
                    : "border-gray-300 dark:border-zinc-700 focus:border-emerald-500 dark:focus:border-emerald-500"
                } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
              />
              {errors.url && (
                <div className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400">
                  <AlertCircle size={12} />
                  <span>{errors.url}</span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  2
                </span>
                Supabase Anon Key
              </label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => {
                  setSupabaseKey(e.target.value);
                  if (errors.key) setErrors({ ...errors, key: "" });
                }}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className={`w-full px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-all ${
                  errors.key
                    ? "border-red-300 dark:border-red-800 focus:ring-red-500"
                    : "border-gray-300 dark:border-zinc-700 focus:border-emerald-500 dark:focus:border-emerald-500"
                } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
              />
              {errors.key && (
                <div className="flex items-center gap-1.5 text-[12px] text-red-600 dark:text-red-400">
                  <AlertCircle size={12} />
                  <span>{errors.key}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle
                  size={18}
                  className="text-green-600 dark:text-green-400"
                />
              </div>
              <div>
                <h3 className="text-[13px] font-semibold text-gray-900 dark:text-white mb-1">
                  Configuration Complete
                </h3>
                <p className="text-[12px] text-gray-600 dark:text-gray-400">
                  Your Supabase credentials are securely configured. You can
                  reconfigure or clear them anytime.
                </p>
              </div>
            </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowConfigForm(true)}
                  className="flex-1 px-4 py-2.5 text-[13px] font-medium rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-900 dark:text-white transition-colors"
                >
                  Reconfigure
                </button>
                <button
                  onClick={handleClear}
                  className="flex-1 px-4 py-2.5 text-[13px] font-medium rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-700 dark:text-red-400 transition-colors border border-red-200 dark:border-red-900/50"
                >
                  Clear Credentials
                </button>
              </div>
          </div>
        )}

        {/* Actions */}
        {showConfigForm && (
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={() => setShowConfigForm(false)}
              className="px-5 py-2.5 text-[13px] font-medium rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-900 dark:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2.5 text-[13px] font-medium rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isSaving ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        )}

        {/* Sections (placeholders for future features) */}
        {!showConfigForm && (
          <div>
            <h3 className="text-[13px] font-semibold text-gray-800 dark:text-white mb-3 px-1">
              Quick Access
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="group relative overflow-hidden bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-xl p-4 hover:border-emerald-300 dark:hover:border-emerald-800 transition-all hover:shadow-lg hover:shadow-emerald-500/10 cursor-pointer">
                <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all"></div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/20">
                      <Database
                        size={14}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                    </div>
                    <h4 className="text-[13px] font-semibold text-gray-900 dark:text-white">
                      Tables
                    </h4>
                  </div>
                  <p className="text-[12px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Manage data tables in your Supabase project.
                  </p>
                </div>
              </div>
              <div className="group relative overflow-hidden bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-xl p-4 hover:border-blue-300 dark:hover:border-blue-800 transition-all hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer">
                <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all"></div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20">
                      <CheckCircle
                        size={14}
                        className="text-blue-600 dark:text-blue-400"
                      />
                    </div>
                    <h4 className="text-[13px] font-semibold text-gray-900 dark:text-white">
                      Auth
                    </h4>
                  </div>
                  <p className="text-[12px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Configure authentication providers and policies.
                  </p>
                </div>
              </div>
              <div className="group relative overflow-hidden bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-xl p-4 hover:border-purple-300 dark:hover:border-purple-800 transition-all hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer">
                <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all"></div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-lg bg-purple-500/10 dark:bg-purple-500/20">
                      <Database
                        size={14}
                        className="text-purple-600 dark:text-purple-400"
                      />
                    </div>
                    <h4 className="text-[13px] font-semibold text-gray-900 dark:text-white">
                      Storage
                    </h4>
                  </div>
                  <p className="text-[12px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Manage buckets and access controls for files.
                  </p>
                </div>
              </div>
              <div className="group relative overflow-hidden bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10 rounded-xl p-4 hover:border-orange-300 dark:hover:border-orange-800 transition-all hover:shadow-lg hover:shadow-orange-500/10 cursor-pointer">
                <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/5 rounded-full blur-2xl group-hover:bg-orange-500/10 transition-all"></div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-lg bg-orange-500/10 dark:bg-orange-500/20">
                      <Database
                        size={14}
                        className="text-orange-600 dark:text-orange-400"
                      />
                    </div>
                    <h4 className="text-[13px] font-semibold text-gray-900 dark:text-white">
                      SQL
                    </h4>
                  </div>
                  <p className="text-[12px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Query your database using the SQL editor.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
