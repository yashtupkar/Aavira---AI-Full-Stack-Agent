import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket,
  Code,
  Users,
  Zap,
  Scale,
  Brain,
  ChevronDown,
  Sparkles,
  Shield,
  HeartHandshake,
  Telescope,
  Crosshair,
  BarChart3,
  Linkedin,
  Github,
  Twitter,
  Sun,
  Moon,
} from "lucide-react";
import Footer from "../components/globalComponents/Footer";
import { useSelector } from "react-redux";
import Layout from "../layout/layout";
import { Helmet } from "react-helmet";

// Animation variants
const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      staggerChildren: 0.2,
      when: "beforeChildren",
    },
  },
};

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

// Components
function FeatureCard({ icon: Icon, title, description }) {
  return (
    <motion.div
      className="bg-white dark:bg-gray-900/60 p-6 rounded-xl border border-blue-200 dark:border-blue-800/50 backdrop-blur-lg shadow-lg shadow-blue-100 dark:shadow-blue-900/20 transition-colors"
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
      </div>
      <p className="text-gray-600 dark:text-blue-200 text-sm leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

function VisionMissionCard({ title, description, icon: Icon }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      className="bg-white dark:bg-gray-900/60 p-6 rounded-xl border border-blue-200 dark:border-blue-800/50 backdrop-blur-lg cursor-pointer shadow-lg shadow-blue-100 dark:shadow-blue-900/20 transition-colors"
      initial="rest"
      whileHover="hover"
      variants={cardHover}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
            <Icon className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5 text-blue-500 dark:text-blue-400" />
        </motion.div>
      </div>
      <AnimatePresence initial={false}>
        <motion.p
          className="text-gray-600 dark:text-blue-200 text-sm overflow-hidden"
          initial={{ height: 0, opacity: 0 }}
          animate={{
            height: isExpanded ? "auto" : "72px",
            opacity: 1,
          }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {description}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}

function TeamMemberCard({ name, role, image, socialLinks }) {
  return (
    <motion.div
      className="bg-white dark:bg-gray-900/60 rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden shadow-md hover:shadow-xl shadow-blue-100 dark:shadow-blue-900/30 transition-all duration-300"
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      {/* Image Section */}
      <div className="relative h-72 w-full">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Content Section */}
      <div className="p-6 text-center flex flex-col items-center">
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {name}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{role}</p>

        {/* Social Links */}
        <div className="flex flex-wrap justify-center gap-3">
          {socialLinks.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-all"
            >
              {link.icon === "linkedin" && <Linkedin size={18} />}
              <span>Connect</span>
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function ParallaxText({ text }) {
  const [position, setPosition] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const scrollPosition = window.scrollY;
      setPosition(scrollPosition * -0.3);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="overflow-hidden whitespace-nowrap py-4" ref={containerRef}>
      <motion.div
        className="flex whitespace-nowrap text-7xl font-bold text-gray-300 dark:text-gray-600 transition-colors"
        style={{ x: position }}
      >
        <span className="mr-12">{text}</span>
        <span className="mr-12">{text}</span>
        <span className="mr-12">{text}</span>
        <span className="mr-12">{text}</span>
        <span className="mr-12">{text}</span>
      </motion.div>
    </div>
  );
}

// Main content
function AboutUs() {
  const { user, token } = useSelector((state) => state.auth);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check for dark mode preference
    if (typeof window !== "undefined") {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setDarkMode(isDark);
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const philosophySteps = [
    {
      title: "Vision",
      description:
        "To build a future where software creation is accessible, effortless, and driven by innovation, regardless of technical expertise. We envision a world where the gap between idea and implementation disappears, enabling creativity to flourish without technical barriers.",
      icon: Telescope,
      color: "bg-blue-100 text-blue-600",
      image: "/assets/vision.png",
    },
    {
      title: "Mission",
      description:
        "To simplify software development through intelligent automation, enabling creators to focus on their vision while we handle the heavy lifting. We're committed to democratizing technology creation through intuitive, AI-powered tools that adapt to each user's unique needs and workflow.",
      icon: Crosshair,
      color: "bg-blue-100 text-blue-600",
      image: "/assets/mission.png",
    },
  ];

  const metrics = [
    {
      icon: Rocket,
      value: "10x",
      label: "Faster Deployment",
      description: "Compared to traditional development methods",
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
      label: "Daily Active Teams",
      description: "Across 42 countries worldwide",
    },
    {
      icon: BarChart3,
      value: "87%",
      label: "Cost Reduction",
      description: "Average savings on development budgets",
    },
  ];

  const features = [
    {
      icon: Zap,
      title: "Lightning Speed",
      description:
        "Launch products within hours through our AI-accelerated platform with optimized workflows and real-time development.",
    },
    {
      icon: Scale,
      title: "Infinite Scalability",
      description:
        "Seamlessly grow from MVP to enterprise solutions with infrastructure that automatically adapts to your needs.",
    },
    {
      icon: Brain,
      title: "Adaptive Intelligence",
      description:
        "Continuous AI optimization for performance, security, and feature enhancement based on usage patterns.",
    },
    {
      icon: Users,
      title: "Universal Accessibility",
      description:
        "Platform designed for both technical experts and complete beginners, with intuitive interfaces for all skill levels.",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description:
        "Bank-grade protection with automated vulnerability scanning and real-time threat mitigation.",
    },
    {
      icon: Sparkles,
      title: "Continuous Innovation",
      description:
        "Weekly feature updates and improvements based on community feedback and emerging technologies.",
    },
  ];

  // Team members data
  const founders = [
    {
      name: "DeepJoy Roy",
      role: "Founder",
      image: "/assets/Deepjoy_pf.jpg",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/deepjoy-roy-ab81041bb",
        },
      ],
    },
    {
      name: "Himanshu Raj",
      role: "Co-Founder",
      image: "/assets/Himanshu_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/raj04h/" },
      ],
    },
  ];

  const teamMembers = [
    {
      name: "Divya Agarwal",
      role: "Data Engineer",
      image: "/assets/Divya_pf.jpg",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/divyaagarwal9082/",
        },
      ],
    },

    {
      name: "Yash Tupkar",
      role: "Software Engineer (Full Stack)",
      image: "/assets/yash_pf.jpg",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/yash-tupkar-4696a5290/",
        },
      ],
    },
    {
      name: "Nitin Kumar Singh",
      role: "AI/ML Engineer",
      image: "/assets/Nitin_pf.jpg",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/nitin-kumar-sing/",
        },
      ],
    },
    {
      name: "Tirthabrata Sahu",
      role: "Backend Developer",
      image: "/assets/Tirthabrata.jpg",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/tirtha-brata-sahu-647018297/",
        },
      ],
    },
  ];

  return (
    <div className={darkMode ? "dark" : ""}>
      <Layout>
        <Helmet>
          <title>About - Devplex</title>
        </Helmet>
        <div className="min-h-screen bg-gradient-to-b from-gray-50 via-gray-100 to-gray-200 dark:from-black dark:via-gray-900 dark:to-black transition-colors duration-300">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="fixed z-50 bottom-6 right-6 p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all"
            aria-label="Toggle dark mode"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-gray-700" />
            )}
          </button>

          {/* Background effects */}
          <div className="fixed inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-tr from-white via-transparent to-blue-100/30 dark:from-black dark:via-transparent dark:to-blue-950/30 opacity-80 transition-colors duration-300" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent dark:via-blue-500 transition-colors duration-300" />
          </div>

          {/* Hero Section */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="pt-32 pb-16 relative overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <motion.div
                className="relative inline-block"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                <motion.h1
                  className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-8 leading-tight"
                  variants={{
                    visible: {
                      transition: {
                        staggerChildren: 0.05,
                        delayChildren: 0.2,
                      },
                    },
                  }}
                >
                  <motion.span
                    className="inline-block bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 bg-clip-text text-transparent"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {" Revolutionizing ".split("").map((letter, i) => (
                      <motion.span
                        key={i}
                        className="inline-block text-base sm:text-xl md:text-3xl hover:-translate-y-1 transition-transform"
                        whileHover={{ scale: 1.1 }}
                      >
                        {letter}
                      </motion.span>
                    ))}
                    <span className="ml-1 md:ml-4 inline-block w-2 h-2 md:w-3 md:h-3 bg-blue-500 rounded-full animate-pulse" />
                  </motion.span>

                  <motion.div
                    className="mt-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <span className="text-2xl sm:text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-blue-200 bg-clip-text text-transparent relative">
                      Software Development
                    </span>
                  </motion.div>
                </motion.h1>
              </motion.div>

              <motion.div
                className="relative inline-block max-w-2xl mx-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <p className="text-lg sm:text-xl text-blue-600 dark:text-blue-200 mb-12 font-mono relative max-w-prose mx-auto transition-colors">
                  Empowering the future with AI-driven automation
                  <span className="text-blue-700 dark:text-blue-400 ml-2 border-b-2 border-blue-500/30 dark:border-blue-400/30 animate-typewriter transition-colors">
                    transforming the way software is built, faster and smarter
                    than ever.
                  </span>
                </p>
              </motion.div>

              {/* Mission Statement Card */}
              <motion.div
                className="relative z-10 w-full"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="inline-block p-1 rounded-2xl bg-gradient-to-r from-blue-400/30 via-blue-500/30 to-blue-600/30 dark:from-blue-500/30 dark:via-blue-600/30 dark:to-blue-700/30 backdrop-blur-lg shadow-lg shadow-blue-400/20 dark:shadow-blue-900/20 transition-colors">
                  <div className="bg-white/80 dark:bg-gray-900/80 rounded-xl p-4 sm:p-6 lg:p-8 text-left transition-colors">
                    <p className="text-gray-800 dark:text-white text-base sm:text-lg lg:text-xl transition-colors">
                      At Devplex AI, we are redefining how software is built,
                      deployed, and scaled. Founded by a team of ambitious
                      university graduates with a bold vision, we're on a
                      mission to empower creators, developers, and innovators
                      worldwide with cutting-edge AI-powered tools.
                    </p>
                    <p className="text-gray-800 dark:text-white text-base sm:text-lg lg:text-xl mt-4 transition-colors">
                      Our platform leverages advanced AI agents to automate
                      coding, UI design, DevOps, testing, security, and
                      optimization—allowing individuals and businesses to turn
                      ideas into fully functional products at lightning speed.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Hero CTA */}
              <motion.div
                className="mt-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <a
                  href="#philosophy"
                  className="inline-flex items-center gap-2 text-white bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-3 rounded-full font-medium hover:shadow-lg hover:shadow-blue-500/30 dark:hover:shadow-blue-600/20 transition-all"
                >
                  Discover Our Story
                  <motion.span
                    animate={{ y: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    ↓
                  </motion.span>
                </a>
              </motion.div>
            </div>
          </motion.section>

          {/* Parallax Text - Fixed version */}
          <div className="py-8 text-gray-400 dark:text-gray-600 overflow-hidden transition-colors">
            <ParallaxText text="INNOVATION · EXCELLENCE · ACCESSIBILITY · INTELLIGENCE · " />
          </div>

          {/* Philosophy Section */}
          <motion.section
            id="philosophy"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
          >
            <div className="max-w-6xl mx-auto">
              <motion.h2
                className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white text-center mb-12 transition-colors"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <span className="bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent transition-colors">
                  Our Philosophy
                </span>
              </motion.h2>

              <div className="space-y-24">
                {philosophySteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.2 }}
                    className="relative"
                  >
                    {/* Connecting line */}
                    {index < philosophySteps.length - 1 && (
                      <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 w-px h-20 bg-gradient-to-b from-blue-400/50 to-transparent dark:from-blue-500/50 transition-colors" />
                    )}

                    <div
                      className={`flex flex-col md:flex-row items-center gap-8 md:gap-12 ${
                        index % 2 !== 0 ? "md:flex-row-reverse" : ""
                      }`}
                    >
                      {/* Text */}
                      <div className="md:w-1/2">
                        <div className="flex items-center mb-4">
                          <div
                            className={`w-12 h-12 rounded-full ${step.color} flex items-center justify-center shadow-lg`}
                          >
                            <step.icon className="w-6 h-6" />
                          </div>
                          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white ml-4 transition-colors">
                            {step.title}
                          </h3>
                        </div>
                        <p className="text-gray-600 dark:text-blue-200 text-base sm:text-lg leading-relaxed transition-colors">
                          {step.description}
                        </p>
                      </div>

                      {/* Image */}
                      <motion.div
                        className="md:w-1/2 bg-white rounded-2xl"
                        initial={{ opacity: 0, x: index % 2 === 0 ? 40 : -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                      >
                        <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-blue-400/20 dark:shadow-blue-900/20 border border-blue-300/50 dark:border-blue-800/30 transition-colors">
                          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-blue-500/10 dark:from-blue-600/10 dark:to-blue-800/10 mix-blend-overlay transition-colors" />
                          <img
                            src={step.image}
                            alt={step.title}
                            className="w-full h-64 sm:h-72 md:h-80 object-contain"
                          />
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Team & Founders Section */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            variants={sectionVariants}
            viewport={{ once: true }}
            className="py-20 px-4"
            id="team"
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-6 transition-colors">
                <span className="bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent transition-colors">
                  Our Founders
                </span>
              </h2>

              <p className="text-gray-600 dark:text-blue-200 text-center max-w-3xl mx-auto mb-16 transition-colors">
                Meet the visionaries behind Devplex AI who combined their
                expertise in AI research, engineering, and product design to
                revolutionize software development.
              </p>
              <div className="w-full flex justify-center px-4 sm:px-6 lg:px-8">
                <div className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-y-12 gap-x-8 mb-24">
                  {founders.map((founder, index) => (
                    <TeamMemberCard
                      key={index}
                      name={founder.name}
                      role={founder.role}
                      bio={founder.bio}
                      image={founder.image}
                      socialLinks={founder.socialLinks}
                    />
                  ))}
                </div>
              </div>

              <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-6 transition-colors">
                <span className="bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent transition-colors">
                  Founding Team
                </span>
              </h2>

              <p className="text-gray-600 dark:text-blue-200 text-center max-w-3xl mx-auto mb-16 transition-colors">
                Our exceptional team brings diverse expertise from top tech
                companies and research institutions, united by a passion for
                democratizing software development.
              </p>

              <div className="w-full flex justify-center">
                <div className="w-full max-w-7xl px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
                  {teamMembers.map((member, index) => (
                    <TeamMemberCard
                      key={index}
                      name={member.name}
                      role={member.role}
                      bio={member.bio}
                      image={member.image}
                      socialLinks={member.socialLinks}
                    />
                  ))}
                </div>
              </div>

              <div className=" text-center">
                <a
                  href="/careers"
                  className="inline-flex items-center px-6 py-3 border border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                >
                  Join Our Team
                  <svg
                    className="ml-2 w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    ></path>
                  </svg>
                </a>
              </div>
            </div>
          </motion.section>

          {/* Metrics */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            variants={sectionVariants}
            viewport={{ once: true }}
            className="py-10 px-4 relative overflow-hidden"
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-16 transition-colors">
                <span className="bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent transition-colors">
                  Industry Leadership
                </span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
                {metrics.map((item, index) => (
                  <motion.div
                    key={index}
                    className="p-6 bg-white/80 dark:bg-gray-900/60 rounded-xl border border-gray-200 dark:border-white/20 backdrop-blur-lg shadow-lg shadow-gray-200/20 dark:shadow-gray-800/20 transition-colors"
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <item.icon className="w-10 h-10 text-blue-500 dark:text-blue-400 mx-auto mb-4 transition-colors" />
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2 bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text transition-colors">
                      {item.value}
                    </div>
                    <div className="text-gray-800 dark:text-white text-sm font-medium mb-2 transition-colors">
                      {item.label}
                    </div>
                    <div className="text-gray-600 dark:text-blue-200 text-xs transition-colors">
                      {item.description}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Why Choose Us */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            variants={sectionVariants}
            viewport={{ once: true }}
            className="py-20 px-4"
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-16 transition-colors">
                <span className="bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent transition-colors">
                  Why Choose Devplex AI?
                </span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {features.map((feature, index) => (
                  <FeatureCard
                    key={index}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                  />
                ))}
              </div>
            </div>
          </motion.section>

          {/* CTA Section */}
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="py-20 px-4"
          >
            <div className="max-w-3xl mx-auto text-center">
              <div className="bg-gradient-to-br from-blue-400 via-white to-gray-200 dark:from-blue-600 dark:via-gray-800 dark:to-black p-1 rounded-xl backdrop-blur-lg shadow-lg transition-colors">
                <div className="bg-white dark:bg-black rounded-xl p-8 transition-colors">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 transition-colors">
                    Start Your AI-Powered Journey
                  </h3>
                  <div className="flex flex-col sm:flex-row justify-center items-stretch gap-4">
                    <motion.a
                      href={user ? "/" : "/signup"}
                      whileHover={{ scale: 1.03 }}
                      className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium w-full sm:w-auto text-center shadow-lg shadow-blue-400/30 dark:shadow-fuchsia-900/20 transition-colors"
                    >
                      Start Free Trial
                    </motion.a>

                    {!user && (
                      <div className="flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-200 transition-colors">
                        <span className="hidden sm:inline">or</span>
                        <motion.a
                          href="/login"
                          whileHover={{ scale: 1.03 }}
                          className="border border-blue-300 hover:border-blue-400 dark:border-indigo-700 dark:hover:border-fuchsia-400/50 px-6 py-3 rounded-lg font-medium transition-colors w-full sm:w-auto text-center"
                        >
                          Existing Account? Sign In
                        </motion.a>
                      </div>
                    )}
                  </div>

                  <p className="text-blue-600 dark:text-indigo-200 mt-6 text-sm transition-colors">
                    Join over 100 teams already transforming their development
                    workflow
                  </p>
                </div>
              </div>
            </div>
          </motion.section>

          <Footer />
        </div>
      </Layout>
    </div>
  );
}

export default AboutUs;
