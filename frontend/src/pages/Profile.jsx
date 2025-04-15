// import { useState } from "react";
// import Footer from "../components/Footer";
// import { useSelector } from "react-redux";

// const ProfileSettings = () => {
//     const { user, token } = useSelector((state) => state.auth);
//   const [profileData, setProfileData] = useState({
//     username: "",
//     name: user?.name,
//     description: "",
//     email: user?.email,
//     phone: "",
//     notifications: true,
//   });

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setProfileData((prevState) => ({
//       ...prevState,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSave = (e) => {
//     e.preventDefault();
//     console.log("Profile data saved:", profileData);
//   };

//   return (
//     <>
//       <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
//         <div className="max-w-5xl mx-auto p-6">
//           {/* Header */}
//           <div className="mb-8 flex items-center justify-between">
//             <div>
//               <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
//                 Profile Settings
//               </h1>
//               <p className="text-gray-300">
//                 Membership:{" "}
//                 <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent font-semibold">
//                   Free
//                 </span>
//               </p>
//             </div>
//           </div>

//           <hr className="border-gray-700 my-6" />

//           {/* Navigation Tabs */}
//           <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
//             <button className="flex items-center bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-md font-medium">
//               <svg
//                 className="w-5 h-5 mr-2"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
//                 ></path>
//               </svg>
//               Profile
//             </button>
//             <button className="flex items-center text-gray-300 px-4 py-2 rounded-md hover:bg-gray-800 transition-colors font-medium">
//               <svg
//                 className="w-5 h-5 mr-2"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
//                 ></path>
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//                 ></path>
//               </svg>
//               Account Settings
//             </button>
//             <button className="flex items-center text-gray-300 px-4 py-2 rounded-md hover:bg-gray-800 transition-colors font-medium">
//               <svg
//                 className="w-5 h-5 mr-2"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
//                 ></path>
//               </svg>
//               Plans & Billing
//             </button>
//           </div>

//           <div className="grid md:grid-cols-3 gap-8">
//             {/* Left Column - Profile Picture */}
//             <div className="md:col-span-1">
//               <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
//                 <div className="flex flex-col items-center">
//                   <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-700 mb-4 border-4 border-indigo-500 shadow-lg">
//                     <img
//                       src={user?.avatar}
//                       alt="Profile"
//                       className="w-full h-full object-cover"
//                     />
//                   </div>
//                   <p className="text-lg font-medium mb-2">Username</p>
//                   <button className="bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-md transition-colors w-full">
//                     Change Photo
//                   </button>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column - Form */}
//             <div className="md:col-span-2">
//               <form onSubmit={handleSave} className="space-y-6">
//                 {/* Username Block */}
//                 <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
//                   <h3 className="text-xl font-semibold mb-4 flex items-center">
//                     <svg
//                       className="w-5 h-5 mr-2 text-indigo-400"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                       xmlns="http://www.w3.org/2000/svg"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
//                       ></path>
//                     </svg>
//                     Username
//                   </h3>
//                   <div>
//                     <label htmlFor="username" className="sr-only">
//                       Username
//                     </label>
//                     <div className="flex flex-col sm:flex-row gap-3">
//                       <input
//                         type="text"
//                         id="username"
//                         name="username"
//                         value={profileData.username}
//                         onChange={handleChange}
//                         className="flex-grow bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                         placeholder="Username"
//                       />
//                       <button
//                         type="button"
//                         className="bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors"
//                       >
//                         Set Username
//                       </button>
//                     </div>
//                     <p className="text-gray-400 text-sm mt-2">
//                       This is your public username, and address for your
//                       profile: devplex.dev/@{profileData.username || "username"}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Name Block */}
//                 <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
//                   <h3 className="text-xl font-semibold mb-4 flex items-center">
//                     <svg
//                       className="w-5 h-5 mr-2 text-indigo-400"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                       xmlns="http://www.w3.org/2000/svg"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
//                       ></path>
//                     </svg>
//                     Name
//                   </h3>
//                   <div>
//                     <label htmlFor="name" className="block text-gray-300 mb-2">
//                       Display Name
//                     </label>
//                     <input
//                       type="text"
//                       id="name"
//                       name="name"
//                       value={profileData.name}
//                       onChange={handleChange}
//                       className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                       placeholder="Your name"
//                     />
//                   </div>
//                 </div>

//                 {/* Description Block */}
//                 <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
//                   <h3 className="text-xl font-semibold mb-4 flex items-center">
//                     <svg
//                       className="w-5 h-5 mr-2 text-indigo-400"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                       xmlns="http://www.w3.org/2000/svg"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 0L11.828 15H9v-2.828l8.586-8.586z"
//                       ></path>
//                     </svg>
//                     Bio
//                   </h3>
//                   <div>
//                     <label
//                       htmlFor="description"
//                       className="block text-gray-300 mb-2"
//                     >
//                       Description
//                     </label>
//                     <textarea
//                       id="description"
//                       name="description"
//                       value={profileData.description}
//                       onChange={handleChange}
//                       rows="3"
//                       className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                       placeholder="A short bio"
//                     />
//                     <p className="text-gray-400 text-sm mt-2">
//                       Tell others a bit about yourself or your work
//                     </p>
//                   </div>
//                 </div>

//                 {/* Contact Information Block */}
//                 <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
//                   <h3 className="text-xl font-semibold mb-4 flex items-center">
//                     <svg
//                       className="w-5 h-5 mr-2 text-indigo-400"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                       xmlns="http://www.w3.org/2000/svg"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
//                       ></path>
//                     </svg>
//                     Contact Information
//                   </h3>

//                   {/* Email */}
//                   <div className="mb-4">
//                     <label htmlFor="email" className="block text-gray-300 mb-2">
//                       Email
//                     </label>
//                     <input
//                       type="email"
//                       id="email"
//                       name="email"
//                       value={profileData.email}
//                       onChange={handleChange}
//                       className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                       placeholder="your@email.com"
//                     />
//                   </div>

//                   {/* Phone */}
//                   <div>
//                     <label htmlFor="phone" className="block text-gray-300 mb-2">
//                       Phone
//                     </label>
//                     <input
//                       type="tel"
//                       id="phone"
//                       name="phone"
//                       value={profileData.phone}
//                       onChange={handleChange}
//                       className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                       placeholder="Your phone number"
//                     />
//                   </div>
//                 </div>

//                 {/* Notifications Block */}
//                 <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
//                   <h3 className="text-xl font-semibold mb-4 flex items-center">
//                     <svg
//                       className="w-5 h-5 mr-2 text-indigo-400"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                       xmlns="http://www.w3.org/2000/svg"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
//                       ></path>
//                     </svg>
//                     Notifications
//                   </h3>
//                   <div className="bg-gray-900 p-4 rounded-lg">
//                     <div className="flex items-center justify-between">
//                       <div>
//                         <label className="block text-white font-medium mb-1">
//                           Receive notifications?
//                         </label>
//                         <p className="text-gray-400 text-sm">
//                           Updates about system and account changes
//                         </p>
//                       </div>
//                       <div className="flex items-center space-x-4">
//                         <label className="inline-flex items-center">
//                           <input
//                             type="radio"
//                             name="notifications"
//                             checked={profileData.notifications}
//                             onChange={() =>
//                               setProfileData((prev) => ({
//                                 ...prev,
//                                 notifications: true,
//                               }))
//                             }
//                             className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-700"
//                           />
//                           <span className="ml-2">Yes</span>
//                         </label>
//                         <label className="inline-flex items-center">
//                           <input
//                             type="radio"
//                             name="notifications"
//                             checked={!profileData.notifications}
//                             onChange={() =>
//                               setProfileData((prev) => ({
//                                 ...prev,
//                                 notifications: false,
//                               }))
//                             }
//                             className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-700"
//                           />
//                           <span className="ml-2">No</span>
//                         </label>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Save Button */}
//                 <div className="flex justify-end">
//                   <button
//                     type="submit"
//                     className="bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium transition-colors shadow-lg"
//                   >
//                     Save Changes
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </>
//   );
// };

// export default ProfileSettings;
import { useState } from "react";
import Footer from "../components/Footer";
import { useSelector } from "react-redux";

const ProfileSettings = () => {
  const { user, token } = useSelector((state) => state.auth);
  const [profileData, setProfileData] = useState({
    username: "",
    name: user?.name,
    description: "",
    email: user?.email,
    phone: "",
    notifications: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfileData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    console.log("Profile data saved:", profileData);
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          {/* Header */}
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Profile Settings
              </h1>
              <p className="text-gray-300 text-sm sm:text-base">
                Membership:{" "}
                <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent font-semibold">
                  Free
                </span>
              </p>
            </div>
          </div>

          <hr className="border-gray-700 my-4 sm:my-6" />

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mb-6 sm:mb-8 overflow-x-auto pb-1">
            <button className="flex items-center bg-gradient-to-r from-green-500 to-blue-500 text-white px-3 sm:px-4 py-2 rounded-md font-medium text-sm sm:text-base">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                ></path>
              </svg>
              Profile
            </button>
            <button className="flex items-center text-gray-300 px-3 sm:px-4 py-2 rounded-md hover:bg-gray-800 transition-colors font-medium text-sm sm:text-base">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                ></path>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                ></path>
              </svg>
              Account
            </button>
            <button className="flex items-center text-gray-300 px-3 sm:px-4 py-2 rounded-md hover:bg-gray-800 transition-colors font-medium text-sm sm:text-base">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                ></path>
              </svg>
              Billing
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {/* Left Column - Profile Picture */}
            <div className="md:col-span-1">
              <div className="bg-gray-900 border border-gray-600 rounded-xl p-4 sm:p-6 shadow-lg">
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-gray-700 mb-4 border-4 border-indigo-500 shadow-lg">
                    <img
                      src={user?.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-base sm:text-lg font-medium mb-2">
                    Username
                  </p>
                  <button className="bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md transition-colors w-full">
                    Change Photo
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="md:col-span-2">
              <form onSubmit={handleSave} className="space-y-4 sm:space-y-6">
                {/* Username Block */}
                <div className="bg-gray-900 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
                  <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center">
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      ></path>
                    </svg>
                    Username
                  </h3>
                  <div>
                    <label htmlFor="username" className="sr-only">
                      Username
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={profileData.username}
                        onChange={handleChange}
                        className="flex-grow bg-gray-950 border border-gray-600 rounded-lg p-2 sm:p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                        placeholder="Username"
                      />
                      <button
                        type="button"
                        className="bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors text-sm sm:text-base whitespace-nowrap"
                      >
                        Set Username
                      </button>
                    </div>
                    <p className="text-gray-400 text-xs sm:text-sm mt-2">
                      This is your public username, and address for your
                      profile: devplex.dev/@{profileData.username || "username"}
                    </p>
                  </div>
                </div>

                {/* Name Block */}
                <div className="bg-gray-900 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
                  <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center">
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      ></path>
                    </svg>
                    Name
                  </h3>
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-gray-300 mb-1 sm:mb-2 text-sm"
                    >
                      Display Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={profileData.name}
                      onChange={handleChange}
                      className="w-full bg-gray-950 border border-gray-600 rounded-lg p-2 sm:p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="Your name"
                    />
                  </div>
                </div>

                {/* Description Block */}
                <div className="bg-gray-900 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
                  <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center">
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 0L11.828 15H9v-2.828l8.586-8.586z"
                      ></path>
                    </svg>
                    Bio
                  </h3>
                  <div>
                    <label
                      htmlFor="description"
                      className="block text-gray-300 mb-1 sm:mb-2 text-sm"
                    >
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={profileData.description}
                      onChange={handleChange}
                      rows="3"
                      className="w-full bg-gray-950 border border-gray-600 rounded-lg p-2 sm:p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="A short bio"
                    />
                    <p className="text-gray-400 text-xs sm:text-sm mt-2">
                      Tell others a bit about yourself or your work
                    </p>
                  </div>
                </div>

                {/* Contact Information Block */}
                <div className="bg-gray-900 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-700 hover:border-indigo-500 transition-colors">
                  <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center">
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      ></path>
                    </svg>
                    Contact Information
                  </h3>

                  {/* Email */}
                  <div className="mb-4">
                    <label
                      htmlFor="email"
                      className="block text-gray-300 mb-1 sm:mb-2 text-sm"
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleChange}
                      className="w-full bg-gray-950 border border-gray-600 rounded-lg p-2 sm:p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="your@email.com"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-gray-300 mb-1 sm:mb-2 text-sm"
                    >
                      Phone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleChange}
                      className="w-full bg-gray-950 border border-gray-600 rounded-lg p-2 sm:p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="Your phone number"
                    />
                  </div>
                </div>

            

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-green-500 to-blue-500 hover:bg-indigo-700 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg font-medium transition-colors shadow-lg text-sm sm:text-base"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProfileSettings;