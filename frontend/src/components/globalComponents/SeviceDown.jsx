import { Server, RefreshCw, Cog } from "lucide-react";
import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";

export default function ServiceDown() {
  const [dots, setDots] = useState(".");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Animated dots for loading indication
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prevDots) => (prevDots.length >= 3 ? "." : prevDots + "."));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-gradient-to-br from-gray-900 to-black p-6">
      <Helmet>
        <title>Site Under Maintanance - Devplex</title>
      </Helmet>
      <div className="w-full max-w-md animate-fade-in">
        <div className="relative overflow-hidden rounded-2xl bg-black p-8 shadow-2xl ring-1 ring-zinc-800/50 backdrop-blur-sm">
          {/* Animated background elements */}
          <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-purple-600/10 blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl"></div>

          {/* Content */}
          <div className="relative z-10 space-y-6">
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute -inset-4 rounded-full  opacity-20 blur"></div>
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-zinc-800/50 backdrop-blur-sm">
                  <Cog size={36} className="text-white" />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-center">
              <h1 className="text-2xl font-semibold text-white tracking-tight">
                Service Maintenance
              </h1>
              <p className="text-zinc-400">
                We're upgrading our systems to serve you better
              </p>
            </div>

            <div className="rounded-xl bg-zinc-800/50 p-4">
              <div className="flex items-center justify-center space-x-2">
                <div className="h-3 w-3 animate-pulse rounded-full bg-purple-500"></div>
                <p className="text-sm text-zinc-300">
                  Working on a solution{dots}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`w-full py-2.5 px-4 font-medium rounded-lg transition-all duration-300 flex items-center justify-center ${
                  isRefreshing
                    ? "bg-zinc-700 text-zinc-400"
                    : "bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg hover:shadow-purple-500/30"
                }`}
              >
                <RefreshCw
                  className={`mr-2 ${isRefreshing ? "animate-spin" : ""}`}
                  size={18}
                />
                {isRefreshing ? "Checking..." : "Refresh Status"}
              </button>
            </div>

            <div className="pt-2 text-center text-sm text-zinc-500">
              <p>Estimated completion: 30 April 2025</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
