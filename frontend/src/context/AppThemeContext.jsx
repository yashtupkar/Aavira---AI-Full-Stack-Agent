// import { createContext, useContext, useEffect, useState } from "react";
// import toast from "react-hot-toast";

// const AppThemeContext = createContext();

// export function AppThemeProvider({ children }) {
//   const [isDarkMode, setIsDarkMode] = useState(() => {
//     if (typeof window !== "undefined") {
//       const savedDarkMode = localStorage.getItem("darkMode");
//       return savedDarkMode ? JSON.parse(savedDarkMode) : false;
//     }
//     return false;
//   });

//   useEffect(() => {
//     const body = document.body;
//     if (isDarkMode) {
//       body.classList.add("dark", "bg-gray-800");
//       body.classList.remove("bg-white");
//       document.documentElement.setAttribute("data-theme", "dark");
//     } else {
//       body.classList.remove("dark", "bg-gray-800");
//       body.classList.add("bg-white");
//       document.documentElement.setAttribute("data-theme", "light");
//     }
//     localStorage.setItem("darkMode", JSON.stringify(isDarkMode));
//   }, [isDarkMode]);

//   const toggleDarkMode = () => {
//     setIsDarkMode(!isDarkMode);
//     if (!isDarkMode) {
//       toast.success("Dark mode On");
//     } else {
//       toast.success("Light mode On");
//     }
   
//   };

//   return (
//     <AppThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
//       {children}
//     </AppThemeContext.Provider>
//   );
// }

// export function useAppTheme() {
//   const context = useContext(AppThemeContext);
//   if (context === undefined) {
//     throw new Error("useAppTheme must be used within an AppThemeProvider");
//   }
//   return context;
// }


import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

const AppThemeContext = createContext();

export function AppThemeProvider({ children }) {
  // Force dark mode to always be true
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const body = document.body;
    // Always apply dark mode classes
    body.classList.add("dark", "bg-gray-800");
    body.classList.remove("bg-white");
    document.documentElement.setAttribute("data-theme", "dark");

    // Optional: Remove localStorage check since we're forcing dark mode
    localStorage.setItem("darkMode", JSON.stringify(true));
  }, []); // Empty dependency array since we don't need to react to changes

  // Optional: Keep toggle function but make it do nothing
  // Or remove it entirely if you're not using it anywhere
  const toggleDarkMode = () => {
    // Do nothing - dark mode is permanent
    toast.success("Dark mode is always on");
  };

  return (
    <AppThemeContext.Provider value={{ isDarkMode: true, toggleDarkMode }}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(AppThemeContext);
  if (context === undefined) {
    throw new Error("useAppTheme must be used within an AppThemeProvider");
  }
  return context;
}
