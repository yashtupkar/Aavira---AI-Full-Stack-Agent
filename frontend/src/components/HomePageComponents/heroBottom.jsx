import React from "react";
import { Star } from "lucide-react";

function HeroBottom() {
  return (
    <div className="h-fit bg-transparent flex items-center justify-center max-w-full px-1">
      <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-2xl sm:rounded-full bg-[#1d1d1c]/85 backdrop-blur-md border border-white/10 shadow-lg max-w-full">
        {/* Profile Images Stack */}
        <div className="flex -space-x-2">
          {[
            "/assets/img1.jpg",
            "/assets/img2.jpg",
            "/assets/img3.jpg",
            "/assets/img4.jpg",
            "/assets/img5.jpg",
          ].map((src, index) => (
            <div
              key={index}
              className="w-6 h-6 rounded-full border border-[#1d1d1c] overflow-hidden"
            >
              <img
                src={src}
                alt={`Founder ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        <span className="text-xs text-zinc-300 font-medium">
          100+ founders building with aavira
        </span>

        {/* Star Rating */}
        <div className="flex items-center gap-0.5">
          {[...Array(5)].map((_, index) => (
            <Star
              key={index}
              size={12}
              className="fill-amber-400 text-amber-400"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default HeroBottom;
