import React from "react";

const StarBorder = ({
  as: Component = "div",
  className = "",
  color = "white",
  speed = "6s",
  thickness = 1,
  children,
  ...rest
}) => {
  return (
    <>
      <style>{`
        @keyframes star-movement-bottom {
          0% { transform: translate(0%, 0%); }
          100% { transform: translate(-100%, 0%); }
        }
        @keyframes star-movement-top {
          0% { transform: translate(0%, 0%); }
          100% { transform: translate(100%, 0%); }
        }
        .star-anim-bottom {
          animation: star-movement-bottom linear infinite;
        }
        .star-anim-top {
          animation: star-movement-top linear infinite;
        }
      `}</style>

      <Component
        className={`relative inline-block overflow-hidden rounded-3xl ${className}`}
        style={{
          padding: `${thickness}px 0`,
          ...rest.style,
        }}
        {...rest}
      >
        {/* Bottom star effect */}
        <div
          className="absolute star-anim-bottom opacity-70 rounded-full z-0"
          style={{
            width: "300%",
            height: "50%",
            bottom: "-11px",
            right: "-250%",
            background: `radial-gradient(circle, ${color}, transparent 10%)`,
            animationDuration: speed,
          }}
        ></div>

        {/* Top star effect */}
        <div
          className="absolute star-anim-top opacity-70  z-0"
          style={{
            width: "300%",
            height: "3px",
            top: "-10px",
            left: "-250%",
            background: `radial-gradient(circle, ${color}, transparent 10%)`,
            animationDuration: speed,
          }}
        ></div>

        {/* Content */}
        <div className="relative z-10 bg-gradient-to-b from-black to-gray-900 border border-gray-800 text-white text-center text-base  rounded-3xl">
          {children}
        </div>
      </Component>
    </>
  );
};
export default StarBorder;
