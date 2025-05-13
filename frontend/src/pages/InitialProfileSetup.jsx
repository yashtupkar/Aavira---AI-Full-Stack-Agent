// import { useState, useEffect, useRef } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { setUser } from "../../redux/authSlice";
// import { toast } from "react-hot-toast";
// import { motion, AnimatePresence } from "framer-motion";
// import { useNavigate } from "react-router-dom";
// import Loader from "../components/Loader";
// import axios from "axios";
// import { User } from "lucide-react";

// const InitialProfileSetup = () => {
//   const apiURL = import.meta.env.VITE_BASE_URL;
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { user, token } = useSelector((state) => state.auth);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isCompleting, setIsCompleting] = useState(false);
//   const [isAvatarSet, setIsAvatarSet] = useState(false);
//   const [step, setStep] = useState(1);
//   const totalSteps = 3;
//   const [[currentStep, direction], setCurrentStep] = useState([step, 0]);
//   const fileInputRef = useRef(null);

//   // Profile data state
//   const [profileData, setProfileData] = useState({
//     avatar:"",
//     username: "",
//     name: "",
//     bio: "",
//     email: user?.email || "",
//     phone: "",
//   });

//   const fetchUserData = async () => {
//     try {
//       setIsLoading(true);
//       const response = await axios.get(`${apiURL}/auth/user/${user._id}`);
//       const userData = response.data;

//       // Update state with fetched data
//       setProfileData({
//         avatar: userData?.avatar || "",
//         username: userData?.username || "",
//         name: userData?.name || "",
//         bio: userData?.bio || "",
//         email: userData?.email || "",
//         phone: userData?.phone || "",
//       });

