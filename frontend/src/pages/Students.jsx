import React from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import ColorBends from "../ReactBits/ColorBends";
import {
  GraduationCap,
  Sparkles,
  Zap,
  ShieldCheck,
  BookOpen,
  UserPlus,
  Rocket,
  Laptop,
  ArrowRight,
  Mail,
} from "lucide-react";

export default function Students() {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: GraduationCap,
      title: "Student Pricing",
      description:
        "Exclusive discounts and bonus tokens for verified students.",
      color: "text-indigo-600 dark:text-indigo-400",
    },
    {
      icon: Sparkles,
      title: "AI Tools Access",
      description:
        "Full access to Devplex AI builders, cloners, and assistants.",
      color: "text-purple-600 dark:text-purple-400",
    },
    {
      icon: Zap,
      title: "Project Boost",
      description: "Generate complete MVPs for hackathons and course projects.",
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      icon: ShieldCheck,
      title: "Career Ready",
      description:
        "Production-grade scaffolds, best practices, and security defaults.",
      color: "text-amber-600 dark:text-amber-400",
    },
  ];

  const programs = [
    {
      icon: BookOpen,
      title: "University Program",
      description: "Partner with us to provide campus-wide Devplex access.",
      badge: "Institutions",
    },
    {
      icon: UserPlus,
      title: "Campus Ambassador",
      description: "Lead workshops, earn rewards, and grow your portfolio.",
      badge: "Leadership",
    },
    {
      icon: Rocket,
      title: "Hackathon Support",
      description: "Credits, templates, and toolkits for fast prototyping.",
      badge: "Events",
    },
    {
      icon: Laptop,
      title: "Learning Tracks",
      description:
        "Curated paths for frontend, backend, and full-stack builds.",
      badge: "Curriculum",
    },
  ];

  const steps = [
    {
      title: "Verify",
      description: "Sign up with a student email and basic details.",
    },
    {
      title: "Choose Plan",
      description: "Pick student pricing with bonus build tokens.",
    },
    {
      title: "Build",
      description: "Describe your idea and generate a working MVP.",
    },
    {
      title: "Ship",
      description: "Iterate, optimize, and deploy when ready.",
    },
  ];

  return (
    <Layout>
      <Helmet>
        <title>Students – Devplex</title>
      </Helmet>

      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <ColorBends />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl text-white tracking-tight mb-8">
            Devplex for Students
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-zinc-300 mb-10">
            Build portfolio-ready projects fast. Learn modern stacks. Launch
            ideas with AI.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => navigate("/signup")}
              className="px-5 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-100 transition-all"
            >
              Get Student Access
            </button>
            <Link
              to="/contact"
              className="px-5 py-3 rounded-full bg-transparent border border-white/30 text-white hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Mail size={16} />
              Contact Partnerships
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b, i) => (
              <div
                key={i}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6 shadow-sm"
              >
                <div className={`mb-4 ${b.color}`}>
                  <b.icon className="w-6 h-6" />
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {b.title}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {b.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-zinc-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              Programs
            </div>
            <Link
              to="/join-us"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-500"
            >
              Apply Now
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {programs.map((p, i) => (
              <div
                key={i}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
                    {p.badge}
                  </p>
                  <p className="text-gray-400 text-xs">Devplex</p>
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {p.title}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {p.description}
                </p>
                <div className="text-indigo-600 dark:text-indigo-400">
                  <span className="inline-flex items-center gap-2 text-sm font-medium">
                    <span className="rounded-full p-1.5 bg-indigo-50 dark:bg-indigo-900/20" />
                    <span className="flex items-center gap-1">
                      Learn more
                      <ArrowRight size={14} />
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              How It Works
            </div>
            <div className="text-gray-600 dark:text-gray-400">
              Four simple steps to launch
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div
                key={i}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6"
              >
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold mb-4">
                  {i + 1}
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  {s.title}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {s.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-black">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-3xl border border-zinc-800 p-10 bg-gradient-to-r from-indigo-900/40 to-purple-900/40">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-3">
                Ready to build your portfolio and MVPs?
              </div>
              <div className="text-zinc-300 mb-6">
                Start with student pricing and unlock AI-powered workflows.
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => navigate("/signup")}
                  className="px-5 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-100"
                >
                  Get Started
                </button>
                <Link
                  to="/pricing"
                  className="px-5 py-3 rounded-full bg-transparent border border-white/30 text-white hover:bg-white/10"
                >
                  View Plans
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </Layout>
  );
}
