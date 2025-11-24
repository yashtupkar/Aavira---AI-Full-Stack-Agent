import React from "react";

const CustomAvatar = ({
  user,
  src,
  size = "small",
  showStatus = false,
  isOnline = false,
  className = "",
  onClick,
}) => {
  // Extract first letter from name or email
  const getInitial = () => {
    if (!user) return "?";

    if (typeof user === "string") {
      const namePart = user.includes("@") ? user.split("@")[0] : user;
      return namePart.charAt(0).toUpperCase();
    }

    const name = user.name || user.email || "";
    return name.charAt(0).toUpperCase();
  };

  // Color gradients based on initial
  // Soft, simple colors for avatars - 26 unique colors for A-Z
  const getColorClasses = () => {
    const initial = getInitial();
    const colorMap = {
      A: "bg-blue-400",
      B: "bg-green-400",
      C: "bg-purple-400",
      D: "bg-pink-400",
      E: "bg-indigo-400",
      F: "bg-teal-400",
      G: "bg-orange-400",
      H: "bg-cyan-400",
      I: "bg-rose-400",
      J: "bg-lime-400",
      K: "bg-violet-400",
      L: "bg-amber-400",
      M: "bg-sky-400",
      N: "bg-emerald-400",
      O: "bg-fuchsia-400",
      P: "bg-yellow-400",
      Q: "bg-red-400",
      R: "bg-blue-500",
      S: "bg-green-500",
      T: "bg-purple-500",
      U: "bg-pink-500",
      V: "bg-indigo-500",
      W: "bg-teal-500",
      X: "bg-slate-400",
      Y: "bg-orange-500",
      Z: "bg-cyan-500",
      "?": "bg-gray-400",
    };

    return colorMap[initial] || colorMap["?"];
  };

  // Size classes
  const getSizeClasses = () => {
    const sizeMap = {
      xs: "w-6 h-6 text-xs",
      small: "w-10 h-10 text-md",
      medium: "w-12 h-12 text-lg",
      large: "w-16 h-16 text-xl",
      xlarge: "w-20 h-20 text-2xl",
      xxlarge: "w-24 h-24 text-3xl",
    };
    return sizeMap[size] || sizeMap.medium;
  };

  // Status indicator size
  const getStatusSize = () => {
    const sizeMap = {
      xs: "w-1.5 h-1.5",
      small: "w-2 h-2",
      medium: "w-2.5 h-2.5",
      large: "w-3 h-3",
      xlarge: "w-3.5 h-3.5",
      xxlarge: "w-4 h-4",
    };
    return sizeMap[size] || sizeMap.medium;
  };

  const initial = getInitial();
  const colorClasses = getColorClasses();
  const sizeClasses = getSizeClasses();
  const statusSize = getStatusSize();

  // Prefer provided src, else user's avatar field, else no image
  const imageSrc =
    src || (typeof user === "object" && user?.avatar ? user.avatar : null);
  const altText =
    typeof user === "object"
      ? user?.name || user?.email || "User"
      : typeof user === "string"
      ? user
      : "User";

  return (
    <div
      className={`
        relative inline-flex items-center justify-center 
        rounded-full text-white font-semibold uppercase 
        shadow-lg hover:shadow-xl transition-all duration-300 
        hover:-translate-y-0.5 cursor-pointer overflow-hidden
        ${
          imageSrc ? "bg-transparent" : colorClasses
        } ${sizeClasses} ${className}
      `}
      onClick={onClick}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={altText}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback to initials if image fails to load
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <span className="select-none">{initial}</span>
      )}

      {showStatus && (
        <span
          className={`
            absolute bottom-0 right-0 rounded-full border-2 border-white
            ${isOnline ? "bg-green-500" : "bg-gray-400"}
            ${statusSize}
          `}
        />
      )}
    </div>
  );
};

export default CustomAvatar;
