import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import BRAND from "../../config/brand";

const FAQ_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "workspace", label: "Workspace" },
  { id: "privacy", label: "Privacy & Security" },
  { id: "pricing", label: "Pricing & Plans" },
];

const FAQ_ITEMS = [
  {
    category: "workspace",
    question: `What makes ${BRAND.name} different from standard AI chat tools?`,
    answer: `${BRAND.name} brings creation, conversation, and discovery together in one unified workspace. Instead of losing context across disconnected tabs, you can research with verified citations, collaborate in persistent threads, and build live artifacts side-by-side.`,
  },
  {
    category: "workspace",
    question: "Which AI models can I use inside the workspace?",
    answer: `${BRAND.name} features adaptive multi-model routing across leading reasoning, coding, and fast-response models. You can let ${BRAND.name} automatically select the best model for your task or pin a preferred model per project.`,
  },
  {
    category: "workspace",
    question: "How does discovery and source verification work?",
    answer:
      "When researching or asking factual questions, discovery mode grounds responses against live, indexed sources and attaches clickable citations so you can verify every claim in one click.",
  },
  {
    category: "privacy",
    question: "Is my workspace data used to train AI models?",
    answer: `Never. Your prompts, uploaded files, and generated projects remain private to your account or team. ${BRAND.name} enforces strict zero-retention agreements and never trains foundation models on your private workspace data.`,
  },
  {
    category: "privacy",
    question: "What security controls are available for teams?",
    answer:
      "Team workspaces include role-based access controls, encrypted project storage, and enterprise-ready authentication so organizations can collaborate with confidence.",
  },
  {
    category: "pricing",
    question: "Can I start for free and upgrade or cancel anytime?",
    answer: `Yes. You can explore ${BRAND.name} on the free tier with daily runs and upgrade whenever you need higher limits, priority model access, or team collaboration—with no long-term lock-in.`,
  },
  {
    category: "pricing",
    question: "How can I reach support or request custom enterprise plans?",
    answer: `You can reach our team anytime at ${BRAND.supportEmail} or through the Contact page for onboarding help, custom quotas, or enterprise security reviews.`,
  },
];

const FAQSection = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFaqs =
    activeCategory === "all"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  const handleCategoryChange = (categoryId) => {
    setActiveCategory(categoryId);
    setOpenIndex(0);
  };

  return (
    <section
      id="faq"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-zinc-950 overflow-hidden"
    >
      {/* Subtle Hero-matched radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[640px] h-[260px] bg-white/[0.03] blur-3xl rounded-full"
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center mb-10"
        >
          {/* Hero-style mono pill badge */}
          <div
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="w-fit mx-auto px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-xs text-zinc-300 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span>FAQ • {BRAND.name} Workspace</span>
          </div>

          <h2
            style={{ fontFamily: "'Syne', sans-serif" }}
            className="text-2xl sm:text-3xl md:text-[36px] font-semibold tracking-[-0.03em] leading-tight text-white"
          >
            Questions, answered clearly.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            {BRAND.description}
          </p>
        </motion.div>

        {/* Category Filter Pills — matching Hero control bar */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 mb-8"
          role="group"
          aria-label="Filter FAQ by category"
        >
          {FAQ_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-zinc-950 shadow-sm"
                    : "bg-[#262625] border border-zinc-700/60 text-zinc-400 hover:text-white hover:border-zinc-600"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {/* Hero-inspired rounded-[26px] container */}
        <div className="bg-[#18181a] border border-white/10 rounded-[26px] shadow-2xl overflow-hidden divide-y divide-white/[0.07]">
          {filteredFaqs.map((item, index) => {
            const isOpen = openIndex === index;
            const numLabel = String(index + 1).padStart(2, "0");
            return (
              <div
                key={item.question}
                className={`transition-colors ${
                  isOpen ? "bg-[#272726]/65" : "hover:bg-[#272726]/30"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-7 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      className={`text-xs shrink-0 transition-colors ${
                        isOpen ? "text-amber-400" : "text-zinc-500"
                      }`}
                    >
                      {numLabel}
                    </span>
                    <span className="text-sm sm:text-base font-medium text-zinc-100 leading-snug">
                      {item.question}
                    </span>
                  </div>

                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isOpen
                        ? "bg-white text-zinc-950 rotate-45"
                        : "bg-[#262625] border border-zinc-700/60 text-zinc-300"
                    }`}
                  >
                    <Plus size={14} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-7 pb-5 pl-12 sm:pl-14 text-sm text-zinc-400 leading-relaxed">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Bottom Bar inside FAQ card */}
          <div className="px-5 sm:px-7 py-4 bg-[#121214] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-zinc-400">
              <img
                src={BRAND.logoPath}
                alt={`${BRAND.name} Logo`}
                className="w-5 h-4 object-contain opacity-90"
              />
              <span>Still have questions about {BRAND.name}?</span>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-medium transition-colors"
            >
              <span>Contact Support</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