//       setIsLoading(false);
//     } catch (error) {
//       console.error("Error fetching user data:", error);
//       toast.error("Failed to load profile data");
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (user?._id) {
//       fetchUserData();
//     }
//   }, [user?._id]);

//   // Sync step changes
//   useEffect(() => {
//     if (currentStep !== step) {
//       setCurrentStep([step, step > currentStep ? 1 : -1]);
//     }
//   }, [step, currentStep]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setProfileData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//   const handleNextStep = () => {
//     if (step < totalSteps) {
//       setStep(step + 1);
//     }
//   };

//   const handlePrevStep = () => {
//     if (step > 1) {
//       setStep(step - 1);
//     }
//   };


//   const handleFileChange = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setIsAvatarSet(false);

//     // 1. Create and set temporary preview URL
//     let previewUrl;
//     try {
//       previewUrl = URL.createObjectURL(file);
//       setProfileData((prev) => ({
//         ...prev,
//         avatar: previewUrl,
//       }));

//       // 2. Prepare and validate file before upload
//       const validTypes = ["image/jpeg", "image/png", "image/webp"];
//       const maxSizeMB = 5;

//       if (!validTypes.includes(file.type)) {
//         throw new Error("Only JPG, PNG, or WEBP images are allowed");
//       }

//       if (file.size > maxSizeMB * 1024 * 1024) {
//         throw new Error(`Image must be smaller than ${maxSizeMB}MB`);
//       }

//       // 3. Upload to Cloudinary
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("upload_preset", "your_upload_preset"); // If using unsigned uploads

//       const response = await axios.post(`${apiURL}/upload`, formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//         withCredentials: true, // For session cookies if needed
//         onUploadProgress: (progressEvent) => {
//           const percent = Math.round(
//             (progressEvent.loaded * 100) / progressEvent.total
//           );
//           console.log(`Upload progress: ${percent}%`);
//         },
//       });

//       const { url, public_id } = response.data;

//       // 4. Update with Cloudinary URL
//       setProfileData((prev) => ({
//         ...prev,
//         avatar: url,
//         avatarPublicId: public_id, // Store for future updates/deletion
//       }));

//       setIsAvatarSet(true);
//       toast.success("Avatar uploaded successfully!");
//     } catch (error) {
//       console.error("Upload error:", error);
//       toast.error(error.message || "Error uploading avatar");

//       // Reset to previous avatar if available
//       setProfileData((prev) => ({
//         ...prev,
//         avatar: prev.originalAvatar || DEFAULT_AVATAR_URL,
//       }));
//     } finally {
//       // Always clean up the preview URL
//       if (previewUrl) URL.revokeObjectURL(previewUrl);
//     }
//   };
//   const handleComplete = async (e) => {
//     e.preventDefault();

//     try {
//       setIsLoading(true);

//       const response = await axios.put(
//         `${apiURL}/auth/update-user/${user._id}`,
//         profileData,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       const updatedUser = response.data || {};
//       console.log(updatedUser);
//       dispatch(
//         setUser({
//           user: { ...user, ...updatedUser, onboarded: true },
//           token,
//         })
//       );

//       toast.success("Profile setup complete!");
//       setIsCompleting(true);

//       setTimeout(() => {
//         navigate("/");
//       }, 2000);
//     } catch (error) {
//       console.error("Error saving profile:", error);
//       const message =
//         error.response?.data?.message ||
//         error.message ||
//         "Failed to complete profile setup.";
//       toast.error(message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         when: "beforeChildren",
//         staggerChildren: 0.1,
//         duration: 0.3,
//       },
//     },
//     exit: { opacity: 0, transition: { duration: 0.2 } },
//   };

//   const itemVariants = {
//     hidden: { y: 20, opacity: 0 },
//     visible: { y: 0, opacity: 1, transition: { duration: 0.4 } },
//   };

//   const slideVariants = {
//     enter: (direction) => ({
//       x: direction > 0 ? 200 : -200,
//       opacity: 0,
//     }),
//     center: {
//       x: 0,
//       opacity: 1,
//       transition: {
//         x: { type: "spring", stiffness: 300, damping: 30 },
//         opacity: { duration: 0.2 },
//       },
//     },
//     exit: (direction) => ({
//       x: direction < 0 ? 200 : -200,
//       opacity: 0,
//       transition: {
//         x: { type: "spring", stiffness: 300, damping: 30 },
//         opacity: { duration: 0.2 },
//       },
//     }),
//   };

//   const buttonVariants = {
//     hover: { scale: 1.05, transition: { duration: 0.2 } },
//     tap: { scale: 0.95 },
//     disabled: { opacity: 0.5 },
//   };

  // const renderProgressBar = () => {
  //   return (
  //     <motion.div
  //       className="w-full mb-8"
  //       initial={{ opacity: 0, y: -20 }}
  //       animate={{ opacity: 1, y: 0 }}
  //       transition={{ duration: 0.5, delay: 0.2 }}
  //     >
  //       <div className="flex justify-between mb-2">
  //         {Array.from({ length: totalSteps }).map((_, index) => (
  //           <motion.div
  //             key={index}
  //             className="flex flex-col items-center"
  //             initial={{ opacity: 0, y: -10 }}
  //             animate={{ opacity: 1, y: 0 }}
  //             transition={{ duration: 0.3, delay: 0.1 * index }}
  //           >
  //             <motion.div
  //               className={`w-10 h-10 rounded-full flex items-center justify-center
  //                 ${
  //                   step > index + 1
  //                     ? "bg-emerald-500 shadow-emerald-500/20"
  //                     : step === index + 1
  //                     ? "bg-indigo-600 shadow-indigo-500/30"
  //                     : "bg-gray-700"
  //                 } shadow-lg`}
  //               initial={{ scale: 0.8 }}
  //               animate={{
  //                 scale: step === index + 1 ? 1.1 : 1,
  //                 transition: {
  //                   type: "spring",
  //                   stiffness: 500,
  //                   damping: 15,
  //                 },
  //               }}
  //             >
  //               {step > index + 1 ? (
  //                 <motion.svg
  //                   className="w-5 h-5 text-white"
  //                   fill="none"
  //                   stroke="currentColor"
  //                   viewBox="0 0 24 24"
  //                   initial={{ pathLength: 0, opacity: 0 }}
  //                   animate={{ pathLength: 1, opacity: 1 }}
  //                   transition={{ duration: 0.5, delay: 0.2 }}
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth="2"
  //                     d="M5 13l4 4L19 7"
  //                   ></path>
  //                 </motion.svg>
  //               ) : (
  //                 <span className="text-white text-sm font-medium">
  //                   {index + 1}
  //                 </span>
  //               )}
  //             </motion.div>
  //             <span className="text-xs text-gray-400 mt-2 font-medium">
  //               {index === 0 ? "Basic Info" : index === 1 ? "Bio" : "Contact"}
  //             </span>
  //           </motion.div>
  //         ))}
  //       </div>
  //       <div className="overflow-hidden h-1.5 mb-4 text-xs flex rounded-full bg-gray-700">
  //         <motion.div
  //           initial={{ width: 0 }}
  //           animate={{ width: `${(step / totalSteps) * 100}%` }}
  //           transition={{ duration: 0.5, ease: "easeInOut" }}
  //           className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-emerald-500 to-indigo-600"
  //         ></motion.div>
  //       </div>
  //     </motion.div>
  //   );
  // };

//   const renderStepContent = () => {
//     switch (step) {
//       case 1:
//         return (
//           <AnimatePresence mode="wait" custom={direction}>
//             <motion.div
//               key="step1"
//               custom={direction}
//               variants={slideVariants}
//               initial="enter"
//               animate="center"
//               exit="exit"
//               className="space-y-3"
//             >
//               <motion.h2
//                 variants={itemVariants}
//                 className="text-2xl font-bold text-white"
//               >
//                 What should we call you ?
//               </motion.h2>
            
//               <div className="space-y-5">
//                 <div className="flex gap-2 items-center mb-2">
//                   <div className="w-16 h-16  rounded-full overflow-hidden  border border-gray-400 shadow-lg">
//                     {isAvatarSet ? (
//                       <img
//                         src={profileData?.avatar || user?.avatar}
//                         className="w-full h-full object-cover rounded-full"
//                         alt="User Avatar"
//                       />
//                     ) : (
//                       <div className="w-16 h-16 flex items-center justify-center rounded-full ">
//                         <User size={22} />
//                       </div>
//                     )}
//                   </div>

//                   <input
//                     type="file"
//                     accept="image/*"
//                     onChange={handleFileChange}
//                     className="hidden"
//                     ref={fileInputRef}
//                   />

//                   <button
//                     onClick={() => fileInputRef.current.click()}
//                     className="bg-gradient-to-r w-fit from-green-500 to-blue-500 hover:bg-indigo-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md transition-colors "
//                   >
//                     Add avatar
//                   </button>
//                 </div>

//                 <motion.div variants={itemVariants}>
//                   <label
//                     htmlFor="username"
//                     className="block text-sm font-medium text-gray-300 mb-2"
//                   >
//                     Username*
//                   </label>
//                   <motion.input
//                     whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
//                     transition={{ duration: 0.2 }}
//                     type="text"
//                     id="username"
//                     name="username"
//                     value={profileData.username}
//                     onChange={handleChange}
//                     className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
//                     placeholder="Choose a unique username"
//                     required
//                   />
//                   <p className="text-gray-500 text-xs mt-2">
//                     This will be your public username: devplex.dev/@
//                     <span className="text-emerald-400">
//                       {profileData.username || "username"}
//                     </span>
//                   </p>
//                 </motion.div>

//                 <motion.div variants={itemVariants}>
//                   <label
//                     htmlFor="name"
//                     className="block text-sm font-medium text-gray-300 mb-2"
//                   >
//                     Full Name*
//                   </label>
//                   <motion.input
//                     whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
//                     transition={{ duration: 0.2 }}
//                     type="text"
//                     id="name"
//                     name="name"
//                     value={profileData.name}
//                     onChange={handleChange}
//                     className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
//                     placeholder="Your full name"
//                     required
//                   />
//                 </motion.div>
//               </div>
//             </motion.div>
//           </AnimatePresence>
//         );
//       case 2:
//         return (
//           <AnimatePresence mode="wait" custom={direction}>
//             <motion.div
//               key="step2"
//               custom={direction}
//               variants={slideVariants}
//               initial="enter"
//               animate="center"
//               exit="exit"
//               className="space-y-6"
//             >
//               <motion.h2
//                 variants={itemVariants}
//                 className="text-2xl font-bold text-white"
//               >
//                 About You
//               </motion.h2>
//               <motion.p variants={itemVariants} className="text-gray-400">
//                 Tell us more about yourself
//               </motion.p>
//               <motion.div variants={itemVariants}>
//                 <label
//                   htmlFor="bio"
//                   className="block text-sm font-medium text-gray-300 mb-2"
//                 >
//                   Bio
//                 </label>
//                 <motion.textarea
//                   whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
//                   transition={{ duration: 0.2 }}
//                   id="bio"
//                   name="bio"
//                   value={profileData.bio}
//                   onChange={handleChange}
//                   rows="5"
//                   className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
//                   placeholder="Tell us about yourself, your skills and expertise..."
//                 />
//                 <p className="text-gray-500 text-xs mt-2">
//                   This will help others learn about you and your work (max 250
//                   characters)
//                 </p>
//               </motion.div>
//             </motion.div>
//           </AnimatePresence>
//         );
//       case 3:
//         return (
//           <AnimatePresence mode="wait" custom={direction}>
//             <motion.div
//               key="step3"
//               custom={direction}
//               variants={slideVariants}
//               initial="enter"
//               animate="center"
//               exit="exit"
//               className="space-y-6"
//             >
//               <motion.h2
//                 variants={itemVariants}
//                 className="text-2xl font-bold text-white"
//               >
//                 Contact Information
//               </motion.h2>
//               <motion.p variants={itemVariants} className="text-gray-400">
//                 How can people reach you?
//               </motion.p>
//               <div className="space-y-5">
//                 <motion.div variants={itemVariants}>
//                   <label
//                     htmlFor="email"
//                     className="block text-sm font-medium text-gray-300 mb-2"
//                   >
//                     Email Address*
//                   </label>
//                   <motion.input
//                     whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
//                     transition={{ duration: 0.2 }}
//                     type="email"
//                     id="email"
//                     name="email"
//                     value={profileData.email}
//                     onChange={handleChange}
//                     className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
//                     placeholder="your@email.com"
//                     required
//                   />
//                 </motion.div>

//                 <motion.div variants={itemVariants}>
//                   <label
//                     htmlFor="phone"
//                     className="block text-sm font-medium text-gray-300 mb-2"
//                   >
//                     Phone Number (optional)
//                   </label>
//                   <motion.input
//                     whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
//                     transition={{ duration: 0.2 }}
//                     type="tel"
//                     id="phone"
//                     name="phone"
//                     value={profileData.phone}
//                     onChange={handleChange}
//                     className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
//                     placeholder="Your phone number"
//                   />
//                   <p className="text-gray-500 text-xs mt-2">
//                     We'll never share your contact information without your
//                     permission
//                   </p>
//                 </motion.div>
//               </div>
//             </motion.div>
//           </AnimatePresence>
//         );
//       default:
//         return null;
//     }
//   };

//   if (isCompleting) {
//     return (
//       <Loader
//         text="Completing Setup"
//         subtext="Taking you to your dashboard..."
//       />
//     );
     
//   }

//   return (
//     <motion.div
//       className="min-h-screen bg-black text-white flex flex-col justify-center p-4"
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       transition={{ duration: 0.5 }}
//     >
//       <motion.div
//         className="max-w-xl mx-auto w-full "
//         variants={containerVariants}
//         initial="hidden"
//         animate="visible"
//         layout
//       >
//         <motion.div className="text-center mb-8" variants={itemVariants}>
//           <motion.h1
//             className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2"
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7, delay: 0.2 }}
//           >
//             Welcome to DevPlex
//           </motion.h1>
//           <motion.p
//             className="text-gray-400"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ duration: 0.5, delay: 0.4 }}
//           >
//             Let's set up your profile to get you started
//           </motion.p>
//         </motion.div>

