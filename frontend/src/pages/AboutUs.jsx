import React from "react";
import { motion } from "framer-motion";
import {
  Rocket,
  Code,
  Users,
  Zap,
  Sparkles,
  Shield,
  BarChart3,
  Clock,
  LifeBuoy,
  ArrowUpRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import BRAND from "../config/brand";

const METRICS = [
  {
    icon: Rocket,
    value: "10x",
    label: "Faster Deployment",
    description: "Compared to traditional development workflows",
  },
  {
    icon: Code,
    value: "98%",
    label: "Code Accuracy",
    description: "With continuous AI-driven improvements",
  },
  {
    icon: Users,
    value: "1k+",
    label: "Active Builders",
    description: "Shipping products across 42+ countries",
  },
  {
    icon: BarChart3,
    value: "87%",
    label: "Cost Reduction",
    description: "Average savings on development budgets",
  },
];

const CAPABILITIES = [
  {
    tag: "01",
    icon: Zap,
    title: "90% Faster",
    description: "Launch your product 90% faster with AI-driven workflows.",
  },
  {
    tag: "02",
    icon: BarChart3,
    title: "50% Cheaper",
    description: "Cut development costs by over half without sacrificing quality.",
  },
  {
    tag: "03",
    icon: Clock,
    title: "Instant Start",
    description: "Go from a single prompt to a working build in minutes.",
  },
  {
    tag: "04",
    icon: Code,
    title: "AI-Powered Coding",
    description: "Code smarter with multi-model agents and live preview.",
  },
  {
    tag: "05",
    icon: Shield,
    title: "Enterprise Security",
    description: "Built-in protection and isolation that scales with you.",
  },
  {
    tag: "06",
    icon: LifeBuoy,
    title: "Dev Support",
    description: "Assisted guidance and debugging whenever you need it.",
  },
];

function AboutUs() {
  const navigate = useNavigate();

  return (
    <Layout>
      <Helmet>
        <title>About — {BRAND.name}</title>
        <meta
          name="description"
          content={`Learn about ${BRAND.name} and how we empower builders to ship software faster with AI.`}
        />
      </Helmet>

      <div className="bg-zinc-950 min-h-screen text-zinc-100 overflow-hidden">
        {/* Hero Section */}
        <section className="relative pt-24 sm:pt-32 pb-14 sm:pb-20 px-3 sm:px-6 lg:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[min(640px,100vw)] h-[260px] bg-white/[0.03] blur-3xl rounded-full"
          />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="w-fit max-w-full mx-auto px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-[11px] sm:text-xs text-zinc-300 shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="truncate">
                  About • {BRAND.name}
                </span>
              </div>

              <h1
                style={{ fontFamily: "'Syne', sans-serif" }}
                className="text-2xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.03em] leading-tight text-white mb-4 sm:mb-5"
              >
                Building the future of software creation.
              </h1>

              <p className="max-w-2xl mx-auto text-sm sm:text-base text-zinc-400 leading-relaxed mb-7 sm:mb-8">
                At {BRAND.name}, we combine human creativity with AI intelligence
                to create tools that empower developers and founders to build
                faster, smarter, and without friction.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-zinc-200 rounded-full text-zinc-950 font-medium text-sm transition-colors cursor-pointer"
                >
                  <span>Start Building</span>
                  <ArrowUpRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/contact")}
                  className="inline-flex items-center justify-center px-6 py-3 bg-[#262625] hover:bg-[#2f2f2e] border border-zinc-700/60 rounded-full text-zinc-200 font-medium text-sm transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Vision & Mission + Metrics */}
        <section className="py-10 sm:py-16 px-3 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="p-5 sm:p-7 rounded-2xl sm:rounded-[24px] bg-[#18181a] border border-white/10 hover:border-white/20 transition-colors flex flex-col gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-200">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h2
                    style={{ fontFamily: "'Syne', sans-serif" }}
                    className="text-lg sm:text-xl font-semibold text-white mb-2 tracking-[-0.02em]"
                  >
                    Our Vision
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    We empower individuals and teams to control their software
                    destiny with intuitive, AI-native tools. From ideation to
                    production deployment, {BRAND.name} removes boilerplate so
                    you can focus on what matters.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.06 }}
                className="p-5 sm:p-7 rounded-2xl sm:rounded-[24px] bg-[#18181a] border border-white/10 hover:border-white/20 transition-colors flex flex-col gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-200">
                  <Zap size={16} />
                </div>
                <div>
                  <h2
                    style={{ fontFamily: "'Syne', sans-serif" }}
                    className="text-lg sm:text-xl font-semibold text-white mb-2 tracking-[-0.02em]"
                  >
                    Our Mission
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Simplify full-stack software creation. Building, iterating,
                    previewing, and shipping web applications should take
                    minutes instead of weeks—accessible to every builder.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {METRICS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: index * 0.05 }}
                    className="p-4 sm:p-6 rounded-2xl sm:rounded-[24px] bg-[#18181a] border border-white/10 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        style={{ fontFamily: "'Syne', sans-serif" }}
                        className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.03em]"
                      >
                        {item.value}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-300 shrink-0">
                        <Icon size={14} />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-white mb-1">
                        {item.label}
                      </p>
                      <p className="text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="relative py-14 sm:py-20 px-3 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="text-center mb-10 sm:mb-14"
            >
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="w-fit max-w-full mx-auto px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-[11px] sm:text-xs text-zinc-300 shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="truncate">Why {BRAND.name}</span>
              </div>

              <h2
                style={{ fontFamily: "'Syne', sans-serif" }}
                className="text-2xl sm:text-3xl md:text-[38px] font-semibold tracking-[-0.03em] leading-tight text-white max-w-2xl mx-auto"
              >
                Everything you need to build faster and better.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto">
                Flexible, reliable, and stress-free AI development built for
                modern product teams and solo builders.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {CAPABILITIES.map((feature, index) => {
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
                      <h3
                        style={{ fontFamily: "'Syne', sans-serif" }}
                        className="text-lg font-semibold text-white mb-2 tracking-[-0.02em]"
                      >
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

        {/* Bottom CTA */}
        <section className="w-full pb-14 sm:pb-20 pt-4 px-3 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="relative overflow-hidden rounded-2xl sm:rounded-[26px] bg-[#18181a] border border-white/10 shadow-2xl p-5 sm:p-10 md:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/[0.04] blur-3xl"
              />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8">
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
                    <span className="truncate">
                      {BRAND.name} • {BRAND.tagline}
                    </span>
                  </div>

                  <h2
                    style={{ fontFamily: "'Syne', sans-serif" }}
                    className="text-2xl sm:text-3xl md:text-[34px] font-semibold text-white mb-3 tracking-[-0.03em] leading-tight"
                  >
                    Want to know more about {BRAND.name}?
                  </h2>

                  <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Reach out to our team or jump straight into the workspace
                    and build your first app for free.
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
                    onClick={() => navigate("/signup")}
                    className="inline-flex items-center justify-center px-6 py-3 bg-[#262625] hover:bg-[#2f2f2e] border border-zinc-700/60 rounded-full text-zinc-200 font-medium text-sm transition-colors cursor-pointer"
                  >
                    Start for Free
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </Layout>
  );
}

export default AboutUs;
