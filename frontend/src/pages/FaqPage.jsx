import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import LightPillar from "../ReactBits/LightPillar";

const faqs = [
  {
    question: "What is Devplex AI?",
    answer:
      "Devplex AI is an AI-powered SaaS factory that helps founders and developers build fully functional software products in hours, without needing a technical team.",
  },
  {
    question: "How does Devplex AI work?",
    answer:
      "Users describe their idea in natural language, and our AI agents handle the coding, UI/UX design, debugging, API integrations, and deployment automatically.",
  },
  {
    question: "Who can use Devplex AI?",
    answer:
      "Non-technical founders who want to build products without hiring developers. Developers looking to speed up coding and automate repetitive tasks. Startups, indie hackers, and businesses that need rapid software development.",
  },
  {
    question: "What kind of applications can I build with Devplex AI?",
    answer:
      "You can build web apps, SaaS products, APIs, automation tools, dashboards, and more. The platform is optimized for startup-friendly, scalable applications.",
  },
  {
    question: "Do I need coding knowledge to use Devplex AI?",
    answer:
      "No! The platform is designed for both technical and non-technical users. Developers can refine the AI-generated code, while non-tech users can launch without writing a single line of code.",
  },
  {
    question: "How much does Devplex AI cost?",
    answer:
      "We offer a tiered pricing model with Free, Starter, Business, and Enterprise plans. Each plan provides different levels of AI usage, automation, and support.",
  },
];

const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <motion.div 
      initial={false}
      animate={{ backgroundColor: isOpen ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.02)" }}
      className="overflow-hidden cursor-pointer rounded-xl border border-white/10 backdrop-blur-sm hover:border-white/20 transition-all duration-300"
    >
      <button
        className="w-full flex items-center justify-between p-4 md:p-6 text-left"
        onClick={onClick}
      >
        <span
          className={`text-sm md:text-lg font-medium transition-colors duration-300 ${
            isOpen
              ? "text-indigo-400"
              : "text-gray-200 hover:text-white"
          }`}
        >
          {question}
        </span>
        <div className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ${
          isOpen ? "bg-indigo-500/20 text-indigo-400" : "bg-white/5 text-gray-400 group-hover:bg-white/10"
        }`}>
          {isOpen ? (
            <Minus className="w-4 h-4" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="px-4 md:px-6 pb-6 pt-0">
              <p className="text-gray-400 text-sm md:text-base leading-relaxed border-t border-white/5 pt-4">
                {answer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <Layout>
      <Helmet>
        <title>FAQ's - Devplex</title>
      </Helmet>

      <div className="min-h-screen relative overflow-hidden bg-black text-white">
        {/* Background Elements */}
        <div className="absolute inset-0 z-0">
          <LightPillar
            topColor="#9effdf"
            bottomColor="#5227ff"
            intensity={1.0}
            rotationSpeed={1.0}
            glowAmount={0.002}
            pillarWidth={4.7}
            pillarHeight={0.4}
            noiseIntensity={2}
            pillarRotation={68}
            interactive={false}
            mixBlendMode="normal"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/50 to-black"></div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-24 md:py-32 relative z-10">
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div className="flex justify-center items-center gap-2 mb-6">
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 3,
                  ease: "easeInOut",
                }}
                className="text-2xl"
              >
                💡
              </motion.div>
              <span className="text-sm md:text-base font-medium ">
                Help Center
              </span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl  mb-6 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              Frequently Asked Questions
            </h1>

            <motion.p
              className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              Everything you need to know about Devplex AI and how it can help
              you build better software.
            </motion.p>
          </motion.div>

          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            {faqs.map((faq, index) => (
              <FAQItem
                key={index}
                index={index}
                question={faq.question}
                answer={faq.answer}
                isOpen={index === openIndex}
                onClick={() => setOpenIndex(index === openIndex ? -1 : index)}
              />
            ))}
          </motion.div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
}

export default FAQ;