import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FolderOpen,
  MessageCircle,
  Settings,
  AlertTriangle,
} from "lucide-react";
import { useSelector } from "react-redux";

export default function BottomNav() {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const navItems = [
    { id: "projects", label: "Projects", link: "/projects", icon: FolderOpen },
  
  ];

  return (
    <>
      {user && (
        <div className="fixed bottom-0 left-0 w-full z-50">
          {/* Mobile full width nav */}
          <nav className="flex justify-around items-center bg-white dark:bg-zinc-900/70 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-700 py-2 md:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.link;

              return (
                <Link
                  key={item.id}
                  to={item.link}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1 transition-colors ${
                    active
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-zinc-600 dark:text-zinc-300 hover:text-blue-500"
                  }`}
                >
                  <Icon size={22} />
                  <span className="text-xs">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop floating nav */}
          <div className="hidden md:flex items-center justify-center">
            <nav
              className="fixed bottom-6 right-4 flex items-center justify-center px-4 py-2 rounded-full shadow-lg 
          bg-white/90 dark:bg-zinc-900/70 backdrop-blur-md border border-zinc-200 dark:border-zinc-700"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.link;

                return (
                  <Link
                    key={item.id}
                    to={item.link}
                    className={`relative flex items-center gap-2 px-4 py-2 mx-1 rounded-full transition-all duration-300 group ${
                      active
                        ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700/50"
                    }`}
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6" />

                    <span className="text-sm font-medium">{item.label}</span>

                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-xs font-medium opacity-0 pointer-events-none transition-all duration-200 group-hover:opacity-100 bg-zinc-800 dark:bg-zinc-700 text-white">
                      {item.label}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800 dark:border-t-zinc-700" />
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
