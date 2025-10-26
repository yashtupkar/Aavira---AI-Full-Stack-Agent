import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

const SourceSlider = ({ sources }) => {
  const scrollContainerRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const getFaviconUrl = (url) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return null;
    }
  };

  const getDomainName = (url) => {
    try {
      const domain = new URL(url).hostname;
      return domain.replace("www.", "");
    } catch {
      return "Source";
    }
  };

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 300;
      const newScrollLeft =
        container.scrollLeft +
        (direction === "left" ? -scrollAmount : scrollAmount);
      container.scrollTo({ left: newScrollLeft, behavior: "smooth" });
    }
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      setShowLeftArrow(container.scrollLeft > 0);
      setShowRightArrow(
        container.scrollLeft <
          container.scrollWidth - container.clientWidth - 10
      );
    }
  };

  return (
    <div className="mb-4 pb-4 border-b border-zinc-800 max-w-xl md:max-w-2xl lg:max-w-4xl">
      <h4 className="text-sm font-semibold mb-3 text-gray-300">Sources</h4>

      <div className="relative group">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-zinc-800 hover:bg-zinc-700 rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5 text-gray-300" />
          </button>
        )}

        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth "
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {sources.map((source, idx) => (
            <a
              key={idx}
              href={source}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 group/card"
            >
              <div className="flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 rounded-full px-4 py-2 min-w-[100px] md:min-w-[200px] max-w-[280px] transition-all">
                {/* Favicon */}
                  {getFaviconUrl(source) ? (
                    <img
                      src={getFaviconUrl(source)}
                      alt=""
                      className="h-5 w-5 md:w-8 md:h-8 rounded-full"
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.nextSibling.style.display = "flex";
                      }}
                    />
                  ) : (
                    <div className="h-5 w-5 md:w-8 md:h-8 rounded-full bg-gray-600 flex items-center justify-center">
                      <ExternalLink className="w-3 h-3 text-white" />
                    </div>
                    )}
               
               

                {/* Content */}
                <div className="flex-1 min-w-0">
                  {/* <div className="flex items-center gap-1.5 mb-0.5">
                   
                    <ExternalLink className="w-3 h-3 text-gray-500 opacity-0 group-hover/card:opacity-100 transition-opacity" />
                  </div> */}
                  <p className="text-xs md:text-sm text-gray-300 truncate">
                    {getDomainName(source)}
                  </p>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Right Arrow */}
        {showRightArrow && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-zinc-800 hover:bg-zinc-700 rounded-full p-1.5 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </button>
        )}
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default SourceSlider;
