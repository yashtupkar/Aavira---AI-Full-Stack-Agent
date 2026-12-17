import React, { useState } from "react";
import { Check, Zap, Star, Gem, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export const plans = [
  {
    name: "Free",
    icon: <Star className="w-5 h-5 text-yellow-400 dark:text-yellow-400" />,
    description: "For individual developers and non-tech founders.",
    tokens: "500k",
    price: 0,
    perPerson: "Basic",
    features: [
      "Basic Code Snippets",
      "1 Project Limit",
      "Shared Cloud Hosting",
      "Community Support",
    ],
    buttonText: "Active",
    primary: false,
  },
  {
    name: "Starter",
    icon: <Zap className="w-5 h-5 text-blue-400 dark:text-blue-400" />,
    description: "For Initial stage startups & indie developers.",
    price: 2470,
    tokens: "5M",
    perPerson: "Recommended",
    features: [
      "AI Code Generation",
      "Multi-Language Support",
      "Performance Optimization",
      "Better Cloud Hosting",
    ],
    buttonText: "Get Started",
    primary: true,
    offer: "Most Popular",
  },
  {
    name: "Business",
    icon: <Gem className="w-5 h-5 text-purple-400 dark:text-purple-400" />,
    description: "For growing startups & small businesses.",
    price: 8462,
    tokens: "20M",
    perPerson: "Best Value",
    features: [
      "Full-Stack Development",
      "Optimization & Bug Fixes",
      "Dedicated Cloud Hosting",
      "Team Collaboration",
      "AI Security & Compliance",
      "24/7 Support",
    ],
    buttonText: "Upgrade Now",
    primary: false,
  },
  {
    name: "Enterprise",
    icon: <Crown className="w-5 h-5 text-amber-400 dark:text-amber-400" />,
    description: "For large businesses needing AI & security.",
    price: "Custom",
    perPerson: "Tailored Solution",
    features: [
      "Custom AI Models",
      "Unlimited Projects",
      "Enterprise-Grade Security",
      "Flexible Cloud Options",
      "Advanced Team Management",
      "Dedicated Support",
    ],
    buttonText: "Contact Sales",
    primary: false,
  },
];

function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const navigate = useNavigate();

  const handleButtonClick = (plan) => {
    if (plan.name === "Enterprise") {
      navigate("/enterprise");
    } else {
      if (plan.buttonText !== "Active") {
        navigate("/checkout", { state: { plan: plan.name } });
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-5 rounded-full bg-[#1d1d1c] border border-white/10 text-xs font-mono text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Simple &amp; Transparent Pricing
          </div>
          <h1
            style={{ fontFamily: "'Syne', sans-serif" }}
            className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white"
          >
            Pricing built for{" "}
            <span
              style={{ fontFamily: "'Instrument Serif', serif" }}
              className="italic font-normal text-zinc-200 text-[1.1em]"
            >
              every stage.
            </span>
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto">
            Start free, then upgrade as you grow. No hidden fees, cancel
            anytime.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-3 mt-7 p-1.5 rounded-full bg-[#1d1d1c] border border-white/10">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                !isAnnual ? "bg-[#272726] text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isAnnual ? "bg-[#272726] text-white" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Annual
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                -20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className={`relative rounded-[24px] p-5 transition-colors border flex flex-col justify-between ${
                plan.primary
                  ? "border-white/25 bg-[#272726] shadow-2xl"
                  : "border-white/10 bg-[#1d1d1c] hover:border-white/20"
              }`}
            >
              {plan.offer && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap">
                  {plan.offer}
                </div>
              )}

              <div className="flex items-center mb-4">
                {plan.icon}
                <h3 className="text-xl font-bold ml-2">{plan.name}</h3>
              </div>

              <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
                {plan.description}
              </p>

              <div className="mb-6">
                <div className="flex items-end">
                  {plan.price === "Custom" ? (
                    <span className="text-3xl font-bold">Custom</span>
                  ) : (
                    <>
                      {plan.price === 0 ? (
                        <span className="text-gray-600 text-3xl font-bold dark:text-white">
                          Free
                        </span>
                      ) : (
                        <>
                          <span className="text-3xl font-bold">
                            ₹
                            {isAnnual
                              ? Math.floor(plan.price * 12 * 0.8)
                              : plan.price}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400 ml-1">
                            {isAnnual ? "/year" : "/month"}
                          </span>
                        </>
                      )}
                    </>
                  )}
                </div>
                {plan.tokens ? (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-extrabold text-xl text-green-600 dark:text-green-500">
                      {plan.tokens}
                    </span>{" "}
                    tokens /month
                  </div>
                ) : (
                  <div className="font-bold text-green-600 dark:text-green-500 text-lg">
                    Based on Requirements
                  </div>
                )}
                <div
                  className={`text-xs mt-1 ${
                    plan.primary
                      ? "text-blue-500 dark:text-blue-300"
                      : "text-gray-500"
                  }`}
                >
                  {plan.perPerson}
                </div>
              </div>

              <button
                onClick={() => handleButtonClick(plan)}
                className={`w-full py-3 rounded-lg font-medium transition-all duration-300 mb-6 ${
                  plan.primary
                    ? "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/30 text-white"
                    : "border border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-900 dark:text-white"
                } ${
                  plan.buttonText === "Active"
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
              >
                {plan.buttonText}
              </button>

              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start text-sm text-gray-700 dark:text-gray-300"
                  >
                    <Check className="flex-shrink-0 w-4 h-4 mt-0.5 text-blue-500" />
                    <span className="ml-2">{feature}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-16 text-center text-gray-500 dark:text-gray-400 text-sm"
        >
          <p>
            All plans come with a 14-day free trial. Need something custom?{" "}
            <br className="hidden sm:block" />
            Contact our{" "}
            <a
              href="#"
              className="text-blue-500 dark:text-blue-400 hover:underline"
            >
              sales team
            </a>{" "}
            for enterprise solutions.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Pricing;