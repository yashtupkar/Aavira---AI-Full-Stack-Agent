import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Layout,
  BarChart3,
  Smartphone,
  Star,
  ShoppingCart,
  Zap,
  ArrowRight,
} from "lucide-react";

const projects = [
  {
    id: 1,
    category: "Landing page",
    title: "Modern SaaS Platform",
    description: "High-conversion landing page with 3D elements",
    icon: Layout,
    color: "from-pink-500 to-rose-500",
    preview: "/assets/website1.png",
  },
  {
    id: 2,
    category: "Dashboard",
    title: "Analytics Hub",
    description: "Real-time data visualization dashboard",
    icon: BarChart3,
    color: "from-blue-500 to-cyan-500",
    preview: "/assets/website2.png",
  },
  {
    id: 3,
    category: "Mobile App",
    title: "Fitness Tracker",
    description: "Cross-platform mobile application",
    icon: Smartphone,
    color: "from-emerald-500 to-green-500",
    preview: "/assets/loginui.png",
  },
  {
    id: 4,
    category: "Portfolio",
    title: "Creative Studio",
    description: "Interactive portfolio for digital artists",
    icon: Star,
    color: "from-violet-500 to-purple-500",
    preview: "/assets/website1.png",
  },
  {
    id: 5,
    category: "E-commerce",
    title: "Fashion Store",
    description: "Full-featured online shopping platform",
    icon: ShoppingCart,
    color: "from-orange-500 to-amber-500",
    preview: "/assets/website2.png",
  },
  {
    id: 6,
    category: "Productivity",
    title: "Task Master",
    description: "Collaborative project management tool",
    icon: Zap,
    color: "from-indigo-500 to-blue-500",
    preview: "/assets/loginui.png",
  },
];

const ProjectSlider = () => {
  const scrollContainerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScroll = scrollWidth - clientWidth;

    const progress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;
    setScrollProgress(progress);

    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < maxScroll - 10);
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener("scroll", updateScrollState);
    window.addEventListener("resize", updateScrollState);
    
    // Initial check
    updateScrollState();

    return () => {
      container.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Calculate card width + gap
    // Assuming card width is approx 300px + 24px gap on desktop
    const scrollAmount = direction === "left" ? -340 : 340;
    
    container.scrollBy({
      left: scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className="w-full bg-zinc-950 py-24 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-2 mb-4"
            >
              <div className="h-px w-8 bg-indigo-500" />
              <span className="text-indigo-400 font-medium tracking-wider text-sm uppercase">
                Showcase
              </span>
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl  text-white mb-4 leading-tight"
            >
              Built with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Devplex AI</span>
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-zinc-400 text-lg"
            >
              Explore what's possible. From simple landing pages to complex web applications.
            </motion.p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={`p-3 rounded-full border border-zinc-800 transition-all duration-300 ${
                canScrollLeft
                  ? "bg-zinc-900 text-white hover:bg-zinc-800 hover:border-zinc-700"
                  : "bg-zinc-900/50 text-zinc-600 cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={`p-3 rounded-full border border-zinc-800 transition-all duration-300 ${
                canScrollRight
                  ? "bg-zinc-900 text-white hover:bg-zinc-800 hover:border-zinc-700"
                  : "bg-zinc-900/50 text-zinc-600 cursor-not-allowed"
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slider */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto pb-12 scrollbar-hide snap-x snap-mandatory"
          style={{ scrollbarWidth: "none" }}
        >
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex-shrink-0 w-[300px] md:w-[380px] snap-center group"
            >
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/10">
                {/* Browser Header */}
                <div className="h-8 bg-zinc-900/80 border-b border-zinc-800 flex items-center px-3 gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
                </div>

                {/* Image Container */}
                <div className="relative aspect-[4/3] overflow-hidden bg-zinc-950">
                  <img
                    src={project.preview}
                    alt={project.category}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      e.target.src = "/assets/website1.png";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent opacity-60" />
                  
                  {/* Floating Icon */}
                  <div className={`absolute top-4 right-4 p-2.5 rounded-xl bg-gradient-to-br ${project.color} shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                    <project.icon className="w-5 h-5 text-white" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-semibold uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r ${project.color}`}>
                      {project.category}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-zinc-400 text-sm line-clamp-2 mb-4">
                    {project.description}
                  </p>
                  
                  <div className="flex items-center text-sm font-medium text-white group/btn cursor-pointer">
                    View Project
                    <ArrowRight className="w-4 h-4 ml-2 transform group-hover/btn:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-12 left-4 right-4 md:left-6 md:right-6">
          <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-indigo-500"
              style={{ width: `${scrollProgress}%` }}
              layoutId="scrollProgress"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectSlider;
