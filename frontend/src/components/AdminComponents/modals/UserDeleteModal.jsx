import { X, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";

const UserDeleteModal = ({ isOpen, onClose, user, onDelete, isLoading }) => {
  const [confirmText, setConfirmText] = useState("");
  
  if (!isOpen) return null;

  const isConfirmDisabled = confirmText !== "delete";

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm h-screen flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-zinc-800">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <AlertTriangle
                  size={24}
                  className="text-red-600 dark:text-red-400"
                />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Delete User Account
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This action cannot be undone.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={16}
                className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0"
              />
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-red-900 dark:text-red-200">
                  Warning: Permanent Action
                </h4>
                <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed">
                  Deleting this account will permanently remove all associated data including:
                </p>
                <ul className="list-disc list-inside text-xs text-red-700 dark:text-red-300 mt-1 ml-1 space-y-0.5">
                  <li>User profile information</li>
                  <li>Activity history and logs</li>
                  <li>Subscription details</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              To confirm deletion of <span className="font-semibold text-gray-900 dark:text-white">{user?.name}</span> ({user?.email}), please type <span className="font-mono font-bold text-red-600 dark:text-red-400">delete</span> below.
            </p>
            <input
              type="text"
              placeholder="Type 'delete' to confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center p-6 border-t border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-lg transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onDelete}
            disabled={isLoading || isConfirmDisabled}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} className="mr-2" />
                Delete Account
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDeleteModal;
