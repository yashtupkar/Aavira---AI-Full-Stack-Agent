import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BRAND from "../../config/brand";

export default function CTAButton() {
  const navigate = useNavigate();

  return (
    <section className="w-full bg-zinc-950 pb-14 sm:pb-20 pt-4 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[26px] bg-[#18181a] border border-white/10 shadow-2xl p-5 sm:p-10 md:p-12">
          {/* Subtle Hero-matched ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/[0.04] blur-3xl"
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="w-fit max-w-full px-3 py-1 mb-4 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 flex items-center gap-2 text-[11px] sm:text-xs text-zinc-300"
              >
                <img
                  src={BRAND.logoPath}
                  alt={`${BRAND.name} Logo`}
                  className="w-4 h-3 object-contain shrink-0"
                />
                <span className="truncate">{BRAND.name} • {BRAND.tagline}</span>
              </div>

              <h2
                style={{ fontFamily: "'Syne', sans-serif" }}
                className="text-2xl sm:text-3xl md:text-[34px] font-semibold text-white mb-3 tracking-[-0.03em] leading-tight"
              >
                Questions? Let&apos;s talk.
              </h2>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Speak with our team to explore custom plans, enterprise security, or how {BRAND.name} fits into your workflow.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-zinc-200 rounded-full text-zinc-950 font-medium text-sm transition-colors cursor-pointer"
              >
                <span>Contact Us</span>
                <ArrowUpRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/pricing")}
                className="inline-flex items-center justify-center px-6 py-3 bg-[#262625] hover:bg-[#2f2f2e] border border-zinc-700/60 rounded-full text-zinc-200 font-medium text-sm transition-colors cursor-pointer"
              >
                View Pricing
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
