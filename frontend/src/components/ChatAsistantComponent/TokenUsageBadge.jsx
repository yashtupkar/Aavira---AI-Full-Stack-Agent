import React, { useState, useRef, useEffect } from "react";
import { Calculator, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MdDataUsage } from "react-icons/md";
import { useNavigate } from "react-router-dom";

const TokenUsageBadge = ({ usage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const popupRef = useRef(null);
  const navigate = useNavigate();
  const handleDetailsClick = () => {
    navigate("/profile?tab=usage");
  };


  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!usage) return null;

  const totalTokens = usage.total_tokens || usage.totalTokens || 0;
  const inputTokens = usage.prompt_tokens || usage.promptTokens || 0;
  const outputTokens = usage.completion_tokens || usage.completionTokens || 0;

  // Format numbers (e.g. 1.2k)
  const formatCount = (num) => {
    if (!num) return "0";
    if (num >= 1000000) return (num / 1000000).toFixed(2) + " M";
    if (num >= 1000) return (num / 1000).toFixed(2) + " k";
    return num.toString();
  };

  // Safe defaults for missing data
  const bill =
    usage.costUSD !== undefined
      ? `$${Number(usage.costUSD).toFixed(4)}`
      : usage.total_cost !== undefined
      ? `$${Number(usage.total_cost).toFixed(4)}`
      : "$0.00";
  // Assuming "requests" or "cost" field exists for the bottom part, otherwise mocking reasonable default or N/A
  const costLabel = "fast request(s)";
  const costValue = usage.cost || "0.00";

  return (
    <div className="relative inline-block" ref={popupRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="appearance-none text-xs shadow-lg  text-gray-500 dark:text-gray-400 font-medium   transition-all flex items-center gap-1 cursor-pointer "
      >
        <MdDataUsage className="w-4 h-4 text-white" />
        <span>Usage</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full mb-2 left-[50%] -translate-x-1/2  w-60 bg-gray-900 dark:bg-zinc-900 border border-gray-700 dark:border-zinc-700 rounded-xl shadow-2xl z-50 overflow-hidden text-white"
          >
            <div className="p-3 space-y-2.5">
              {/* Input | Output Token (Total) */}
              <div>
                <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">
                  Input | Output Token (Total)
                </div>
                <div className="flex items-center gap-2 font-mono text-sm font-bold text-gray-100">
                  <span>{formatCount(inputTokens)}</span>
                  <span className="text-gray-600">|</span>
                  <span>{formatCount(outputTokens)}</span>
                </div>
              </div>

              <div className="h-px bg-gray-800" />

              {/* Bill */}
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">
                    Bill
                  </div>
                  <div className="font-mono text-sm font-bold text-gray-100">
                    {bill}
                  </div>
                </div>

                {/* Cost */}
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">
                    Cost
                  </div>
                  <div className="font-mono text-xs font-medium text-gray-100">
                    {costValue}{" "}
                    <span className="text-gray-500">{costLabel}</span>
                  </div>
                </div>
              </div>

              {/* Details Button */}
              <button onClick={handleDetailsClick} className="w-full py-1.5 mt-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1">
                Details
              </button>
            </div>

            {/* Triangle pointer at bottom */}
            <div className="absolute -bottom-2 right-6 w-4 h-4 bg-gray-900 dark:bg-zinc-950 border-r border-b border-gray-700 dark:border-zinc-800 transform rotate-45"></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TokenUsageBadge;
