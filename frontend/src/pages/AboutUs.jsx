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
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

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
      className="bg-gray-900/60 p-6 rounded-xl border border-blue-800/50 backdrop-blur-lg shadow-lg shadow-blue-900/20"
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      <p className="text-blue-200 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}

function VisionMissionCard({ title, description, icon: Icon }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      className="bg-gray-900/60 p-6 rounded-xl border border-blue-800/50 backdrop-blur-lg cursor-pointer shadow-lg shadow-blue-900/20"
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
          <h2 className="text-xl font-bold text-white">{title}</h2>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5 text-blue-400" />
        </motion.div>
      </div>
      <AnimatePresence initial={false}>
        <motion.p
          className="text-blue-200 text-sm overflow-hidden"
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

// Team Member Card Component
function TeamMemberCard({ name, role, bio, image, socialLinks }) {
  const [showBio, setShowBio] = useState(false);

  return (
    <motion.div
      className="bg-gray-900/60 rounded-xl border max-w-92 min-w-72 border-blue-800/50 overflow-hidden shadow-lg shadow-blue-900/20"
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      <div className="relative">
        <img
          src={image}
          alt={name}
          className="w-full h-64 object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-white">{name}</h3>
        <p className="text-blue-400 text-sm mb-3">{role}</p>

        <div className="flex space-x-3 mb-4">
          {socialLinks.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-blue-500 transition-colors"
            >
              {link.icon === "linkedin" && <Linkedin className="w-5 h-5" />}
              {link.icon === "github" && <Github className="w-5 h-5" />}
              {link.icon === "twitter" && <Twitter className="w-5 h-5" />}
            </a>
          ))}
        </div>

        <div>
          <button
            className="text-sm text-blue-300 hover:text-blue-500"
            onClick={() => setShowBio(!showBio)}
          >
            {showBio ? "Show less" : "Read bio"}
          </button>

          <AnimatePresence>
            {showBio && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <p className="text-blue-200 text-sm mt-2 leading-relaxed">
                  {bio}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// Fixed ParallaxText component that doesn't use useTransform with useState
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
        className="flex whitespace-nowrap text-7xl font-bold text-white"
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
      // bio: "Alex is a former AI researcher at MIT with a passion for making complex technology accessible. After completing her PhD in Computer Science, she led several successful AI startups before founding Devplex AI to democratize software development.",
      image: "/assets/Deepjoy_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/deepjoy-roy-ab81041bb" }
        // { icon: "twitter", url: "https://twitter.com" },
      ],
    },
    {
      name: "Himanshu Raj",
      role: "Co-Founder",
      // bio: "With over 15 years of experience building scalable systems at tech giants like Google and Amazon, Marcus brings deep technical expertise to Devplex AI. He holds patents in distributed systems and has been recognized as a thought leader in AI-powered development.",
      image: "/assets/Himanshu_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/raj04h/"}
        // { icon: "github", url: "https://github.com" },
      ],
    },

  ];

  const teamMembers = [
    {
      name: "Divya Agarwal",
      role: "Data Engineer",
      // bio: "David specializes in machine learning systems that understand code context and developer intent. His research on neural code synthesis has been published in top AI conferences and implemented into Devplex's core technology.",
      image: "/assets/Divya_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/divyaagarwal9082/"}
        // { icon: "github", url: "https://github.com" },
      ],
    },
    {
      name: "Shreya Yadav",
      role: "Frontend Developer",
      // bio: "Emma brings her expertise in cognitive psychology and interface design to ensure Devplex AI's powerful capabilities are accessible through intuitive interfaces. She previously led UX transformations at Fortune 500 companies.",
      image: "/assets/shreya_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/shreya-yadav-256a94200/" }
        // { icon: "twitter", url: "https://twitter.com" },
      ],
    },
    {
      name: "Yash Tupkar",
      role: "Software Engineer",
      // bio: "James oversees Devplex AI's infrastructure and ensures seamless scaling for enterprise clients. His background in cloud architecture and DevOps automation helps Devplex maintain 99.99% uptime while rapidly iterating on new features.",
      image: "/assets/yash_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/yash-tupkar-4696a5290/" }
        // { icon: "github", url: "https://github.com" },
      ],
    },
    {
      name: "Nitin Kumar Singh",
      role: "AI/ML Engineer",
      // bio: "Aisha leverages her background in data science and digital marketing to drive Devplex AI's global expansion. She's passionate about helping developers and businesses discover how AI can transform their workflow and capabilities.",
      image: "/assets/Nitin_pf.jpg",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/nitin-kumar-sing/" }
        // { icon: "twitter", url: "https://twitter.com" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-tr from-black via-transparent to-blue-950/30 opacity-80" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        {/* Animated stars/particles */}
        {[...Array(25)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              scale: Math.random() * 0.5 + 0.5,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.1, 0.6, 0.1],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 2 + Math.random() * 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 2,
            }}
          />
        ))}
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
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-tight"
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
                className="inline-block bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent"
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
                <span className="ml-1 md:ml-4 inline-block w-2 h-2 md:w-3 md:h-3 bg-blue-400 rounded-full animate-pulse" />
              </motion.span>

              <motion.div
                className="mt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <span className="text-2xl sm:text-4xl md:text-6xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent relative">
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
            <p className="text-lg sm:text-xl text-blue-200 mb-12 font-mono relative max-w-prose mx-auto">
              Empowering the future with AI-driven automation
              <span className="text-blue-400 ml-2 border-b-2 border-blue-400/30 animate-typewriter">
                transforming the way software is built, faster and smarter than
                ever.
              </span>
            </p>
          </motion.div>

          {/* Mission Statement Card */}
          <motion.div
            className="relative z-10 w-full"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="inline-block p-1 rounded-2xl bg-gradient-to-r from-blue-500/30 via-blue-600/30 to-blue-700/30 backdrop-blur-lg shadow-lg shadow-blue-900/20">
              <div className="bg-gray-900/80 rounded-xl p-4 sm:p-6 lg:p-8 text-left">
                <p className="text-white text-base sm:text-lg lg:text-xl">
                  At Devplex AI, we are redefining how software is built,
                  deployed, and scaled. Founded by a team of ambitious
                  university graduates with a bold vision, we're on a mission to
                  empower creators, developers, and innovators worldwide with
                  cutting-edge AI-powered tools.
                </p>
                <p className="text-white text-base sm:text-lg lg:text-xl mt-4">
                  Our platform leverages advanced AI agents to automate coding,
                  UI design, DevOps, testing, security, and
                  optimization—allowing individuals and businesses to turn ideas
                  into fully functional products at lightning speed.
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
              className="inline-flex items-center gap-2 text-white bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-3 rounded-full font-medium hover:shadow-lg hover:shadow-blue-600/20 transition-all"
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
      <div className="py-8 text-white overflow-hidden">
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
            className="text-3xl md:text-5xl font-bold text-white text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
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
                  <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 w-px h-20 bg-gradient-to-b from-blue-500/50 to-transparent" />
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
                      <h3 className="text-2xl font-semibold text-white ml-4">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-blue-200 text-base sm:text-lg leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Image */}
                  <motion.div
                    className="md:w-1/2 bg-gray-800"
                    initial={{ opacity: 0, x: index % 2 === 0 ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  >
                    <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-blue-900/20 border border-blue-800/30">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-blue-800/10 mix-blend-overlay" />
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

      {/* Metrics */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        viewport={{ once: true }}
        className="py-20 bg-gray-900/30 px-4 relative overflow-hidden"
      >
        {/* Background element */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-blue-600/30 to-transparent" />
            <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-blue-800/30 to-transparent" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-16">
            <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Industry Leadership
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {metrics.map((item, index) => (
              <motion.div
                key={index}
                className="p-6 bg-gray-900/60 rounded-xl border border-blue-800/50 backdrop-blur-lg shadow-lg shadow-blue-900/20"
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <item.icon className="w-10 h-10 text-blue-400 mx-auto mb-4" />
                <div className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-blue-500 bg-clip-text text-transparent">
                  {item.value}
                </div>
                <div className="text-white text-sm font-medium mb-2">
                  {item.label}
                </div>
                <div className="text-blue-200 text-xs">{item.description}</div>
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
          <h2 className="text-3xl font-bold text-white text-center mb-6">
            <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Our Founders
            </span>
          </h2>

          <p className="text-blue-200 text-center max-w-3xl mx-auto mb-16">
            Meet the visionaries behind Devplex AI who combined their expertise
            in AI research, engineering, and product design to revolutionize
            software development.
          </p>

          <div className="flex justify-center gap-8 mb-24">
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

          <h2 className="text-3xl font-bold text-white text-center mb-6">
            <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Leadership Team
            </span>
          </h2>

          <p className="text-blue-200 text-center max-w-3xl mx-auto mb-16">
            Our exceptional team brings diverse expertise from top tech
            companies and research institutions, united by a passion for
            democratizing software development.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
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

          <div className="mt-16 text-center">
            <a
              href="/careers"
              className="inline-flex items-center px-6 py-3 border border-blue-500 text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"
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

      {/* Why Choose Us */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        variants={sectionVariants}
        viewport={{ once: true }}
        className="py-20 px-4"
      >
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-16">
            <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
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
          <div className="bg-gradient-to-br from-fuchsia-600/20 via-purple-600/20 to-indigo-600/20 p-1 rounded-xl backdrop-blur-lg shadow-lg shadow-fuchsia-900/20">
            <div className="bg-indigo-950/80 rounded-xl p-8">
              <h3 className="text-2xl font-bold text-white mb-6">
                Start Your AI-Powered Journey
              </h3>
              <div className="flex flex-col sm:flex-row justify-center items-stretch gap-4">
                <motion.a
                  href="/signup"
                  whileHover={{ scale: 1.03 }}
                  className="bg-gradient-to-br from-fuchsia-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium w-full sm:w-auto text-center shadow-lg shadow-fuchsia-900/20"
                >
                  Start Free Trial
                </motion.a>
                <div className="flex items-center justify-center gap-2 text-indigo-200">
                  <span className="hidden sm:inline">or</span>
                  <motion.a
                    href="/login"
                    whileHover={{ scale: 1.03 }}
                    className="border border-indigo-700 hover:border-fuchsia-400/50 px-6 py-3 rounded-lg font-medium transition-colors w-full sm:w-auto text-center"
                  >
                    Existing Account? Sign In
                  </motion.a>
                </div>
              </div>

              <p className="text-indigo-200 mt-6 text-sm">
                Join over 1,000 teams already transforming their development
                workflow
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}

export default AboutUs;
