import React, { useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import ColorBends from "../ReactBits/ColorBends";
import {
  ArrowUpRight,
  Clock,
  MapPin,
  Sparkles,
  Search
} from "lucide-react";

export default function Careers() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("View all");

  // Flattened roles for easier filtering, ensuring we keep the original data structure's intent
  const roles = [
    {
      id: 1,
      title: "Frontend Architect / UX Engineer",
      team: "Development",
      description: "We're looking for a mid-level wrapper for our frontend team.",
      type: "Full-time",
      location: "Bangalore",
      slug: "frontend-architect",
      experience: "1-3 yrs"
    },
    {
      id: 2,
      title: "AI Engineer (LLM Operations & RAG)",
      team: "Development",
      description: "We're looking for an experienced AI engineer to join our team.",
      type: "Full-time",
      location: "Bangalore",
      slug: "ai-engineer",
      experience: "1-3 yrs"
    },
    {
      id: 3,
      title: "Cloud & DevOps Engineer",
      team: "Cloud",
      description: "We're looking for a DevOps engineer to join our team.",
      type: "Full-time",
      location: "Bangalore",
      slug: "devops-engineer",
      experience: "1-3 yrs"
    }
  
  ];

  const categories = ["View all", "Development","Cloud", "Design", "Marketing", "Customer Service",  "Management"];

  const filteredRoles = activeTab === "View all"
    ? roles
    : roles.filter(role => role.team === activeTab);

  return (
    <Layout>
      <Helmet>
        <title>Careers – Devplex</title>
      </Helmet>

      <div className="relative bg-black min-h-screen pt-32 pb-20 overflow-hidden">
        {/* Ambient Background */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-900/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-900/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 lg:px-8 relative z-10">

          {/* Header Section */}
          <div className="mb-16">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 text-xs font-medium text-white mb-6"
            >
              We're hiring!
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-6xl font-semibold text-white tracking-tight mb-6"
            >
              Be part of our mission
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-zinc-400 max-w-2xl leading-relaxed"
            >
              We're looking for passionate people to join us on our mission. We value flat hierarchies, clear communication, and full ownership and responsibility.
            </motion.p>
          </div>

          {/* Filter Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-3 mb-16"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${activeTab === cat
                    ? "bg-white text-black border-white"
                    : "bg-transparent text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-white"
                  } `}
              >
                {cat}
              </button>
            ))}
          </motion.div>

          {/* Job List */}
          <motion.div
            layout
            className="space-y-0"
          >
            <div className="w-full h-px bg-zinc-800 mb-8" />
            <AnimatePresence mode="popLayout">
              {filteredRoles.map((role) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  key={role.id}
                  className="group relative border-b border-zinc-800 py-8 first:pt-0"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div className="flex-1">
                      <h3 className="text-2xl font-semibold text-white mb-3 group-hover:text-indigo-400 transition-colors">
                        {role.title}
                      </h3>
                      <p className="text-zinc-400 mb-6 text-lg">
                        {role.description}
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-700 text-zinc-300 text-sm font-medium">
                          <MapPin size={14} />
                          {role.location}
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-700 text-zinc-300 text-sm font-medium">
                          <Clock size={14} />
                          {role.type}
                        </div>
                      </div>
                    </div>

                    <div className="md:pt-1">
                      <Link
                        to={`/join-us?role=${role.slug}`}
                        className="inline-flex items-center gap-2 text-lg font-medium text-white group-hover:text-indigo-400 transition-colors"
                      >
                        Apply <ArrowUpRight size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredRoles.length === 0 && (
              <div className="py-20 text-center">
                <div className="text-zinc-500 text-lg">No openings in this department right now.</div>
              </div>
            )}
          </motion.div>


          {/* Bottom Testimonial Section */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-32 mb-20 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-semibold text-white mb-4 leading-tight">
              Devplex truly values work-life balance. We work hard<br className="hidden md:block" /> and deliver, but at the end of the day you can switch off.
            </h2>
            <div className="mt-12 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 mb-4 overflow-hidden border-2 border-zinc-900">
                <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <div className="text-white font-medium">Frankie Sullivan</div>
              <div className="text-zinc-500 text-sm">Web Developer, Devplex</div>
            </div>
          </motion.div>

        </div>
      </div>
      <Footer />
    </Layout>
  );
}
