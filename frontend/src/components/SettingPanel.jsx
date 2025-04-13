// import React, { useState } from "react";

// import {
//   Settings,
//   Paintbrush,
//   Code2,
//   Key,
//   Users2,
//   Laptop2,
//   Network,
//   Clock,
//   Database,
// } from "lucide-react";

// function SettingPanel({isOpen, isClose}) {

//   const [isPopupOpen, setIsPopupOpen] = useState(false);
//   const [activeTab, setActiveTab] = useState("General");

//   const menuItems = [
//     {
//       icon: Settings,
//       label: "General",
//       content: (
//         <div className="space-y-6">
//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <h3 className="text-white font-medium">Delete all chats</h3>
//             <button className="px-4 py-2 bg-red-500/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/30 transition-all duration-200 hover:text-red-300">
//               Delete all
//             </button>
//           </div>

//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <div>
//               <h3 className="text-white font-medium mb-1">
//                 Show token usage in chat
//               </h3>
//               <p className="text-sm text-gray-400">
//                 Display the number of tokens used in each chat message
//               </p>
//             </div>
//             <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
//               <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Paintbrush,
//       label: "Appearance",
//       content: (
//         <div className="space-y-6">
//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <div>
//               <h3 className="text-white font-medium mb-1">Dark mode</h3>
//               <p className="text-sm text-gray-400">
//                 Switch between light and dark themes
//               </p>
//             </div>
//             <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
//               <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
//             </div>
//           </div>

//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <div>
//               <h3 className="text-white font-medium mb-1">Custom font</h3>
//               <p className="text-sm text-gray-400">
//                 Choose your preferred font family
//               </p>
//             </div>
//             <select className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm">
//               <option>System Default</option>
//               <option>Inter</option>
//               <option>Roboto</option>
//             </select>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Code2,
//       label: "Editor",
//       content: (
//         <div className="space-y-6">
//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <div>
//               <h3 className="text-white font-medium mb-1">Code completion</h3>
//               <p className="text-sm text-gray-400">
//                 Enable AI-powered code suggestions
//               </p>
//             </div>
//             <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
//               <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
//             </div>
//           </div>

//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <div>
//               <h3 className="text-white font-medium mb-1">Format on save</h3>
//               <p className="text-sm text-gray-400">
//                 Automatically format code when saving
//               </p>
//             </div>
//             <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
//               <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Key,
//       label: "Tokens",
//       content: (
//         <div className="space-y-6">
//           <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <h3 className="text-white font-medium mb-4">API Keys</h3>
//             <div className="flex gap-3">
//               <input
//                 type="text"
//                 placeholder="Enter API key"
//                 className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-inner"
//               />
//               <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors duration-200 shadow-lg">
//                 Add Key
//               </button>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Users2,
//       label: "Applications",
//       content: (
//         <div className="space-y-6">
//           <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <h3 className="text-white font-medium mb-4">Connected Apps</h3>
//             <div className="space-y-4">
//               <div className="flex items-center justify-between bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition-all duration-200">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg">
//                     <Users2 className="w-6 h-6 text-white" />
//                   </div>
//                   <div>
//                     <h4 className="text-white font-medium">GitHub</h4>
//                     <p className="text-sm text-gray-400">Connected</p>
//                   </div>
//                 </div>
//                 <button className="text-red-400 hover:text-red-300 transition-colors duration-200">
//                   Disconnect
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Laptop2,
//       label: "Team",
//       content: (
//         <div className="space-y-6">
//           <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <h3 className="text-white font-medium mb-4">Team Members</h3>
//             <div className="space-y-4">
//               <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-all duration-200">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md">
//                     <span className="text-white text-sm font-medium">JD</span>
//                   </div>
//                   <div>
//                     <h4 className="text-white font-medium">John Doe</h4>
//                     <p className="text-sm text-gray-400">Admin</p>
//                   </div>
//                 </div>
//                 <button className="text-gray-400 hover:text-white transition-colors duration-200 px-3 py-1 rounded-md hover:bg-gray-700">
//                   Manage
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Network,
//       label: "Feature Previews",
//       content: (
//         <div className="space-y-6">
//           <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <div>
//               <h3 className="text-white font-medium mb-1">Beta features</h3>
//               <p className="text-sm text-gray-400">
//                 Try new features before they're released
//               </p>
//             </div>
//             <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
//               <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Clock,
//       label: "Knowledge",
//       content: (
//         <div className="space-y-6">
//           <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <h3 className="text-white font-medium mb-4">Knowledge Base</h3>
//             <div className="grid gap-4">
//               <button className="w-full text-left bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition-colors duration-200 border border-gray-700 hover:border-gray-600 shadow-sm">
//                 <h4 className="text-white font-medium mb-1">Getting Started</h4>
//                 <p className="text-sm text-gray-400">
//                   Learn the basics of using our platform
//                 </p>
//               </button>
//               <button className="w-full text-left bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition-colors duration-200 border border-gray-700 hover:border-gray-600 shadow-sm">
//                 <h4 className="text-white font-medium mb-1">
//                   Advanced Features
//                 </h4>
//                 <p className="text-sm text-gray-400">
//                   Discover advanced tips and tricks
//                 </p>
//               </button>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       icon: Database,
//       label: "Network",
//       content: (
//         <div className="space-y-6">
//           <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
//             <h3 className="text-white font-medium mb-4">Network Status</h3>
//             <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
//               <div className="flex items-center gap-2 mb-2">
//                 <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/50"></div>
//                 <span className="text-white">All systems operational</span>
//               </div>
//               <p className="text-sm text-gray-400">
//                 Last checked: 2 minutes ago
//               </p>
//             </div>
//           </div>
//         </div>
//       ),
//     },
//   ];