//         {renderProgressBar()}

//         <motion.div className="mb-8" variants={containerVariants}>
//           {renderStepContent()}
//         </motion.div>

//         <motion.div
//           className="flex justify-between items-center"
//           variants={itemVariants}
//         >
//           <motion.button
//             onClick={handlePrevStep}
//             disabled={step === 1}
//             variants={buttonVariants}
//             whileHover={step !== 1 ? "hover" : "disabled"}
//             whileTap={step !== 1 ? "tap" : "disabled"}
//             className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
//               step === 1
//                 ? "bg-gray-700 cursor-not-allowed opacity-50"
//                 : "bg-gray-700 hover:bg-gray-600 text-gray-300"
//             }`}
//           >
//             Back
//           </motion.button>

//           <motion.div className="text-xs text-gray-500" variants={itemVariants}>
//             Step {step} of {totalSteps}
//           </motion.div>

//           {step < totalSteps ? (
//             <motion.button
//               onClick={handleNextStep}
//               variants={buttonVariants}
//               whileHover="hover"
//               whileTap="tap"
//               className="px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 transition-all duration-200 shadow-lg shadow-indigo-500/20"
//             >
//               Continue
//             </motion.button>
//           ) : (
//             <motion.button
//               onClick={handleComplete}
//               disabled={isLoading}
//               variants={buttonVariants}
//               whileHover={!isLoading ? "hover" : "disabled"}
//               whileTap={!isLoading ? "tap" : "disabled"}
//               className={`px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-90 transition-all duration-200 shadow-lg shadow-emerald-500/20 ${
//                 isLoading ? "opacity-80 cursor-not-allowed" : ""
//               }`}
//             >
//               {isLoading ? (
//                 <span className="flex items-center justify-center">
//                   <motion.svg
//                     className="mr-2 h-4 w-4 text-white"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     animate={{ rotate: 360 }}
//                     transition={{
//                       duration: 1,
//                       repeat: Infinity,
//                       ease: "linear",
//                     }}
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </motion.svg>
//                   Finishing...
//                 </span>
//               ) : (
//                 "Complete Setup"
//               )}
//             </motion.button>
//           )}
//         </motion.div>
//       </motion.div>

