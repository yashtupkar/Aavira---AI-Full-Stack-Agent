
import React from "react";
import { motion } from "framer-motion";
import {
  Zap,
  DollarSign,
  Clock,
  Lightbulb,
  Shield,
  HeadsetIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function Feature() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-white dark:bg-black px-4 py-12 md:py-20 text-gray-900 dark:text-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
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
            >
              🔥
            </motion.div>
            <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
              Our Features
            </motion.span>
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
            Supercharge Your Workflow
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-lg max-w-3xl mx-auto mb-6">
            Devplex AI helps you design, develop, and deploy web apps at
            lightning speed using powerful AI-driven tools and automation.
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-lg max-w-3xl mx-auto mb-12">
            Reduce time-to-market by 90% with our expert workflows, smart
            templates, and 24/7 AI co-pilot built for modern developers and
            teams.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[
              {
                image: "/assets/speedIcon.png",
                title: "90% Faster",
                subtitle:
                  "Launch your product 90% faster with AI-driven workflows.",
                bgColor: "bg-indigo-100 dark:bg-indigo-900/40",
              },
              {
                image: "/assets/moneyIcon.png",
                title: "50% Cheaper",
                subtitle: "Cut development costs by over half.",
                bgColor: "bg-green-100 dark:bg-green-900/40",
              },
              {
                image: "/assets/clockIcon.png",
                title: "Instant Start",
                subtitle: "Go from idea to build in minutes.",
                bgColor: "bg-yellow-100 dark:bg-yellow-900/40",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-gradient-to-br from-white/50 dark:from-purple-500/30 to-white/80 dark:to-gray-900/60 backdrop-blur-md border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col items-center p-6 shadow-lg"
              >
                <img src={feature.image} alt="" className="h-26 md:h-30" />
                <div className="flex flex-col items-center">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.subtitle}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                image: "/assets/aiIcon.png",
                title: "AI-Powered Coding",
                subtitle:
                  "Code smarter, not harder, with intelligent AI agents.",
              },
              {
                image: "/assets/enterpriseIcon.png",
                title: "Enterprise Security",
                subtitle: " Built-in protection that scales with you.",
              },
              {
                image: "/assets/supportIcon.png",
                title: "Dev Support",
                subtitle: "assisted help when you need it most.",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col items-center p-6 shadow-lg hover:shadow-xl transition-shadow"
              >
                <img src={feature.image} alt="" className=" h-26 md:h-30" />

                <div className="flex flex-col items-center">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.subtitle}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            {/* <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href="#"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Start Now
            </motion.a> */}
            {/* <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                navigate("/pricing");
              }}
              className="bg-white/10 dark:bg-white/10 hover:bg-white/20 dark:hover:bg-white/20 text-gray-900 dark:text-white px-8 py-3 rounded-lg font-medium transition-colors border border-gray-300 dark:border-white/20"
            >
              Upgrade
            </motion.button> */}
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-500 dark:text-gray-500 mt-8"
          >
            Free forever for solo devs • No credit card needed • Built to scale
            with you
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

export default Feature;