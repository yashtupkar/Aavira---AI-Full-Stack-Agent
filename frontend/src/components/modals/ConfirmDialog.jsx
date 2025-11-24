import React, { useEffect } from "react";
import { X } from "lucide-react";

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  variant = "danger", // danger | primary | neutral | info
}) => {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && open) {
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmClasses =
    variant === "primary"
      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
      : variant === "neutral"
      ? "bg-zinc-600 hover:bg-zinc-700 text-white"
      : variant === "info"
      ? "bg-blue-600 hover:bg-blue-700 text-white"
      : "bg-red-600 hover:bg-red-700 text-white"; // danger

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative w-full max-w-md">
        <div className="bg-zinc-900 border border-white/10 text-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button
              onClick={onCancel}
              className="p-2 rounded-lg hover:bg-zinc-800"
              aria-label="Close"
            >
              <X size={18} className="text-zinc-400" />
            </button>
          </div>
          <div className="p-5">
            <p className="text-[13px] text-zinc-300 leading-relaxed">{message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={onCancel}
                className="px-4 py-2 text-[12px] font-medium rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
              >
                {cancelText}
              </button>
              <button
                onClick={onConfirm}
                className={`px-4 py-2 text-[12px] font-medium rounded-lg ${confirmClasses}`}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;