//       <motion.div
//         className="mt-6 text-center text-sm text-gray-500 max-w-md mx-auto"
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: 0.8, duration: 0.5 }}
//       >
//         <p>You can update your profile anytime from your account settings</p>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default InitialProfileSetup;

import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../redux/authSlice";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import axios from "axios";
import { User, ChevronLeft, ChevronRight, Check } from "lucide-react";

const InitialProfileSetup = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isAvatarSet, setIsAvatarSet] = useState(false);
  const [step, setStep] = useState(1);
  const totalSteps = 3;
  const [[currentStep, direction], setCurrentStep] = useState([step, 0]);
  const fileInputRef = useRef(null);

  // Profile data state
  const [profileData, setProfileData] = useState({
    avatar: "",
    username: "",
    name: "",
    bio: "",
    email: user?.email || "",
    phone: "",
  });

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${apiURL}/auth/user/${user._id}`);
      const userData = response.data;

      setProfileData({
        avatar: userData?.avatar || "",
        username: userData?.username || "",
        name: userData?.name || "",
        bio: userData?.bio || "",
        email: userData?.email || "",
        phone: userData?.phone || "",
      });

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Failed to load profile data");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchUserData();
    }
  }, [user?._id]);

  // Sync step changes
  useEffect(() => {
    if (currentStep !== step) {
      setCurrentStep([step, step > currentStep ? 1 : -1]);
    }
  }, [step, currentStep]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleNextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsAvatarSet(false);

    try {
      const previewUrl = URL.createObjectURL(file);
      setProfileData((prev) => ({
        ...prev,
        avatar: previewUrl,
      }));

      const validTypes = ["image/jpeg", "image/png", "image/webp"];
      const maxSizeMB = 5;

      if (!validTypes.includes(file.type)) {
        throw new Error("Only JPG, PNG, or WEBP images are allowed");
      }

      if (file.size > maxSizeMB * 1024 * 1024) {
        throw new Error(`Image must be smaller than ${maxSizeMB}MB`);
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "your_upload_preset");

      const response = await axios.post(`${apiURL}/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          console.log(`Upload progress: ${percent}%`);
        },
      });

      const { url, public_id } = response.data;

      setProfileData((prev) => ({
        ...prev,
        avatar: url,
        avatarPublicId: public_id,
      }));

      setIsAvatarSet(true);
      toast.success("Avatar uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.message || "Error uploading avatar");
      setProfileData((prev) => ({
        ...prev,
        avatar: prev.originalAvatar || "",
      }));
    }
  };

  const handleComplete = async (e) => {
    e.preventDefault();

    try {
      setIsLoading(true);

      const response = await axios.put(
        `${apiURL}/auth/update-user/${user._id}`,
        profileData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data || {};
      dispatch(
        setUser({
          user: { ...user, ...updatedUser, onboarded: true },
          token,
        })
      );

      toast.success("Profile setup complete!");
      setIsCompleting(true);

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      console.error("Error saving profile:", error);
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to complete profile setup.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
        duration: 0.3,
      },
    },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.4 } },
  };

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 200 : -200,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      },
    },
    exit: (direction) => ({
      x: direction < 0 ? 200 : -200,
      opacity: 0,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      },
    }),
  };

  const buttonVariants = {
    hover: { scale: 1.05, transition: { duration: 0.2 } },
    tap: { scale: 0.95 },
    disabled: { opacity: 0.5 },
  };

  const renderProgressBar = () => {
    return (
      <motion.div
        className="w-full mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex justify-between mb-2">
          {Array.from({ length: totalSteps }).map((_, index) => (
            <motion.div
              key={index}
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 * index }}
            >
              <motion.div
                className={`w-10 h-10 rounded-full flex items-center justify-center
                  ${
                    step > index + 1
                      ? "bg-emerald-500 shadow-emerald-500/20"
                      : step === index + 1
                      ? "bg-indigo-600 shadow-indigo-500/30"
                      : "bg-gray-700"
                  } shadow-lg`}
                initial={{ scale: 0.8 }}
                animate={{
                  scale: step === index + 1 ? 1.1 : 1,
                  transition: {
                    type: "spring",
                    stiffness: 500,
                    damping: 15,
                  },
                }}
              >
                {step > index + 1 ? (
                  <motion.svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </motion.svg>
                ) : (
                  <span className="text-white text-xs md:text-sm font-medium">
                    {index + 1}
                  </span>
                )}
              </motion.div>
              <span className="text-xs text-gray-400 mt-2 font-medium">
                {index === 0 ? "Basic Info" : index === 1 ? "Bio" : "Contact"}
              </span>
            </motion.div>
          ))}
        </div>
        <div className="overflow-hidden h-1.5 mb-4 text-xs flex rounded-full bg-gray-700">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-emerald-500 to-indigo-600"
          ></motion.div>
        </div>
      </motion.div>
    );
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key="step1"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6 px-2 md:px-4 sm:px-0"
            >
              <motion.h2
                variants={itemVariants}
                className="text-xl md:text-3xl text-center font-bold text-white"
              >
                Let's get to know you
              </motion.h2>

              <div className="space-y-3 md:space-y-6">
                <motion.div
                  variants={itemVariants}
                  className="flex  gap-2 md:gap-4 items-center"
                >
                  <div className="relative group">
                    <div className="w-18 h-18 md:w-24 md:h-24 rounded-full overflow-hidden border-2 border-gray-700 shadow-lg group-hover:border-indigo-500 transition-all duration-300">
                      {profileData.avatar ? (
                        <img
                          src={profileData.avatar}
                          className="w-full h-full object-cover rounded-full"
                          alt="User Avatar"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-800 rounded-full">
                          <User size={32} className="text-gray-500" />
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={() => fileInputRef.current.click()}
                        className="bg-blue-600/90 cursor-pointer text-white p-2 rounded-full shadow-lg hover:bg-gray-500 transition-colors"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    ref={fileInputRef}
                  />

                  <div className="flex-1 w-full">
                    <motion.div variants={itemVariants}>
                      <label
                        htmlFor="username"
                        className="block text-xs md:text-sm font-medium text-gray-300 mb-2"
                      >
                        Username*
                      </label>
                      <motion.input
                        whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
                        transition={{ duration: 0.2 }}
                        type="text"
                        id="username"
                        name="username"
                        value={profileData.username}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border text-sm md:text-base border-gray-700 rounded md:rounded-lg px-2 py-2 md:px-4 md:py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        placeholder="yourusername"
                        required
                      />
                      <p className="text-gray-500 text-xs mt-2">
                        devplex.in/
                        <span className="text-emerald-400 font-medium">
                          {profileData.username || "username"}
                        </span>
                      </p>
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label
                    htmlFor="name"
                    className="block text-xs md:text-sm font-medium text-gray-300 mb-4"
                  >
                    Full Name*
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
                    transition={{ duration: 0.2 }}
                    type="text"
                    id="name"
                    name="name"
                    value={profileData.name}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border text-sm md:text-base border-gray-700 rounded md:rounded-lg px-2 py-2 md:px-4 md:py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    placeholder="John Doe"
                    required
                  />
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        );
      case 2:
        return (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key="step2"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6 px-4 sm:px-0"
            >
              <motion.h2
                variants={itemVariants}
                className="text-2xl md:text-3xl font-bold text-white"
              >
                Tell us about yourself ?
              </motion.h2>

              <motion.div variants={itemVariants} className="space-y-6">
                <div>
                  <label
                    htmlFor="bio"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    Bio
                  </label>
                  <motion.textarea
                    whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
                    transition={{ duration: 0.2 }}
                    id="bio"
                    name="bio"
                    value={profileData.bio}
                    onChange={handleChange}
                    rows="5"
                    maxLength="250"
                    className="w-full bg-gray-800 border text-sm md:text-base border-gray-700 rounded md:rounded-lg px-2 py-2 md:px-4 md:py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    placeholder="I'm a software engineer passionate about building intuitive user experiences..."
                  />
                  <div className="flex justify-between mt-1">
                    <p className="text-gray-500 text-xs">Max 250 characters</p>
                    <p className="text-gray-400 text-xs">
                      {profileData.bio.length}/250
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        );
      case 3:
        return (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key="step3"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6 px-4 sm:px-0"
            >
              <motion.h2
                variants={itemVariants}
                className="text-2xl md:text-3xl font-bold text-white"
              >
                Contact Information
              </motion.h2>

              <motion.div variants={itemVariants} className="space-y-6">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs md:text-sm font-medium text-gray-300 mb-2"
                  >
                    Email Address*
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
                    transition={{ duration: 0.2 }}
                    type="email"
                    id="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border text-sm md:text-base border-gray-700 rounded md:rounded-lg px-2 py-2 md:px-4 md:py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs md:text-sm font-medium text-gray-300 mb-2"
                  >
                    Phone Number (optional)
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01, borderColor: "#6366f1" }}
                    transition={{ duration: 0.2 }}
                    type="tel"
                    id="phone"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border text-sm md:text-base border-gray-700 rounded md:rounded-lg px-2 py-2 md:px-4 md:py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    placeholder="+1 (123) 456-7890"
                  />
                  <p className="text-gray-500 text-xs mt-2">
                    For account recovery and important notifications
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        );
      default:
        return null;
    }
  };

  if (isCompleting) {
    return (
      <Loader
        text="Completing Setup"
        subtext="Taking you to your dashboard..."
      />
    );
  }

  return (
    <motion.div
      className=" min-h-screen fixed top-0 left-0 w-full bg-black text-white flex flex-col justify-center "
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute top-0 left-0 w-full flex items-center border-b border-gray-600 px-4 py-2">
        
        <img
          src="/assets/logo.png"
          alt="Devplex AI Logo"
          className="h-10 w-auto group-hover:scale-110 transition-transform duration-300"
        /> 
        <h1 className="text-xl">Devplex</h1>
      </div>
      <motion.div
        className="max-w-lg mt-4 mx-auto w-full overflow-hidden p-2 sm:p-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        layout
      >
        <motion.div
          className="text-center flex flex-col items-center mb-8"
          variants={itemVariants}
        >
          <img
            src="/assets/logo.png"
            alt="Devplex AI Logo"
            className="h-14 mb-4 w-auto self-center group-hover:scale-110 transition-transform duration-300"
          />
          {/* <motion.h1
            className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-3"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Welcome to DevPlex
          </motion.h1> */}
          <motion.p
            className="text-gray-400 text-sm sm:text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Let's set up your profile to get you started
          </motion.p>
        </motion.div>

        {renderProgressBar()}

        <motion.div className="mb-4 md:mb-8 p-2 sm:p-4 bg-gray-950 border border-gray-800 rounded-xl" variants={containerVariants}>
          {renderStepContent()}
        </motion.div>

        <motion.div
          className="flex justify-between items-center border-t border-gray-800 pt-6"
          variants={itemVariants}
        >
          <motion.button
            onClick={handlePrevStep}
            disabled={step === 1}
            variants={buttonVariants}
            whileHover={step !== 1 ? "hover" : "disabled"}
            whileTap={step !== 1 ? "tap" : "disabled"}
            className={`flex items-center px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              step === 1
                ? "bg-gray-800 cursor-not-allowed opacity-50"
                : "bg-gray-800 hover:bg-gray-700 text-gray-300"
            }`}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </motion.button>

          <motion.div
            className="text-xs text-gray-500 hidden sm:block"
            variants={itemVariants}
          >
            Step {step} of {totalSteps}
          </motion.div>

          {step < totalSteps ? (
            <motion.button
              onClick={handleNextStep}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              className="flex items-center px-6 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 transition-all duration-200 shadow-lg shadow-indigo-500/20"
            >
              Continue
              <ChevronRight className="w-4 h-4 ml-1" />
            </motion.button>
          ) : (
            <motion.button
              onClick={handleComplete}
              disabled={isLoading}
              variants={buttonVariants}
              whileHover={!isLoading ? "hover" : "disabled"}
              whileTap={!isLoading ? "tap" : "disabled"}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 transition-all duration-200 shadow-lg shadow-emerald-500/20 ${
                isLoading ? "opacity-80 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <motion.svg
                    className="mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </motion.svg>
                  Finishing...
                </span>
              ) : (
                "Complete Setup"
              )}
            </motion.button>
          )}
        </motion.div>

      
      </motion.div>
    </motion.div>
  );
};

export default InitialProfileSetup;