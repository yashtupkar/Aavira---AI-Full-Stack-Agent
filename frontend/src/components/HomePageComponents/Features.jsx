import React from "react";
import { motion } from "framer-motion";
import {
  Zap,
  Coins,
  Clock,
  Sparkles,
  ShieldCheck,
  Headphones,
} from "lucide-react";
import BRAND from "../../config/brand";

const features = [
  {
    icon: Zap,
    tag: "01",
    title: "90% Faster",
    description:
      "Move from prompt to production-ready interfaces and workflows in a fraction of the time.",
  },
  {
    icon: Coins,
    tag: "02",
    title: "50% Lower Cost",
    description:
      "Reduce engineering overhead with intelligent routing across fast and frontier AI models.",
  },
  {
    icon: Clock,
    tag: "03",
    title: "Instant Start",
    description:
      "Go from a raw idea to an interactive workspace in seconds—zero boilerplate setup.",
  },
  {
    icon: Sparkles,
    tag: "04",
    title: "AI-Powered Creation",
    description:
      "Create, converse, and discover inside one unified canvas built for builders and teams.",
  },
  {
    icon: ShieldCheck,
    tag: "05",
    title: "Private by Default",
    description:
      "Your prompts, files, and spaces stay encrypted with zero-retention safeguards.",
  },
  {
    icon: Headphones,
    tag: "06",
    title: "Dedicated Support",
    description:
      "Responsive engineering and onboarding support whenever your team needs a hand.",
  },
];

function Feature() {
  return (
    <section
      id="features"
      className="relative py-14 sm:py-24 px-3 sm:px-6 lg:px-8 bg-zinc-950 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[640px] h-[240px] bg-white/[0.025] blur-3xl rounded-full"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center mb-14"
        >
          <div
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="w-fit mx-auto px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-xs text-zinc-300 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span>Capabilities • {BRAND.name}</span>
          </div>

          <h2
            style={{ fontFamily: "'Syne', sans-serif" }}
            className="text-2xl sm:text-3xl md:text-[38px] font-semibold tracking-[-0.03em] leading-tight text-white max-w-2xl mx-auto"
          >
            Everything you need to create without limits.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto">
            {BRAND.description}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.tag}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group p-5 sm:p-7 rounded-2xl sm:rounded-[24px] bg-[#18181a] border border-white/10 hover:border-white/20 hover:bg-[#272726]/65 transition-all duration-200 flex flex-col justify-between gap-5 sm:gap-6"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-200 group-hover:bg-white group-hover:text-zinc-950 transition-colors duration-200">
                    <Icon size={16} />
                  </div>
                  <span
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    className="text-xs text-zinc-500 group-hover:text-amber-400 transition-colors"
                  >
                    {feature.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Feature;
