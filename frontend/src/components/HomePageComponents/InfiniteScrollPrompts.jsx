import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const InfiniteScrollPrompts = ({ prompts, onClick }) => {
  const scrollerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate the prompts to create seamless loop
  const duplicatedPrompts = [...prompts, ...prompts];

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || isPaused) return;

    let animationFrameId;
    let position = 0;

    const animate = () => {
      position -= 0.5; // Adjust speed here

      // Reset position when scrolled halfway
      if (Math.abs(position) >= scroller.scrollWidth / 2) {
        position = 0;
      }

      scroller.style.transform = `translateX(${position}px)`;
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPaused]);

  return (
    <div className="relative w-full overflow-hidden rounded-full py-4">
      {/* Gradient overlays for better UX */}
      {/* <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white dark:from-zinc-900 z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white dark:from-zinc-900 z-10" /> */}

      <motion.div
        ref={scrollerRef}
        className="flex gap-3 w-max"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {duplicatedPrompts.map((promptProps, index) => (
          <PromptExample
            key={`${promptProps.text}-${index}`}
            {...promptProps}
            delay={0} // Remove individual delays for smooth animation
          />
        ))}
      </motion.div>
    </div>
  );
};

// Your original PromptExample component (with small responsive improvements)
const PromptExample = ({
  icon: Icon,
  colors,
  hoverGradient,
  text,
  prompt,
  onClick,
  delay,
}) => (
  <motion.div
    initial={{ scale: 0.9, opacity: 0, y: 20 }}
    whileInView={{ scale: 1, opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    onClick={() => onClick(prompt)}
    className="group relative w-fit p-2 md:py-2 md:px-4 rounded-lg md:rounded-2xl bg-gradient-to-br from-white/10 to-white/5 dark:from-zinc-900/50 dark:to-zinc-800/30 backdrop-blur-sm border border-gray-200/50 dark:border-zinc-700/50 flex items-center gap-2 md:gap-3 text-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer flex-shrink-0"
    style={{ minWidth: "fit-content" }}
  >
    <div
      className={`absolute inset-0 bg-gradient-to-r ${hoverGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
    />
    <div className={`relative z-10 ${colors}`}>
      <Icon size={16} />
    </div>
    <p className="relative z-10 text-xs md:text-sm truncate max-w-[120px] md:max-w-[180px] lg:max-w-[200px] text-gray-700 dark:text-gray-300">
      {text}
    </p>
  </motion.div>
);

export default InfiniteScrollPrompts;