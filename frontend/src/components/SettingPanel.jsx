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
// import React, { useState, useEffect } from "react";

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
//   X,
// } from "lucide-react";

// function SettingPanel({ isOpen, onClose }) {
//   const [activeTab, setActiveTab] = useState("General");

//   // Close panel with escape key
//   useEffect(() => {
//     const handleEscKey = (e) => {
//       if (e.key === "Escape" && isOpen) {
//         onClose();
//       }
//     };

//     if (isOpen) {
//       // Prevent background scrolling when modal is open
//       document.body.style.overflow = "hidden";
//       // Add escape key listener
//       window.addEventListener("keydown", handleEscKey);
//     }

//     return () => {
//       // Restore scrolling when component unmounts or modal closes
//       document.body.style.overflow = "";
//       window.removeEventListener("keydown", handleEscKey);
//     };
//   }, [isOpen, onClose]);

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

//   // If not open, don't render anything
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center">
//       {/* Improved overlay with better z-index */}
//       <div
//         className="fixed inset-0 bg-black/50   z-40 transition-opacity duration-300"
//         onClick={onClose}
//         aria-hidden="true"
//       />

//       {/* Modal container - now fixed positioning */}
//       <div
//         className="relative z-50 bg-black border border-white/20 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-fadeIn"
//         onClick={(e) => e.stopPropagation()} // Prevent clicks from bubbling to overlay
//       >
//         {/* Modal header */}
//         <div className="flex items-center justify-between border-b border-gray-800 p-4 sticky top-0 bg-gray-950 z-10">
//           <h2 className="text-lg font-medium text-white flex items-center gap-2">
//             <Settings className="w-5 h-5" />
//             Settings
//           </h2>
//           <button
//             onClick={onClose}
//             className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             aria-label="Close settings"
//           >
//             <X className="w-5 h-5" />
//           </button>
//         </div>

//         {/* Modal body with scrollable content */}
//         <div className="p-6 overflow-auto max-h-[calc(90vh-80px)]">
//           <div className="flex gap-8 flex-col md:flex-row">
//             {/* Sidebar - sticky on larger screens */}
//             <div className="md:w-64 bg-gray-900/50 p-2 rounded-xl md:sticky md:top-0 md:self-start">
//               <div className="flex md:flex-col overflow-x-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent pr-2 md:overflow-visible space-x-2 md:space-x-0 md:space-y-1">
//                 {menuItems.map((item) => (
//                   <button
//                     key={item.label}
//                     onClick={() => setActiveTab(item.label)}
//                     className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 whitespace-nowrap md:whitespace-normal md:w-full ${
//                       activeTab === item.label
//                         ? "bg-blue-600/20 text-blue-400 border-l-2 border-blue-400"
//                         : "text-gray-400 hover:bg-gray-800/60 hover:text-gray-300"
//                     }`}
//                   >
//                     <item.icon
//                       className={`w-5 h-5 flex-shrink-0 ${
//                         activeTab === item.label ? "text-blue-400" : ""
//                       }`}
//                     />
//                     <span className="text-sm font-medium">{item.label}</span>
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* Main Content */}
//             <div className="flex-1 p-4 bg-gray-900/50 rounded-xl">
//               {menuItems.find((item) => item.label === activeTab)?.content}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default SettingPanel;
import React, { useState, useEffect, useRef } from "react";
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
  ChevronDown,
  Check,
  Sun,
  Moon,
  GitBranch,
  Zap,
  Trash2,
  Github,
  Slack,
  Figma,
} from "lucide-react";

