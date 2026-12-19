import { useState } from "react";
import { X, AlertCircle, ExternalLink } from "lucide-react";

export default function SupabaseCredentialsModal({
  isOpen,
  onClose,
  onSave,
  initialUrl = "",
  initialKey = "",
}) {
  const [supabaseUrl, setSupabaseUrl] = useState(initialUrl);
  const [supabaseKey, setSupabaseKey] = useState(initialKey);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!supabaseUrl.trim()) {
      newErrors.url = "Supabase URL is required";
    } else if (
      !supabaseUrl.match(/^https:\/\/[a-zA-Z0-9-]+\.supabase\.co$/)
    ) {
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
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        url: supabaseUrl.trim(),
        anonKey: supabaseKey.trim(),
        configured: true,
      });
      onClose();
    } catch (error) {
      console.error("Error saving Supabase credentials:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    onSave({
      url: "",
      anonKey: "",
      configured: false,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-md mx-4 border border-gray-200 dark:border-zinc-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-zinc-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Supabase Configuration
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Configure your Supabase credentials for fullstack features
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Info Alert */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-blue-900 dark:text-blue-200">
                Get your Supabase credentials from your project settings:
              </p>
              <a
                href="https://app.supabase.com/project/_/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mt-1"
              >
                Open Supabase Settings
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Supabase URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border-gray-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.url ? "border-red-500" : ""
              }`}
            />
            {errors.url && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                {errors.url}
              </p>
            )}
          </div>

          {/* Supabase Anon Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
              className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border-gray-300 dark:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.key ? "border-red-500" : ""
              }`}
            />
            {errors.key && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                {errors.key}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-zinc-700">
          <button
            onClick={handleSkip}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
          >
            Skip for now
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-zinc-800 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Save & Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}









