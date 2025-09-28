import React from "react";

const CustomAvatar = ({
  user,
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
  const getColorClasses = () => {
    const initial = getInitial();
    const colors = [
      "bg-gradient-to-br from-purple-500 to-indigo-600",
      "bg-gradient-to-br from-pink-500 to-rose-500",
      "bg-gradient-to-br from-blue-400 to-cyan-400",
      "bg-gradient-to-br from-green-400 to-emerald-500",
      "bg-gradient-to-br from-red-400 to-orange-500",
      "bg-gradient-to-br from-cyan-300 to-blue-400",
      "bg-gradient-to-br from-purple-400 to-pink-400",
      "bg-gradient-to-br from-teal-400 to-green-500",
      "bg-gradient-to-br from-orange-400 to-amber-500",
      "bg-gradient-to-br from-indigo-400 to-purple-500",
      "bg-gradient-to-br from-violet-500 to-purple-600",
      "bg-gradient-to-br from-blue-500 to-cyan-500",
    ];

    // Consistent color based on character code
    const charCode = initial.charCodeAt(0);
    return colors[charCode % colors.length] || colors[0];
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

  return (
    <div
      className={`
        relative inline-flex items-center justify-center 
        rounded-xl text-white font-semibold uppercase 
        shadow-lg hover:shadow-xl transition-all duration-300 
        hover:-translate-y-0.5 cursor-pointer
        ${colorClasses} ${sizeClasses} ${className}
      `}
      onClick={onClick}
    >
      <span className="select-none">{initial}</span>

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
