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
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 bg-opacity-75"></div>
        </div>
        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>
        <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-start">
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                Bulk Actions ({selectedCount} users selected)
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mt-6 space-y-6">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select Action
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <input
                      id="delete-action"
                      name="action"
                      type="radio"
                      checked={action === "delete"}
                      onChange={() => setAction("delete")}
                      className="h-4 w-4 text-red-500 focus:ring-red-400 border-gray-300 dark:border-gray-600"
                    />
                    <label
                      htmlFor="delete-action"
                      className="ml-3 flex items-center"
                    >
                      <Trash2 className="text-red-500 mr-2" size={16} />
                      <span className="block text-sm text-gray-700 dark:text-gray-300">
                        Delete Selected Users
                      </span>
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="status-action"
                      name="action"
                      type="radio"
                      checked={action === "status"}
                      onChange={() => setAction("status")}
                      className="h-4 w-4 text-purple-500 focus:ring-purple-400 border-gray-300 dark:border-gray-600"
                    />
                    <label
                      htmlFor="status-action"
                      className="ml-3 flex items-center"
                    >
                      <Check className="text-purple-500 mr-2" size={16} />
                      <span className="block text-sm text-gray-700 dark:text-gray-300">
                        Update Status
                      </span>
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="plan-action"
                      name="action"
                      type="radio"
                      checked={action === "plan"}
                      onChange={() => setAction("plan")}
                      className="h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300 dark:border-gray-600"
                    />
                    <label
                      htmlFor="plan-action"
                      className="ml-3 flex items-center"
                    >
                      <Diamond className="text-blue-500 mr-2" size={16} />
                      <span className="block text-sm text-gray-700 dark:text-gray-300">
                        Update Plan
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {action === "status" && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Select Status
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setStatus("active")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        status === "active"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Check size={16} className="mr-1" />
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("inactive")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        status === "inactive"
                          ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Lock size={16} className="mr-1" />
                      Inactive
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("suspended")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        status === "suspended"
                          ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Unlock size={16} className="mr-1" />
                      Suspend
                    </button>
                  </div>
                </div>
              )}

              {action === "plan" && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Select Plan
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPlan("free")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        plan === "free"
                          ? "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                          : "bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <User size={16} className="mr-1" />
                      Free
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("starter")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        plan === "starter"
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200"
                          : "bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Zap size={16} className="mr-1" />
                      Starter
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("business")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        plan === "business"
                          ? "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200"
                          : "bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Diamond size={16} className="mr-1" />
                      Business
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlan("enterprise")}
                      className={`py-2 px-3 rounded-md flex items-center justify-center ${
                        plan === "enterprise"
                          ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200"
                          : "bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <Crown size={16} className="mr-1" />
                      Enterprise
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse bg-gray-50 dark:bg-gray-700 rounded-b-lg">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || !action}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-purple-600 text-base font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
            >
              {isLoading ? "Processing..." : "Apply Action"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-600 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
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
