import React from "react";
import { Gift, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const OfferBanner = ({
  text = "Backed by Google's AI ",
  offerText = "Claim 50% Off",
  onRedeem,
  className = "",
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className={`relative group w-fit max-w-2xl mx-auto ${className}`}
    >
      {/* Gradient border effect */}
      <div className="absolute -inset-[1px] bg-gradient-to-r from-emerald-500/50 via-teal-500/50 to-emerald-500/50 rounded-full blur-[2px] opacity-70 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Main content container */}
      <div className="relative flex items-center gap-2 sm:gap-4 px-3 py-1.5 bg-zinc-900/90 backdrop-blur-md rounded-full border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
        {/* Left side: Icon + Text */}
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-full bg-emerald-500/10 text-emerald-400">
            <Gift size={14} />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-2 text-xs sm:text-sm">
            <span className="text-zinc-300 font-medium">{text}</span>
            <span className="hidden sm:block text-zinc-600">—</span>
            <span className="text-emerald-400 font-semibold tracking-wide">
              {offerText}
            </span>
          </div>
        </div>

        {/* Right side: Button */}
        <button
          onClick={onRedeem}
          className="ml-auto flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-[10px] sm:text-xs font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg shadow-emerald-500/20"
        >
          Redeem Offer
          <ArrowRight
            size={12}
            className="group-hover:translate-x-0.5 transition-transform"
          />
        </button>
      </div>
    </motion.div>
  );
};

export default OfferBanner;
