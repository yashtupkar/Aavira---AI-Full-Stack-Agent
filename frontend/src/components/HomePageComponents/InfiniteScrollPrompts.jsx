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
    <div className="relative w-full overflow-hidden py-2">
      {/* Smooth Edge Fades */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-r from-black to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-l from-black to-transparent z-10" />

      <div
        ref={scrollerRef}
        className="flex gap-2.5 w-max"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {duplicatedPrompts.map((promptProps, index) => (
          <PromptExample
            key={`${promptProps.text}-${index}`}
            {...promptProps}
          />
        ))}
      </div>
    </div>
  );
};

const PromptExample = ({
  icon: Icon,
  colors,
  hoverGradient,
  text,
  prompt,
  onClick,
}) => (
  <button
    type="button"
    onClick={() => onClick(prompt)}
    className="group relative w-fit px-3.5 py-2 rounded-full bg-[#1d1d1c]/90 hover:bg-[#272726] backdrop-blur-md border border-white/10 hover:border-white/20 flex items-center gap-2 text-xs shadow-sm transition-colors overflow-hidden cursor-pointer shrink-0"
  >
    <div
      className={`absolute inset-0 bg-gradient-to-r ${hoverGradient} opacity-0 group-hover:opacity-60 transition-opacity duration-300`}
    />
    <span className={`relative z-10 ${colors} shrink-0`}>
      <Icon size={14} />
    </span>
    <span className="relative z-10 text-xs font-medium truncate max-w-[140px] sm:max-w-[190px] text-zinc-200 group-hover:text-white">
      {text}
    </span>
  </button>
);

export default InfiniteScrollPrompts;
