import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Rocket,
  Code,
  Users,
  Zap,
  Scale,
  Brain,
  Sparkles,
  Shield,
  BarChart3,
  Linkedin,
  Github,
} from "lucide-react";
import Footer from "../components/globalComponents/Footer";
import { useSelector } from "react-redux";
import Layout from "../layout/layout";
import { Helmet } from "react-helmet";
import Galaxy from "../ReactBits/GalaxyBackground";
import ColorBends from "../ReactBits/ColorBends";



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
function BentoFeatureCard({ image, title, description, className = "" }) {
  return (
    <motion.div
      className={`bg-white dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col ${className}`}
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      <div className="h-48 bg-gray-50 dark:bg-gray-800/50 relative overflow-hidden flex items-center justify-center p-6">
        <div className="absolute inset-0 bg-[url('/assets/grid.svg')] opacity-[0.05]" />
        {/* Image representation */}
        <div className="relative z-10 w-full h-full flex items-center justify-center">
            <div className="w-34 h-34 rounded-2xl bg-white dark:bg-gray-700 shadow-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-500 p-4">
                <img src={image} alt={title} className="w-full h-full object-contain" />
            </div>
            {/* Decorative elements */}
            <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-12 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-l-xl" />
            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-12 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-r-xl" />
        </div>
      </div>
      <div className="p-8 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
          {title}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

function TeamMemberCard({ name, role, image, bio, color, socialLinks }) {
  return (
    <motion.div
      className="group flex flex-col items-start"
      initial="rest"
      whileHover="hover"
      variants={cardHover}
    >
      <div className={`relative w-full aspect-[3/3] mb-6 rounded-3xl overflow-hidden ${color} transition-transform duration-300 group-hover:scale-[1.02]`}>
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover mix-blend-multiply dark:mix-blend-normal opacity-90 group-hover:opacity-100 transition-opacity"
        />
      </div>
      
      <div className="flex flex-col items-start text-left">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight mb-1">{name}</h3>
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{role}</p>
        {socialLinks?.find((l) => l.icon === "linkedin")?.url && (
          <a
            href={socialLinks.find((l) => l.icon === "linkedin")?.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 dark:hover:bg-indigo-700 transition-colors"
          >
            <Linkedin size={16} />
            Connect on LinkedIn
          </a>
        )}
      </div>
    </motion.div>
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
      image: "/assets/speedIcon.png",
      title: "90% Faster",
      description:
        "Launch your product 90% faster with AI-driven workflows.",
    },
    {
      image: "/assets/moneyIcon.png",
      title: "50% Cheaper",
      description:
        "Cut development costs by over half.",
    },
    {
      image: "/assets/clockIcon.png",
      title: "Instant Start",
      description:
        "Go from idea to build in minutes.",
    },
    {
      image: "/assets/aiIcon.png",
      title: "AI-Powered Coding",
      description:
        "Code smarter, not harder, with intelligent AI agents.",
    },
    {
      image: "/assets/enterpriseIcon.png",
      title: "Enterprise Security",
      description:
        "Built-in protection that scales with you.",
    },
    {
      image: "/assets/supportIcon.png",
      title: "Dev Support",
      description:
        "Assisted help when you need it most.",
    },
  ];

  // Team members data
  const founders = [
    {
      name: "DeepJoy Roy",
      role: "Founder & CEO",
      image: "/assets/TeamMemberProfilePic/Deepjoy@Devplex.jpg",
      color: "bg-emerald-100 dark:bg-emerald-900/30",
      bio: "Former co-founder of Opendoor. Early staff at Spotify and Clearbit.",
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
      image: "/assets/TeamMemberProfilePic/Himanshu@Devplex.jpg",
      color: "bg-orange-100 dark:bg-orange-900/30",
      bio: "Lead engineering teams at Netflix, Pitch, and Protocol Labs.",
      socialLinks: [
        { icon: "linkedin", url: "https://www.linkedin.com/in/raj04h/" },
      ],
    },
  ];

  const teamMembers = [
    {
      name: "Trushti Patel",
      role: "Data Engineer",
      image: "/assets/TeamMemberProfilePic/Trushti@Devplex.jpeg",
      color: "bg-pink-100 dark:bg-pink-900/30",
      bio: "Founding design team at Figma. Former Pleo, Stripe, and Tile.",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/trushti-patel-1502012a9/",
        },
      ],
    },

    {
      name: "Yash Tupkar",
      role: "Software Engineer",
      image: "/assets/TeamMemberProfilePic/Yash@Devplex.jpeg",
      color: "bg-yellow-100 dark:bg-yellow-900/30",
      bio: "Former frontend dev for Linear, Coinbase, and Postscript.",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/yash-tupkar-4696a5290/",
        },
      ],
    },
    {
      name: "Nilanchala Sahu",
      role: "Backend Developer",
      image: "/assets/TeamMemberProfilePic/Nilanchala@Devplex.jpeg",
      color: "bg-blue-100 dark:bg-blue-900/30",
      bio: "Lead user researcher for Notion, Contractor for Google.",
      socialLinks: [
        {
          icon: "linkedin",
          url: "https://www.linkedin.com/in/nilanchala-sahu-ab1100307/",
        },
      ],
    },
    {
      name: "Nitin Kumar Singh",
      role: "AI/ML Engineer",
      image: "/assets/TeamMemberProfilePic/Nitin@Devplex.jpg",
      color: "bg-blue-100 dark:bg-blue-900/30",
      bio: "Lead user researcher for Notion, Contractor for Google.",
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
      image: "/assets/TeamMemberProfilePic/Tirthabrata@Devplex.jpg",
      color: "bg-purple-100 dark:bg-purple-900/30",
      bio: "Backend specialist with a focus on scalable architecture.",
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
        <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300 relative">
       
          
          <div className="relative z-10">
          {/* Hero Section */}
          <section className="relative pt-32 pb-20 lg:pt-48 h-screen lg:pb-32 overflow-hidden">
            <div className="absolute inset-0 -z-10">
                <ColorBends />
                <div className="absolute inset-0 bg-black/60"></div>
            </div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                  <h1 className="text-5xl md:text-7xl text-gray-900 dark:text-white tracking-tight mb-8">
                    Building the Future of <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">Software Development</span>
                  </h1>
                  
                  <p className="max-w-2xl mx-auto text-xl text-gray-600 dark:text-gray-300 mb-12">
                    At Devplex, we combine human creativity with AI intelligence to create tools that empower developers to build faster, smarter, and better.
                  </p>
              </motion.div>

              {/* Interactive Image Grid */}
              {/* <motion.div 
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2 }}
                className="relative max-w-6xl mx-auto mt-16"
              >
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-center">
                    <motion.div whileHover={{ scale: 1.05, rotate: 0 }} className="col-span-1 md:col-span-1 pt-12 transform rotate-[-6deg] transition-all duration-500">
                        <img src="/assets/img1.jpg" alt="Office Collaboration" className="w-full h-64 object-cover rounded-2xl shadow-2xl border-4 border-white dark:border-gray-800" />
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05, rotate: 0 }} className="col-span-1 md:col-span-1 transform rotate-[3deg] transition-all duration-500">
                        <img src="/assets/img2.jpg" alt="Team Brainstorming" className="w-full h-64 object-cover rounded-2xl shadow-2xl border-4 border-white dark:border-gray-800" />
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05, rotate: 0 }} className="col-span-1 md:col-span-1 pt-8 transform rotate-[-3deg] transition-all duration-500">
                        <img src="/assets/img3.jpg" alt="Development" className="w-full h-64 object-cover rounded-2xl shadow-2xl border-4 border-white dark:border-gray-800" />
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05, rotate: 0 }} className="col-span-1 md:col-span-1 transform rotate-[6deg] transition-all duration-500">
                        <img src="/assets/img4.jpg" alt="Strategic Meeting" className="w-full h-64 object-cover rounded-2xl shadow-2xl border-4 border-white dark:border-gray-800" />
                    </motion.div>
                 </div>
              </motion.div> */}
            </div>
          </section>

          {/* About Section - Split Layout */}
          <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center">
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl shadow-indigo-500/20 border border-gray-200 dark:border-gray-800 group">
                  <div className="absolute inset-0 bg-indigo-600/10 mix-blend-overlay z-10" />
                  <img 
                    src="/assets/modern_team.png" 
                    alt="Our Team" 
                    className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-12 order-1 lg:order-2">
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <h2 className="text-4xl md:text-5xl text-gray-900 dark:text-white tracking-tight mb-8">
                    Empowering the next generation of <span className="text-indigo-600 dark:text-indigo-400">builders.</span>
                  </h2>
                  
                  <div className="space-y-8">
                    <div className="flex gap-6">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Founder's Vision</h3>
                            <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                                We empower individuals to control their software destiny with user-friendly tools. From tracking progress to personalized AI suggestions, our platform helps you manage development easily.
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex gap-6">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                            <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Our Mission</h3>
                            <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                                Our platform simplifies managing code. Building, testing, deploying, or tracking bugs is easy with our powerful tools. Join thousands who trust Devplex AI.
                            </p>
                        </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Team Section */}
          <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50/50 dark:bg-white/5 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
                <h2 className="text-4xl md:text-5xl  text-gray-900 dark:text-white max-w-xl">
                  Meet the talented team <br />
                  who make all this happen
                </h2>
                <p className="text-lg text-gray-500 dark:text-gray-400 max-w-sm text-left md:text-right">
                  Our philosophy is simple; hire great people and give them the resources and support to do their best work.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
                {founders.map((founder, index) => (
                  <TeamMemberCard
                    key={`founder-${index}`}
                    {...founder}
                  />
                ))}
                 {teamMembers.map((member, index) => (
                  <TeamMemberCard
                    key={`member-${index}`}
                    {...member}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Metrics Section
          <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="bg-white dark:bg-zinc-900 rounded-[3rem] p-8 md:p-20 shadow-2xl shadow-indigo-500/10 border border-gray-100 dark:border-gray-800 relative overflow-hidden">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8 relative z-10">
                 <div>
                   <h2 className="text-4xl  text-gray-900 dark:text-white mb-4">
                     We only deliver results.
                   </h2>
                   <p className="text-gray-500 dark:text-gray-400 text-lg">
                     We don't use excuses. We deliver performance.
                   </p>
                 </div>
                 <div className="flex gap-4">
                
                    <button className="px-6 py-3 rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
                       Get Started
                    </button>
                 </div>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-4 gap-12 relative z-10">
                {metrics.map((item, index) => (
                  <div key={index} className="flex flex-col">
                    <div className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
                      {item.value}
                    </div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      {item.label}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                      {item.description}
                    </div>
                  </div>
                ))}
               </div>
            </div>
          </section> */}

           {/* Features Section (Bento Grid) */}
           <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
             <div className="max-w-7xl mx-auto relative z-10">
               <div className="text-center mb-20">
                 <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-medium mb-6">
                    <Sparkles size={16} /> Features
                 </div>
                 <h2 className="text-4xl md:text-5xl  text-gray-900 dark:text-white mb-6">
                   Everything you need to <br /> build faster and better.
                 </h2>
                 <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
                   Empowering you to achieve your goals with flexible, reliable, and stress-free development solutions.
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

          {/* CTA */}
          <section className="py-32 px-4 sm:px-6 lg:px-8 relative">
             {/* Soft glowing background */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/20 rounded-full blur-[120px] -z-10 pointer-events-none" />
             
             <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium mb-8">
                   <Sparkles className="text-indigo-500" size={16} /> Simplify Software Development
                </div>
                
                <h2 className="text-5xl md:text-7xl  text-gray-900 dark:text-white tracking-tight mb-8">
                  Want to know more <br /> about <span className="text-indigo-600 dark:text-indigo-400">Devplex AI?</span>
                </h2>
                
                <p className="text-xl text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                  Book a free demo and learn more about Devplex, its offerings and use-cases. We would love to help you with all your queries.
                </p>
                
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <a href="/contact" className="px-8 py-4 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/25">
                    Contact Us
                  </a>
                  <a href="/signup" className="px-8 py-4 bg-white dark:bg-transparent border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-full font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                    Start for Free
                  </a>
                </div>
             </div>
          </section>

          <Footer />
          </div>
        </div>
      </Layout>
    </div>
  );
}

export default AboutUs;
