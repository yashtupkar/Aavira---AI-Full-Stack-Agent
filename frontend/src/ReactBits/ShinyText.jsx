const ShinyText = ({ text, disabled = false, speed = 3, className = "" }) => {
  return (
    <>
      {/* Local CSS inside component */}
      <style>{`
        @keyframes shineEffect {
          0% { background-position: 100%; }
          100% { background-position: -100%; }
        }
        .shine-text {
          background-image: linear-gradient(
            120deg,
            rgba(255,255,255,0) 40%,
            rgba(255,255,255,1) 50%,
            rgba(255,255,255,0) 60%
          );
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .shine-animate {
          animation: shineEffect linear infinite;
        }
      `}</style>

      <span
        className={`
          shine-text
          text-gray-400
          inline-block
          ${!disabled ? "shine-animate" : ""}
          ${className}
        `}
        style={{ animationDuration: `${speed}s` }}
      >
        {text}
      </span>
    </>
  );
};

export default ShinyText;
