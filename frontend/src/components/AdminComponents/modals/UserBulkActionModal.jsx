import React, { useState } from "react";
import {
  X,
  Trash2,
  Check,
  Zap,
  Diamond,
  Crown,
  Lock,
  Unlock,
  User,
  AlertTriangle,
  Loader2
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";

const UserBulkActionsModal = ({
  isOpen,
  onClose,
  selectedCount,
  onDelete,
  onUpdateStatus,
  onUpdatePlan,
}) => {
  const [action, setAction] = useState("");
  const [status, setStatus] = useState("active");
  const [plan, setPlan] = useState("free");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!action) {
      toast.error("Please select an action");
      return;
    }

    setIsLoading(true);
    try {
      if (action === "delete") {
        await onDelete();
      } else if (action === "status") {
        await onUpdateStatus(status);
      } else if (action === "plan") {
        await onUpdatePlan(plan);
      }
      onClose();
    } catch (error) {
      console.error("Error performing bulk action:", error);
      toast.error("Failed to perform bulk action");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true"></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white dark:bg-zinc-900 rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-200 dark:border-zinc-800">
          <div className="px-6 py-5 bg-white dark:bg-zinc-900">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Zap className="text-indigo-600 dark:text-indigo-400" size={20} />
                Bulk Actions
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Apply actions to <span className="font-semibold text-gray-900 dark:text-white">{selectedCount}</span> selected users.
            </p>

            <div className="mt-6 space-y-6">
              <div>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Select Action
                </h4>
                <div className="space-y-3">
                  <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${
                    action === "delete" 
                      ? "border-red-500 bg-red-50 dark:bg-red-900/10" 
                      : "border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800"
                  }`}>
                    <input
                      type="radio"
                      name="action"
                      checked={action === "delete"}
                      onChange={() => setAction("delete")}
                      className="sr-only"
                    />
                    <div className={`p-2 rounded-full mr-3 ${
                      action === "delete" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" : "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400"
                    }`}>
                      <Trash2 size={18} />
                    </div>
                    <div>
                      <span className={`block text-sm font-medium ${
                        action === "delete" ? "text-red-700 dark:text-red-300" : "text-gray-700 dark:text-gray-300"
                      }`}>
                        Delete Selected Users
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Permanently remove users and their data
                      </span>
                    </div>
                  </label>

                  <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${
                    action === "status" 
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10" 
                      : "border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800"
                  }`}>
                    <input
                      type="radio"
                      name="action"
                      checked={action === "status"}
                      onChange={() => setAction("status")}
                      className="sr-only"
                    />
                    <div className={`p-2 rounded-full mr-3 ${
                      action === "status" ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" : "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400"
                    }`}>
                      <Check size={18} />
                    </div>
                    <div>
                      <span className={`block text-sm font-medium ${
                        action === "status" ? "text-indigo-700 dark:text-indigo-300" : "text-gray-700 dark:text-gray-300"
                      }`}>
                        Update Status
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Change account status for selected users
                      </span>
                    </div>
                  </label>

                  <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${
                    action === "plan" 
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/10" 
                      : "border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800"
                  }`}>
                    <input
                      type="radio"
                      name="action"
                      checked={action === "plan"}
                      onChange={() => setAction("plan")}
                      className="sr-only"
                    />
                    <div className={`p-2 rounded-full mr-3 ${
                      action === "plan" ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" : "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400"
                    }`}>
                      <Diamond size={18} />
                    </div>
                    <div>
                      <span className={`block text-sm font-medium ${
                        action === "plan" ? "text-blue-700 dark:text-blue-300" : "text-gray-700 dark:text-gray-300"
                      }`}>
                        Update Plan
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Change subscription plan for selected users
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {action === "status" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                  <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Select New Status
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus("active")}
                      className={`py-2 px-3 rounded-lg flex flex-col items-center justify-center gap-1 border transition-all ${
                        status === "active"
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400 hover:border-emerald-200 dark:hover:border-emerald-800"
                      }`}
                    >
                      <Check size={16} />
                      <span className="text-xs font-medium">Active</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("inactive")}
                      className={`py-2 px-3 rounded-lg flex flex-col items-center justify-center gap-1 border transition-all ${
                        status === "inactive"
                          ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400 hover:border-amber-200 dark:hover:border-amber-800"
                      }`}
                    >
                      <Lock size={16} />
                      <span className="text-xs font-medium">Inactive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("suspended")}
                      className={`py-2 px-3 rounded-lg flex flex-col items-center justify-center gap-1 border transition-all ${
                        status === "suspended"
                          ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400 hover:border-red-200 dark:hover:border-red-800"
                      }`}
                    >
                      <AlertTriangle size={16} />
                      <span className="text-xs font-medium">Suspend</span>
                    </button>
                  </div>
                </div>
              )}

              {action === "plan" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                  <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Select New Plan
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPlan("free")}
                      className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 border transition-all ${
                        plan === "free"
                          ? "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <User size={16} />
                      <span className="text-sm font-medium">Free</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("starter")}
                      className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 border transition-all ${
                        plan === "starter"
                          ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <Zap size={16} />
                      <span className="text-sm font-medium">Starter</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("business")}
                      className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 border transition-all ${
                        plan === "business"
                          ? "bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-400"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <Diamond size={16} />
                      <span className="text-sm font-medium">Business</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("enterprise")}
                      className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 border transition-all ${
                        plan === "enterprise"
                          ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <Crown size={16} />
                      <span className="text-sm font-medium">Enterprise</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="px-6 py-4 bg-gray-50 dark:bg-zinc-800/50 border-t border-gray-200 dark:border-zinc-800 flex flex-row-reverse gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || !action}
              className={`inline-flex justify-center items-center rounded-lg border border-transparent shadow-sm px-4 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                action === "delete" 
                  ? "bg-red-600 hover:bg-red-700 focus:ring-red-500" 
                  : "bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500"
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Processing...
                </>
              ) : (
                "Apply Action"
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex justify-center rounded-lg border border-gray-300 dark:border-zinc-700 shadow-sm px-4 py-2 bg-white dark:bg-zinc-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserBulkActionsModal;
