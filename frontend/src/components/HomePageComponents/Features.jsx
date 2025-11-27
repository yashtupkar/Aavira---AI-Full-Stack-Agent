import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const features = [
  {
    image: "/assets/speedIcon.png",
    title: "90% Faster",
    description: "Launch your product 90% faster with AI-driven workflows.",
  },
  {
    image: "/assets/moneyIcon.png",
    title: "50% Cheaper",
    description: "Cut development costs by over half.",
  },
  {
    image: "/assets/clockIcon.png",
    title: "Instant Start",
    description: "Go from idea to build in minutes.",
  },
  {
    image: "/assets/aiIcon.png",
    title: "AI-Powered Coding",
    description: "Code smarter, not harder, with intelligent AI agents.",
  },
  {
    image: "/assets/enterpriseIcon.png",
    title: "Enterprise Security",
    description: "Built-in protection that scales with you.",
  },
  {
    image: "/assets/supportIcon.png",
    title: "Dev Support",
    description: "Assisted help when you need it most.",
  },
];

const cardHover = {
  rest: { scale: 1, y: 0 },
  hover: {
    scale: 1.03,
    y: -8,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 10,
    },
  },
};

function BentoFeatureCard({ image, title, description, className = "" }) {
  return (
    <motion.div
      className={`bg-white dark:bg-zinc-900/50 rounded-3xl border border-gray-100 dark:border-zinc-800 overflow-hidden hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col ${className}`}
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      <div className="h-48 bg-gray-50 dark:bg-zinc-900/80 relative overflow-hidden flex items-center justify-center p-6">
        {/* <div className="absolute inset-0 bg-[url('/assets/grid.svg')] opacity-[0.05]" /> */}
        {/* Image representation */}
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          <div className="w-34 h-34 rounded-2xl bg-white dark:bg-zinc-800 shadow-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-500 p-4">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-contain"
            />
          </div>
          {/* Decorative elements */}
          <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-12 h-24 bg-indigo-50 dark:bg-indigo-500/10 rounded-l-xl" />
          <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-12 h-24 bg-indigo-50 dark:bg-indigo-500/10 rounded-r-xl" />
        </div>
      </div>
      <div className="p-8 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
          {title}
        </h3>
        <p className="text-gray-600 dark:text-zinc-400 leading-relaxed text-sm">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

function Feature() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="text-center mb-12"
    >
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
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
              >
                🔥
              </motion.div>
              <motion.span className="ml-1 text-sm md:text-lg text-gray-600 dark:text-zinc-400">
                Our Features
              </motion.span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl text-gray-900 dark:text-white mb-6">
              Everything you need to <br /> build faster and better.
            </h2>
            <p className="text-xl text-gray-500 dark:text-zinc-400 max-w-2xl mx-auto">
              Empowering you to achieve your goals with flexible, reliable, and
              stress-free development solutions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <BentoFeatureCard
                key={index}
                image={feature.image}
                title={feature.title}
                description={feature.description}
                className={index === 3 || index === 6 ? "md:col-span-1" : ""}
              />
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
}

export default Feature;