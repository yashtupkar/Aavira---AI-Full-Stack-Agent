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
} from "lucide-react";

const projects = [
  {
    id: 1,
    category: "Landing page",
    icon: Layout,
    iconBg: "bg-pink-500",
    cardBg: "bg-pink-400/30",
    borderColor: "border-pink-400/10",
    preview: "/assets/website1.png",
  },
  {
    id: 2,
    category: "Dashboard",
    icon: BarChart3,
    iconBg: "bg-blue-500",
    cardBg: "bg-blue-400/30",
    borderColor: "border-blue-400/10",
    preview: "/assets/website2.png",
  },
  {
    id: 3,
    category: "Mobile",
    icon: Smartphone,
    iconBg: "bg-zinc-500",
    cardBg: "bg-zinc-400/30",
    borderColor: "border-zinc-400/10",
    preview: "/assets/loginui.png",
  },
  {
    id: 4,
    category: "Portfolio",
    icon: Star,
    iconBg: "bg-cyan-400",
    cardBg: "bg-cyan-400/30",
    borderColor: "border-cyan-400/10",
    preview: "/assets/website1.png",
  },
  {
    id: 5,
    category: "E-commerce",
    icon: ShoppingCart,
    iconBg: "bg-purple-500",
    cardBg: "bg-purple-400/30",
    borderColor: "border-purple-400/10",
    preview: "/assets/website2.png",
  },
  {
    id: 6,
    category: "Productivity",
    icon: Zap,
    iconBg: "bg-orange-500",
    cardBg: "bg-orange-400/30",
    borderColor: "border-orange-400/10",
    preview: "/assets/loginui.png",
  },
];

const ProjectSlider = () => {
  const scrollContainerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const updateScrollProgress = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScroll = scrollWidth - clientWidth;

    // Calculate progress, handling edge cases
    let progress = 0;
    if (maxScroll > 0) {
      progress = Math.min(Math.max((scrollLeft / maxScroll) * 100, 0), 100);
    }

    setScrollProgress(progress);

    // Update arrow visibility
    setShowLeftArrow(scrollLeft > 10);
    setShowRightArrow(scrollLeft < maxScroll - 10);
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Initial update after a short delay to ensure DOM is ready
    const initTimer = setTimeout(() => {
      updateScrollProgress();
    }, 100);

    // Add scroll event listener
    container.addEventListener("scroll", updateScrollProgress, {
      passive: true,
    });

    // Handle resize to recalculate on window size changes
    const handleResize = () => {
      setTimeout(updateScrollProgress, 100);
    };
    window.addEventListener("resize", handleResize);

    // Update when images load (they might change container dimensions)
    const images = container.querySelectorAll("img");
    const imageLoadPromises = Array.from(images).map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    });

    Promise.all(imageLoadPromises).then(() => {
      setTimeout(updateScrollProgress, 50);
    });

    return () => {
      clearTimeout(initTimer);
      container.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 400;
      const newScrollLeft =
        container.scrollLeft +
        (direction === "left" ? -scrollAmount : scrollAmount);
      container.scrollTo({ left: newScrollLeft, behavior: "smooth" });

      // Update progress during and after scroll
      const updateInterval = setInterval(() => {
        updateScrollProgress();
      }, 50);

      setTimeout(() => {
        clearInterval(updateInterval);
        updateScrollProgress();
      }, 500);
    }
  };

  return (
    <div className="w-full bg-black py-8 md:py-12 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Title */}
        <motion.h2
          className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-6 md:mb-8 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          You can build literally anything
        </motion.h2>

        {/* Slider Container */}
        <div className="relative group">
          {/* Left Arrow */}
          {showLeftArrow && (
            <motion.button
              onClick={() => scroll("left")}
              className="absolute left-1 top-1/2 -translate-y-1/2 z-10 bg-zinc-900/90 hover:bg-zinc-800 backdrop-blur-sm rounded-full p-1.5 shadow-lg border border-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              aria-label="Scroll left"
              initial={{ opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronLeft className="w-4 h-4 text-zinc-300" />
            </motion.button>
          )}

          {/* Scrollable Container */}
          <div
            ref={scrollContainerRef}
            onScroll={updateScrollProgress}
            className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {projects.map((project) => {
              const IconComponent = project.icon;
              return (
                <motion.div
                  key={project.id}
                  className="flex-shrink-0 w-[260px] md:w-[300px] lg:w-[300px] cursor-pointer group/card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ opacity: 0.8 }}
                >
                  <div
                    className={`${project.cardBg} rounded-lg overflow-hidden border ${project.borderColor} hover:border-opacity-40 transition-all duration-300 hover:shadow-lg hover:shadow-zinc-900/30`}
                  >
                    {/* Card Header */}
                    <div className="p-2.5 flex flex-col items-start h-[260px] gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`${project.iconBg} w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm`}
                        >
                          <IconComponent className="w-4 h-4 text-white" />
                        </div>
                        <h3 className="text-white font-semibold text-sm md:text-base">
                          {project.category}
                        </h3>
                      </div>

                      {/* Preview Image */}
                      <img
                        src={project.preview}
                        alt={project.category}
                        className="w-full h-full rounded-xl object-cover"
                        onError={(e) => {
                          e.target.src = "/assets/website1.png";
                        }}
                      />
                      {/* Gradient fade on right edge */}
                      <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-black/60 to-transparent pointer-events-none" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right Arrow */}
          {showRightArrow && (
            <motion.button
              onClick={() => scroll("right")}
              className="absolute right-1 top-1/2 -translate-y-1/2 z-10 bg-zinc-900/90 hover:bg-zinc-800 backdrop-blur-sm rounded-full p-1.5 shadow-lg border border-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              aria-label="Scroll right"
              initial={{ opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronRight className="w-4 h-4 text-zinc-300" />
            </motion.button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-5 flex items-center gap-2.5 max-w-xl mx-auto">
          <ChevronLeft className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
          <div className="flex-1 h-0.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
            <div
              className="h-full bg-zinc-500 rounded-full transition-all duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
        </div>

        {/* CTA Button */}
        <motion.div
          className="flex justify-center mt-5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <motion.button
            className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs md:text-sm rounded-lg transition-colors duration-300 border border-zinc-800 hover:border-zinc-700"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            See all community projects
          </motion.button>
        </motion.div>
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default ProjectSlider;