// return (
//   <>
//     {isOpen && (
//       <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
//         {/* Modal backdrop */}
//         <div
//           className="fixed inset-0 bg-black/70 z-40"
//           onClick={isClose}
//         ></div>

//         {/* Modal container */}
//         <div className="relative z-50 bg-gray-950 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
//           {/* Modal header */}
//           <div className="flex items-center justify-between border-b border-gray-800 p-4">
//             <h2 className="text-lg font-medium text-white">Settings</h2>
//             <button
//               onClick={isClose}
//               className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-800"
//             >
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 className="h-5 w-5"
//                 viewBox="0 0 20 20"
//                 fill="currentColor"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             </button>
//           </div>

//           {/* Modal body */}
//           <div className="p-6">
//             <div className="flex gap-8">
//               {/* Sidebar */}
//               <div className="w-64 space-y-1 bg-gray-900/50 p-2 rounded-xl">
//                 {menuItems.map((item) => (
//                   <button
//                     key={item.label}
//                     onClick={() => setActiveTab(item.label)}
//                     className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
//                       activeTab === item.label
//                         ? "bg-blue-600/20 text-blue-400 border-l-2 border-blue-400"
//                         : "text-gray-400 hover:bg-gray-800/60 hover:text-gray-300"
//                     }`}
//                   >
//                     <item.icon
//                       className={`w-5 h-5 ${
//                         activeTab === item.label ? "text-blue-400" : ""
//                       }`}
//                     />
//                     <span className="text-sm font-medium">{item.label}</span>
//                   </button>
//                 ))}
//               </div>

//               {/* Main Content */}
//               <div className="flex-1 p-4 bg-gray-900/50 rounded-xl">
//                 {menuItems.find((item) => item.label === activeTab)?.content}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     )}
//   </>
// );
// }

// export default SettingPanel;
import React, { useState, useEffect } from "react";

import {
  Settings,
  Paintbrush,
  Code2,
  Key,
  Users2,
  Laptop2,
  Network,
  Clock,
  Database,
  X,
} from "lucide-react";

