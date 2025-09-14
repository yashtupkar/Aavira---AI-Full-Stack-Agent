import React, { useState } from "react";
import { Check, Zap, Star, Gem, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const navigate = useNavigate();

  const plans = [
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

const handleButtonClick = (plan) => {
  if (plan.name === "Enterprise") {
    navigate("/enterprise");
  } else {
    navigate("/join-waitlist");
    // if (plan.buttonText !== "Active") {
    //   navigate("/checkout", { state: { plan: plan.name } });
    // }
  }
};

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <motion.div className="flex justify-center mb-8">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="text-2xl"
            >
              💸
            </motion.div>
            <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
              Simple & Transparent Pricing
            </motion.span>
          </motion.div>
          <h1
            className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
            Pricing built for <br className="sm:hidden" />
            every stage
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Start free, then upgrade as you grow. No hidden fees, cancel
            anytime.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center mt-8 mb-12">
            <span
              className={`mr-4 font-medium ${
                !isAnnual ? "text-gray-900 dark:text-white" : "text-gray-500"
              }`}
            >
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative w-14 h-8 rounded-full bg-gray-200 dark:bg-gray-800 focus:outline-none"
            >
              <div
                className={`absolute top-1 w-6 h-6 rounded-full transition-all duration-300 ${
                  isAnnual
                    ? "bg-blue-500 left-7"
                    : "bg-gray-500 dark:bg-gray-600 left-1"
                }`}
              />
            </button>
            <span
              className={`ml-4 font-medium ${
                isAnnual ? "text-gray-900 dark:text-white" : "text-gray-500"
              }`}
            >
              Annual{" "}
              <span className="text-sm text-blue-500 dark:text-blue-400">
                (Save 20%)
              </span>
            </span>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className={`relative rounded-2xl p-6 transition-all duration-300 border ${
                plan.primary
                  ? "border-blue-500/30 dark:border-blue-500/30 bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 shadow-lg shadow-blue-500/10 dark:shadow-blue-500/10 transform scale-[1.02]"
                  : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 hover:border-gray-300 dark:hover:border-gray-700"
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