function SettingPanel({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("General");
  const [darkMode, setDarkMode] = useState(true);
  const [fontFamily, setFontFamily] = useState("Inter");
  const [codeCompletion, setCodeCompletion] = useState(true);
  const [formatOnSave, setFormatOnSave] = useState(true);
  const [showTokenUsage, setShowTokenUsage] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const panelRef = useRef(null);

  // Close panel with escape key or click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscKey = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleEscKey);
    }

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscKey);
    };
  }, [isOpen, onClose]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark", !darkMode);
  };

  const fonts = [
    { name: "Inter", value: "Inter" },
    { name: "Roboto", value: "Roboto" },
    { name: "System Default", value: "system-ui" },
    { name: "Fira Code", value: "Fira Code" },
    { name: "JetBrains Mono", value: "JetBrains Mono" },
  ];

  const connectedApps = [
    { name: "GitHub", icon: Github, connected: true },
    { name: "Slack", icon: Slack, connected: false },
    { name: "Figma", icon: Figma, connected: true },
  ];

  const teamMembers = [
    { name: "John Doe", initials: "JD", role: "Admin", online: true },
    { name: "Jane Smith", initials: "JS", role: "Developer", online: false },
    { name: "Alex Johnson", initials: "AJ", role: "Designer", online: true },
  ];

  const menuItems = [
    {
      icon: Settings,
      label: "General",
      content: (
        <div className="space-y-4">
          <div className="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors duration-200 border border-gray-100 dark:border-gray-700">
            <div>
              <h3 className="text-gray-900 dark:text-white font-medium mb-1">
                Delete all chats
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Permanently remove all chat history
              </p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/20 transition-all duration-200 group-hover:scale-105">
              <Trash2 size={16} />
              Delete all
            </button>
          </div>

          <div className="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors duration-200 border border-gray-100 dark:border-gray-700">
            <div>
              <h3 className="text-gray-900 dark:text-white font-medium mb-1">
                Show token usage
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Display token count for each message
              </p>
            </div>
            <Switch
              enabled={showTokenUsage}
              setEnabled={setShowTokenUsage}
              color="bg-blue-500"
            />
          </div>
        </div>
      ),
    },
    {
      icon: Paintbrush,
      label: "Appearance",
      content: (
        <div className="space-y-4">
          <div className="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors duration-200 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="text-indigo-500" size={20} />
              ) : (
                <Sun className="text-amber-500" size={20} />
              )}
              <div>
                <h3 className="text-gray-900 dark:text-white font-medium mb-1">
                  Dark mode
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {darkMode ? "Using dark theme" : "Using light theme"}
                </p>
              </div>
            </div>
            <Switch
              enabled={darkMode}
              setEnabled={toggleDarkMode}
              color="bg-purple-500"
            />
          </div>

          <div className="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors duration-200 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <Paintbrush className="text-blue-500" size={20} />
              <div>
                <h3 className="text-gray-900 dark:text-white font-medium mb-1">
                  Custom font
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Choose your preferred font
                </p>
              </div>
            </div>
            <Dropdown
              options={fonts}
              selected={selectedFont}
              setSelected={setSelectedFont}
            />
          </div>
        </div>
      ),
    },
    {
      icon: Code2,
      label: "Editor",
      content: (
        <div className="space-y-4">
          <div className="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors duration-200 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <Zap className="text-yellow-500" size={20} />
              <div>
                <h3 className="text-gray-900 dark:text-white font-medium mb-1">
                  Code completion
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  AI-powered suggestions
                </p>
              </div>
            </div>
            <Switch
              enabled={codeCompletion}
              setEnabled={setCodeCompletion}
              color="bg-green-500"
            />
          </div>

          <div className="group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-colors duration-200 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <GitBranch className="text-blue-500" size={20} />
              <div>
                <h3 className="text-gray-900 dark:text-white font-medium mb-1">
                  Format on save
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Auto-format when saving files
                </p>
              </div>
            </div>
            <Switch
              enabled={formatOnSave}
              setEnabled={setFormatOnSave}
              color="bg-blue-500"
            />
          </div>
        </div>
      ),
    },
    {
      icon: Users2,
      label: "Team",
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <h3 className="text-gray-900 dark:text-white font-medium mb-4">
              Team Members
            </h3>
            <div className="space-y-3">
              {teamMembers.map((member) => (
                <div
                  key={member.initials}
                  className="group flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 transition-all duration-200 hover:shadow-sm dark:hover:shadow-gray-700/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md">
                        <span className="text-white text-sm font-medium">
                          {member.initials}
                        </span>
                      </div>
                      {member.online && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-gray-800"></div>
                      )}
                    </div>
                    <div>
                      <h4 className="text-gray-900 dark:text-white font-medium">
                        {member.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-700 dark:hover:text-white transition-all duration-200 px-3 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                    Manage
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Database,
      label: "Applications",
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <h3 className="text-gray-900 dark:text-white font-medium mb-4">
              Connected Apps
            </h3>
            <div className="space-y-3">
              {connectedApps.map((app) => (
                <div
                  key={app.name}
                  className="group flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center shadow-sm">
                      <app.icon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                    </div>
                    <div>
                      <h4 className="text-gray-900 dark:text-white font-medium">
                        {app.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {app.connected ? "Connected" : "Not connected"}
                      </p>
                    </div>
                  </div>
                  {app.connected ? (
                    <button className="text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 text-sm font-medium">
                      Disconnect
                    </button>
                  ) : (
                    <button className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 text-sm font-medium">
                      Connect
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Network,
      label: "Network",
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <h3 className="text-gray-900 dark:text-white font-medium mb-4">
              Network Status
            </h3>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800/50">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-green-800 dark:text-green-200 font-medium">
                  All systems operational
                </span>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300">
                Last checked: Just now
              </p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          aria-hidden="true"
          onClick={onClose}
        />

        {/* Modal container */}
        <div
          ref={panelRef}
          className="inline-block align-bottom bg-white dark:bg-gray-900 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full relative border border-gray-200 dark:border-gray-700"
        >
          {/* Modal header */}
          <div className="sticky top-0 z-10 bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Settings
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close settings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal body */}
          <div className="px-4 py-6 sm:px-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Sidebar */}
              <div className="w-full md:w-56 shrink-0">
                <div className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0 md:overflow-visible scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                  {menuItems.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setActiveTab(item.label)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 whitespace-nowrap md:whitespace-normal text-left ${
                        activeTab === item.label
                          ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      <item.icon
                        className={`w-5 h-5 flex-shrink-0 ${
                          activeTab === item.label
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-gray-500 dark:text-gray-400"
                        }`}
                      />
                      <span className="text-sm font-medium">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="overflow-hidden">
                  {menuItems.find((item) => item.label === activeTab)?.content}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Custom Switch Component
const Switch = ({ enabled, setEnabled, color }) => {
  return (
    <button
      type="button"
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
        enabled ? color : "bg-gray-200 dark:bg-gray-600"
      }`}
      onClick={() => setEnabled(!enabled)}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
};

// Custom Dropdown Component
const Dropdown = ({ options, selected, setSelected }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="inline-flex justify-between items-center w-40 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selected}</span>
        <ChevronDown
          className={`w-4 h-4 ml-2 transition-transform duration-200 ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-700 shadow-lg rounded-md py-1 border border-gray-200 dark:border-gray-600">
          {options.map((option) => (
            <button
              key={option.value}
              className={`flex justify-between items-center w-full px-3 py-2 text-sm text-left ${
                selected === option.value
                  ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
              }`}
              onClick={() => {
                setSelected(option.value);
                setIsOpen(false);
              }}
            >
              <span>{option.name}</span>
              {selected === option.value && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SettingPanel;