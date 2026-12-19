import React, { useState } from "react";
import { Check, Zap, Star, Crown, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import BRAND from "../../config/brand";

export const plans = [
  {
    name: "Free",
    icon: Star,
    description: "For individual builders exploring AI-assisted development.",
    tokens: "500k",
    price: 0,
    badge: "Basic",
    features: [
      "Basic Code Generation",
      "1 Project Limit",
      "Shared Cloud Hosting",
      "Community Support",
    ],
    buttonText: "Current Plan",
    primary: false,
  },
  {
    name: "Starter",
    icon: Zap,
    description: "For indie developers and early-stage startups shipping fast.",
    price: 2470,
    tokens: "5M",
    badge: "Most Popular",
    features: [
      "Full AI Code Generation",
      "Multi-Language Support",
      "Performance Optimization",
      "Priority Cloud Hosting",
    ],
    buttonText: "Get Started",
    primary: true,
  },
  {
    name: "Pro",
    icon: Crown,
    description: "For power builders and growing teams scaling production apps.",
    price: 8462,
    tokens: "20M",
    badge: "Best Value",
    features: [
      "Full-Stack Development",
      "Optimization & Bug Fixes",
      "Dedicated Cloud Hosting",
      "Team Collaboration",
      "24/7 Priority Support",
    ],
    buttonText: "Upgrade to Pro",
    primary: false,
  },
];

function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const navigate = useNavigate();

  const handleButtonClick = (plan) => {
    if (plan.price === 0) return;
    navigate("/checkout", { state: { plan: plan.name } });
  };

  return (
    <section
      id="pricing"
      className="relative py-14 sm:py-24 px-3 sm:px-6 lg:px-8 bg-zinc-950 text-zinc-100 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[min(640px,100vw)] h-[240px] bg-white/[0.025] blur-3xl rounded-full"
      />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center mb-10 sm:mb-12"
        >
          <div
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="w-fit max-w-full mx-auto px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-[11px] sm:text-xs text-zinc-300 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span className="truncate">Pricing • {BRAND.name}</span>
          </div>

          <h2
            style={{ fontFamily: "'Syne', sans-serif" }}
            className="text-2xl sm:text-3xl md:text-[38px] font-semibold tracking-[-0.03em] leading-tight text-white"
          >
            Simple, transparent pricing.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            Start free, then upgrade as you grow. No hidden fees, cancel
            anytime.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-1.5 mt-6 p-1 rounded-full bg-[#18181a] border border-white/10">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                !isAnnual
                  ? "bg-white text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isAnnual
                  ? "bg-white text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>Annual</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isAnnual
                    ? "bg-zinc-950 text-emerald-400"
                    : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                }`}
              >
                -20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* 3 Clean Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
          {plans.map((plan, index) => {
            const Icon = plan.icon;
            const displayPrice =
              plan.price === 0
                ? 0
                : isAnnual
                ? Math.floor(plan.price * 12 * 0.8)
                : plan.price;

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className={`relative rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border flex flex-col justify-between transition-colors ${
                  plan.primary
                    ? "border-white/25 bg-[#272726]/80 shadow-2xl"
                    : "border-white/10 bg-[#18181a] hover:border-white/20"
                }`}
              >
                <div>
                  {/* Top Row: Icon + Name + Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center border ${
                          plan.primary
                            ? "bg-white text-zinc-950 border-white"
                            : "bg-[#262625] text-zinc-200 border-zinc-700/60"
                        }`}
                      >
                        <Icon size={15} />
                      </div>
                      <h3
                        style={{ fontFamily: "'Syne', sans-serif" }}
                        className="text-lg font-semibold text-white tracking-[-0.02em]"
                      >
                        {plan.name}
                      </h3>
                    </div>

                    <span
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                        plan.primary
                          ? "bg-amber-400/15 text-amber-300 border-amber-400/30"
                          : "bg-[#0c0c0e]/80 text-zinc-400 border-zinc-800"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-5">
                    {plan.description}
                  </p>

                  {/* Price */}
                  <div className="mb-5 pb-5 border-b border-white/10">
                    <div className="flex items-baseline gap-1">
                      <span
                        style={{ fontFamily: "'Syne', sans-serif" }}
                        className="text-3xl font-semibold text-white tracking-[-0.03em]"
                      >
                        {plan.price === 0 ? "Free" : `₹${displayPrice.toLocaleString("en-IN")}`}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-xs text-zinc-400">
                          {isAnnual ? "/year" : "/month"}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-xs text-zinc-400">
                      <span className="font-semibold text-emerald-400">
                        {plan.tokens}
                      </span>{" "}
                      tokens / month
                    </div>
                  </div>

                  {/* Features */}
                  <ul className="space-y-2.5 mb-6">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300"
                      >
                        <Check className="w-4 h-4 mt-0.5 text-amber-400 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  onClick={() => handleButtonClick(plan)}
                  disabled={plan.price === 0}
                  className={`w-full py-2.5 px-5 rounded-full text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-1.5 ${
                    plan.price === 0
                      ? "bg-[#262625] border border-zinc-700/60 text-zinc-400 cursor-default"
                      : plan.primary
                      ? "bg-white hover:bg-zinc-200 text-zinc-950 cursor-pointer"
                      : "bg-[#262625] hover:bg-[#2f2f2e] border border-zinc-700/60 text-white cursor-pointer"
                  }`}
                >
                  <span>{plan.buttonText}</span>
                  {plan.price > 0 && <ArrowUpRight size={14} />}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Pricing;