function SettingPanel({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("General");

  // Close panel with escape key
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      // Prevent background scrolling when modal is open
      document.body.style.overflow = "hidden";
      // Add escape key listener
      window.addEventListener("keydown", handleEscKey);
    }

    return () => {
      // Restore scrolling when component unmounts or modal closes
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscKey);
    };
  }, [isOpen, onClose]);

  const menuItems = [
    {
      icon: Settings,
      label: "General",
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <h3 className="text-white font-medium">Delete all chats</h3>
            <button className="px-4 py-2 bg-red-500/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/30 transition-all duration-200 hover:text-red-300">
              Delete all
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <div>
              <h3 className="text-white font-medium mb-1">
                Show token usage in chat
              </h3>
              <p className="text-sm text-gray-400">
                Display the number of tokens used in each chat message
              </p>
            </div>
            <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
              <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Paintbrush,
      label: "Appearance",
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <div>
              <h3 className="text-white font-medium mb-1">Dark mode</h3>
              <p className="text-sm text-gray-400">
                Switch between light and dark themes
              </p>
            </div>
            <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
              <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <div>
              <h3 className="text-white font-medium mb-1">Custom font</h3>
              <p className="text-sm text-gray-400">
                Choose your preferred font family
              </p>
            </div>
            <select className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm">
              <option>System Default</option>
              <option>Inter</option>
              <option>Roboto</option>
            </select>
          </div>
        </div>
      ),
    },
    {
      icon: Code2,
      label: "Editor",
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <div>
              <h3 className="text-white font-medium mb-1">Code completion</h3>
              <p className="text-sm text-gray-400">
                Enable AI-powered code suggestions
              </p>
            </div>
            <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
              <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <div>
              <h3 className="text-white font-medium mb-1">Format on save</h3>
              <p className="text-sm text-gray-400">
                Automatically format code when saving
              </p>
            </div>
            <div className="h-6 w-12 rounded-full bg-gray-700 relative cursor-pointer border border-gray-600 shadow-inner">
              <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-blue-400 shadow-lg transition-all duration-200"></div>
            </div>
          </div>
        </div>
      ),
    },
  
    {
      icon: Users2,
      label: "Applications",
      content: (
        <div className="space-y-6">
          <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <h3 className="text-white font-medium mb-4">Connected Apps</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                    <Users2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">GitHub</h4>
                    <p className="text-sm text-gray-400">Connected</p>
                  </div>
                </div>
                <button className="text-red-400 hover:text-red-300 transition-colors duration-200">
                  Disconnect
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Laptop2,
      label: "Team",
      content: (
        <div className="space-y-6">
          <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <h3 className="text-white font-medium mb-4">Team Members</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md">
                    <span className="text-white text-sm font-medium">JD</span>
                  </div>
                  <div>
                    <h4 className="text-white font-medium">John Doe</h4>
                    <p className="text-sm text-gray-400">Admin</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-white transition-colors duration-200 px-3 py-1 rounded-md hover:bg-gray-700">
                  Manage
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  
  
    {
      icon: Database,
      label: "Network",
      content: (
        <div className="space-y-6">
          <div className="p-4 bg-gray-800/60 rounded-xl hover:bg-gray-800 transition-colors duration-200">
            <h3 className="text-white font-medium mb-4">Network Status</h3>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/50"></div>
                <span className="text-white">All systems operational</span>
              </div>
              <p className="text-sm text-gray-400">
                Last checked: 2 minutes ago
              </p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  // If not open, don't render anything
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center">
      {/* Improved overlay with better z-index */}
      <div
        className="fixed inset-0 bg-black/50   z-40 transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal container - now fixed positioning */}
      <div
        className="relative z-50 bg-black border border-white/20 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-fadeIn"
        onClick={(e) => e.stopPropagation()} // Prevent clicks from bubbling to overlay
      >
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-gray-800 p-4 sticky top-0 bg-gray-950 z-10">
          <h2 className="text-lg font-medium text-white flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Settings
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body with scrollable content */}
        <div className="p-6 overflow-auto max-h-[calc(90vh-80px)]">
          <div className="flex gap-8 flex-col md:flex-row">
            {/* Sidebar - sticky on larger screens */}
            <div className="md:w-64 bg-gray-900/50 p-2 rounded-xl md:sticky md:top-0 md:self-start">
              <div className="flex md:flex-col overflow-x-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 md:overflow-visible space-x-2 md:space-x-0 md:space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setActiveTab(item.label)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 whitespace-nowrap md:whitespace-normal md:w-full ${
                      activeTab === item.label
                        ? "bg-blue-600/20 text-blue-400 border-l-2 border-blue-400"
                        : "text-gray-400 hover:bg-gray-800/60 hover:text-gray-300"
                    }`}
                  >
                    <item.icon
                      className={`w-5 h-5 flex-shrink-0 ${
                        activeTab === item.label ? "text-blue-400" : ""
                      }`}
                    />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-4 bg-gray-900/50 rounded-xl">
              {menuItems.find((item) => item.label === activeTab)?.content}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingPanel;