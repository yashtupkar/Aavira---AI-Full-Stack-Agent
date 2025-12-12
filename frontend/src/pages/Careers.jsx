import React from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import ColorBends from "../ReactBits/ColorBends";
import {
  Briefcase,
  Users,
  Heart,
  ShieldCheck,
  Zap,
  Globe,
  Laptop,
  GraduationCap,
  ArrowRight,
  Mail
} from "lucide-react";

export default function Careers() {
  const navigate = useNavigate();

  const values = [
    {
      icon: Heart,
      title: "Customer Obsession",
      description: "We build products that make founders and developers faster.",
      color: "text-pink-600 dark:text-pink-400",
    },
    {
      icon: ShieldCheck,
      title: "Trust & Security",
      description: "We ship secure defaults and respect user data.",
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      icon: Zap,
      title: "Bias for Action",
      description: "We move quickly and iterate with quality.",
      color: "text-yellow-600 dark:text-yellow-400",
    },
    {
      icon: Globe,
      title: "Remote-First",
      description: "Distributed team across timezones with async-first culture.",
      color: "text-indigo-600 dark:text-indigo-400",
    },
  ];

  const benefits = [
    { icon: Briefcase, title: "Competitive Compensation", description: "Salary + performance bonuses" },
    { icon: Laptop, title: "Top Tools", description: "Mac or PC, your choice" },
    { icon: Users, title: "Inclusive Team", description: "Collaborative, supportive culture" },
    { icon: GraduationCap, title: "Learning Budget", description: "Conferences, courses, books" },
  ];

  const roles = [
    {
      team: "Engineering",
      openings: [
        { title: "Frontend Engineer", location: "Remote", type: "Full-time" },
        { title: "Backend Engineer", location: "Remote", type: "Full-time" },
        { title: "AI/ML Engineer", location: "Remote", type: "Full-time" },
      ],
    },
    {
      team: "Design",
      openings: [
        { title: "Product Designer", location: "Remote", type: "Full-time" },
        { title: "Brand Designer", location: "Remote", type: "Contract" },
      ],
    },
    {
      team: "Product",
      openings: [
        { title: "Product Manager", location: "Remote", type: "Full-time" },
      ],
    },
    {
      team: "Partnerships",
      openings: [
        { title: "University Partnerships", location: "Remote", type: "Contract" },
      ],
    },
  ];

  return (
    <Layout>
      <Helmet>
        <title>Careers – Devplex</title>
      </Helmet>

      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <ColorBends />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl text-white tracking-tight mb-8">Join Devplex</h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-zinc-300 mb-10">
            Help build the AI-powered future of software creation.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => navigate("/join-us")}
              className="px-5 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-100 transition-all"
            >
              View Open Roles
            </button>
            <Link
              to="/contact"
              className="px-5 py-3 rounded-full bg-transparent border border-white/30 text-white hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Mail size={16} />
              Contact Hiring
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div key={i} className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6">
                <div className={`${v.color} mb-4`}>
                  <v.icon className="w-6 h-6" />
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{v.title}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{v.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-zinc-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Benefits</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b, i) => (
              <div key={i} className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6">
                <div className="text-indigo-600 dark:text-indigo-400 mb-4">
                  <b.icon className="w-6 h-6" />
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{b.title}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{b.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Open Roles</div>
          <div className="grid grid-cols-1 gap-8">
            {roles.map((group, gi) => (
              <div key={gi} className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">{group.team}</div>
                  <div className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
                    {group.openings.length} roles
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.openings.map((r, ri) => (
                    <div key={ri} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-zinc-800">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{r.title}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">{r.location} • {r.type}</div>
                      </div>
                      <Link
                        to="/join-us"
                        className="text-indigo-600 dark:text-indigo-400 text-sm font-medium inline-flex items-center gap-1"
                      >
                        Apply
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  ))}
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
              <div className="text-3xl font-bold text-white mb-3">Don’t see the perfect role?</div>
              <div className="text-zinc-300 mb-6">We’re always excited to meet talented people. Reach out.</div>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => navigate("/join-us")}
                  className="px-5 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-100"
                >
                  Join Us
                </button>
                <Link
                  to="/contact"
                  className="px-5 py-3 rounded-full bg-transparent border border-white/30 text-white hover:bg-white/10 flex items-center gap-2"
                >
                  <Mail size={16} />
                  Contact Hiring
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
