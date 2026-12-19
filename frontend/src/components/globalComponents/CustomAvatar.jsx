import React, { useState, useEffect, useMemo } from "react";

const CustomAvatar = ({
  user,
  size = "small",
  showStatus = false,
  isOnline = false,
  className = "rounded-full",
  onClick,
}) => {
  const [imgError, setImgError] = useState(false);

  // Normalize user data
  const userData = useMemo(() => {
    if (!user) return { name: "?", avatar: null };

    if (typeof user === "string") {
      return { name: user, avatar: null };
    }

    // Handle object
    return {
      name: user.name || user.email || user.username || "?",
      avatar:
        user.avatar ||
        user.image ||
        user.profilePicture ||
        user.avatarUrl ||
        null,
    };
  }, [user]);

  // Reset error when avatar source changes
  useEffect(() => {
    setImgError(false);
  }, [userData.avatar]);

  const getInitial = (name) => {
    if (!name) return "?";
    const namePart = name.includes("@") ? name.split("@")[0] : name;
    return namePart.charAt(0).toUpperCase();
  };

  // Generate deterministic color based on string
  const getBackgroundColor = (name) => {
    const colors = [
      "bg-blue-600",
      "bg-green-600",
      "bg-purple-600",
      "bg-pink-600",
      "bg-indigo-600",
      "bg-teal-600",
      "bg-orange-600",
      "bg-cyan-600",
      "bg-rose-600",
      "bg-lime-700",
      "bg-violet-600",
      "bg-amber-600",
      "bg-emerald-600",
      "bg-fuchsia-600",
      "bg-red-600",
      "bg-sky-600",
      "bg-yellow-600",
      "bg-slate-600",
    ];

    let hash = 0;
    const str = name || "?";
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash % colors.length);
    return colors[index];
  };

  // Size classes
  const getSizeClasses = () => {
    const sizeMap = {
      xxs: "w-5 h-5 text-[10px]",
      xs: "w-8 h-8 text-xs",
      small: "w-10 h-10 text-base",
      medium: "w-12 h-12 text-lg",
      large: "w-16 h-16 text-xl",
      xlarge: "w-20 h-20 text-2xl",
      xxlarge: "w-24 h-24 text-3xl",
    };
    return sizeMap[size] || sizeMap.medium;
  };

  const getStatusSize = () => {
    const sizeMap = {
      xxs: "w-1.5 h-1.5",
      xs: "w-2 h-2",
      small: "w-2.5 h-2.5",
      medium: "w-3 h-3",
      large: "w-3.5 h-3.5",
      xlarge: "w-4 h-4",
      xxlarge: "w-5 h-5",
    };
    return sizeMap[size] || sizeMap.medium;
  };

  const initial = getInitial(userData.name);
  const bgColor = getBackgroundColor(userData.name);
  const sizeClasses = getSizeClasses();
  const statusSize = getStatusSize();
  const hasValidImage = userData.avatar && !imgError;

  return (
    <div
      className={`
        group relative inline-flex shrink-0
        transition-all duration-300 hover:-translate-y-0.5 cursor-pointer
        ${sizeClasses} ${className}
      `}
      onClick={onClick}
      role="img"
      aria-label={userData.name}
    >
      <div
        className={`
          w-full h-full flex items-center justify-center 
          ${className} overflow-hidden border border-zinc-600
          shadow-sm group-hover:shadow-md transition-all duration-300
          ${!hasValidImage ? bgColor : "bg-gray-100"} 
          ${!hasValidImage ? "text-white font-semibold uppercase" : ""}
        `}
      >
        {hasValidImage ? (
          <img
            src={userData.avatar}
            alt={userData.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="select-none">{initial}</span>
        )}
      </div>

      {showStatus && (
        <span
          className={`
            absolute z-10 bottom-0 right-0 rounded-full border-2 border-white
            ${isOnline ? "bg-green-500" : "bg-gray-300"}
            ${statusSize}
          `}
        />
      )}
    </div>
  );
};

export default CustomAvatar;
