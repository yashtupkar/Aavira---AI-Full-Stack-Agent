// import React, { useState, useEffect, useRef } from "react";
// import { motion, AnimatePresence, useAnimation } from "framer-motion";

// const testimonials = [

//   {
//     content:
//       "Creative geniuses who listen, understand, and craft captivating visuals - an agency that truly understands our needs.",
//     author: "Gabrielle Williams",
//     role: "Product Manager",
//     avatar: "/assets/avatar4.png",
//   },
//   {
//     content:
//       "A refreshing and imaginative agency that consistently delivers exceptional results - highly recommended for any project.",
//     author: "Victoria Thompson",
//     role: "Tech Lead",
//     avatar: "/assets/avatar3.png",
//   },
//   {
//     content:
//       "Their team's artistic flair and strategic approach resulted in remarkable campaigns - a reliable creative partner.",
//     author: "John Peter",
//     role: "CEO",
//     avatar: "/assets/avatar2.png",
//   },
//   {
//     content:
//       "From concept to execution, their creativity knows no bounds - a game-changer for our brand's success.",
//     author: "Natalie Martinez",
//     role: "Startup Founder",
//     avatar: "/assets/avatar1.png",
//   },
// ];

// function Testimonials() {
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [autoplay, setAutoplay] = useState(true);
//   const [dragStartX, setDragStartX] = useState(0);
//   const [isDragging, setIsDragging] = useState(false);
//   const sliderRef = useRef(null);
//   const controls = useAnimation();

//   // Auto-rotate testimonials
//   useEffect(() => {
//     if (!autoplay) return;
    
//     const interval = setInterval(() => {
//       setActiveIndex((prev) => (prev + 1) % testimonials.length);
//     }, 5000);
    
//     return () => clearInterval(interval);
//   }, [autoplay]);

//   // Handle drag start
//   const handleDragStart = (e) => {
//     setIsDragging(true);
//     setDragStartX(e.clientX || (e.touches && e.touches[0].clientX) || 0);
//     setAutoplay(false);
//   };

//   // Handle drag end
//   const handleDragEnd = (e) => {
//     if (!isDragging) return;
    
//     const dragEndX = e.clientX || (e.changedTouches && e.changedTouches[0].clientX) || 0;
//     const diff = dragEndX - dragStartX;
    
//     if (Math.abs(diff) > 100) { // Threshold for swipe
//       if (diff > 0) {
//         // Swipe right, go to previous
//         setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
//       } else {
//         // Swipe left, go to next
//         setActiveIndex((prev) => (prev + 1) % testimonials.length);
//       }
//     }
    
//     setIsDragging(false);
//   };

//   // Handle next/previous
//   const goToNext = () => {
//     setActiveIndex((prev) => (prev + 1) % testimonials.length);
//     setAutoplay(false);
//   };
  
//   const goToPrevious = () => {
//     setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
//     setAutoplay(false);
//   };

//   // Card variants for animations
//   const cardVariants = {
//     hidden: { opacity: 0, y: 20 },
//     visible: { opacity: 1, y: 0 },
//     exit: { opacity: 0, y: -20 }
//   };

//   return (
//     <div className="h-fit min-h-screen bg-black  bg-cover bg-center bg-no-repeat text-white py-16 md:py-24 px-4 md:px-8 overflow-hidden relative">
//       {/* Gradient overlay */}

//       <div className="max-w-7xl mx-auto flex flex-col items-center relative z-10">
//         {/* Header section with modern styling */}
//         <div className="text-center mb-12 md:mb-20">
//           <motion.div
//             initial={{ scale: 0.9 }}
//             whileInView={{ scale: 1 }}
//             transition={{ duration: 0.5 }}
//             viewport={{ once: true }}
//             className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-sm"
//           >
//             <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
//               Testimonials
//             </span>
//           </motion.div>
//           <motion.h1
//             className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent"
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7 }}
//           >
//             Developer Love's Devplex
//           </motion.h1>

//           <motion.p
//             className="text-gray-400 text-lg md:text-xl max-w-xl mx-auto"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ duration: 0.7, delay: 0.3 }}
//           >
//             See what developers say about our ecosystem
//           </motion.p>
//         </div>

//         {/* Main featured testimonial with slider functionality */}
//         <div className="w-full max-w-4xl mx-auto mb-16 relative">
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={activeIndex}
//               className="bg-gradient-to-br from-pink-200/40 to-gray-900/70 backdrop-blur-xl rounded-3xl p-8 md:p-12  shadow-xl"
//               variants={cardVariants}
//               initial="hidden"
//               animate="visible"
//               exit="exit"
//               transition={{ duration: 0.5 }}
//               ref={sliderRef}
//               onMouseDown={handleDragStart}
//               onMouseUp={handleDragEnd}
//               onMouseLeave={(e) => isDragging && handleDragEnd(e)}
//               onMouseMove={(e) => isDragging && e.preventDefault()}
//               onTouchStart={handleDragStart}
//               onTouchEnd={handleDragEnd}
//               style={{ touchAction: "pan-y" }}
//             >
//               <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
//                 <div className="flex-shrink-0 mx-auto md:mx-0">
//                   <div className="relative">
//                     <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-indigo-500/30 shadow-lg shadow-indigo-500/20">
//                       <img
//                         src={testimonials[activeIndex].avatar}
//                         alt={testimonials[activeIndex].author}
//                         className="w-full h-full object-cover"
//                       />
//                     </div>
//                     <div className="absolute -bottom-2 -right-2 w-8 h-8 md:w-10 md:h-10 bg-indigo-500 rounded-full flex items-center justify-center">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className="h-4 w-4 md:h-5 md:w-5 text-white"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M7 11l2-2m0 0l4-4m-4 4l-4-4m8 4l4 4m-4-4l4-4"
//                         />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="flex-grow text-center md:text-left">
//                   <blockquote>
//                     <p className="text-white text-lg md:text-2xl mb-4 md:mb-6 leading-relaxed font-light italic">
//                       "{testimonials[activeIndex].content}"
//                     </p>
//                     <div className="mt-6">
//                       <p className="text-white font-semibold text-lg md:text-xl">
//                         {testimonials[activeIndex].author}
//                       </p>
//                       <p className="text-gray-200 text-sm md:text-base">
//                         {testimonials[activeIndex].role}
//                       </p>
//                     </div>
//                   </blockquote>
//                 </div>
//               </div>
//             </motion.div>
//           </AnimatePresence>

//           {/* Slider navigation arrows */}
//           <button
//             onClick={goToPrevious}
//             className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 md:-translate-x-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-800/70 backdrop-blur-md border border-gray-700/50 shadow-lg flex items-center justify-center text-white hover:bg-indigo-600/80 transition-all duration-300 z-10"
//             aria-label="Previous testimonial"
//           >
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               className="h-5 w-5"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M15 19l-7-7 7-7"
//               />
//             </svg>
//           </button>

//           <button
//             onClick={goToNext}
//             className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 md:translate-x-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-800/70 backdrop-blur-md border border-gray-700/50 shadow-lg flex items-center justify-center text-white hover:bg-indigo-600/80 transition-all duration-300 z-10"
//             aria-label="Next testimonial"
//           >
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               className="h-5 w-5"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M9 5l7 7-7 7"
//               />
//             </svg>
//           </button>

//           {/* Swipe instruction indicator */}
//           <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-8 flex items-center gap-2 text-gray-400 text-sm md:text-base opacity-70">
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               className="h-4 w-4"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
//               />
//             </svg>
//             <span className="hidden md:inline">Swipe or use arrows</span>
//             <span className="inline md:hidden">Swipe</span>
//           </div>
//         </div>

//         {/* Testimonial navigation with slider */}
//         <div className="w-full max-w-34 mx-auto mb-12 px-4">
//           <div className="flex justify-between mt-4">
//             {testimonials.map((_, index) => (
//               <button
//                 key={index}
//                 onClick={() => {
//                   setActiveIndex(index);
//                   setAutoplay(false);
//                 }}
//                 className={`w-3 h-3 rounded-full transition-all duration-300 ${
//                   activeIndex === index
//                     ? "bg-indigo-500 scale-125"
//                     : "bg-gray-600 hover:bg-gray-500"
//                 }`}
//                 aria-label={`View testimonial ${index + 1}`}
//               />
//             ))}
//           </div>
//         </div>

//         {/* Grid view of other testimonials */}
//         <motion.div
//           className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-7xl"
//           initial="hidden"
//           animate="visible"
//           variants={{
//             visible: {
//               transition: {
//                 staggerChildren: 0.1,
//               },
//             },
//           }}
//         >
//           {testimonials.map(
//             (testimonial, index) =>
//               index !== activeIndex && (
//                 <motion.div
//                   key={index}
//                   className="bg-gradient-to-br from-purple-500/30 to-gray-900/60 backdrop-blur-md rounded-2xl p-6 border border-gray-700/20 shadow-lg cursor-pointer hover:border-indigo-500/30 transition-all duration-300"
//                   whileHover={{ y: -5, scale: 1.02 }}
//                   onClick={() => {
//                     setActiveIndex(index);
//                     setAutoplay(false);
//                   }}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   transition={{ duration: 0.5, delay: 0.1 * index }}
//                 >
//                   <div className="flex gap-3 items-center mb-4">
//                     <img
//                       src={testimonial.avatar}
//                       alt={testimonial.author}
//                       className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/30"
//                     />
//                     <div>
//                       <p className="text-white font-medium text-sm">
//                         {testimonial.author}
//                       </p>
//                       <p className="text-indigo-300/80 text-xs">
//                         {testimonial.role}
//                       </p>
//                     </div>
//                   </div>
//                   <p className="text-gray-300 text-sm line-clamp-3">
//                     "{testimonial.content}"
//                   </p>
//                 </motion.div>
//               )
//           )}
//         </motion.div>

//         {/* Auto-rotate control */}
//         <div className="mt-10 flex items-center gap-4">
//           <button
//             onClick={() => setAutoplay(!autoplay)}
//             className={`px-4 py-2 rounded-full flex items-center gap-2 transition-all duration-300 ${
//               autoplay
//                 ? "bg-indigo-600 text-white"
//                 : "bg-gray-800 text-gray-300"
//             }`}
//           >
//             {autoplay ? (
//               <>
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-4 w-4"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                   />
//                 </svg>
//                 <span>Pause</span>
//               </>
//             ) : (
//               <>
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-4 w-4"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
//                   />
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                   />
//                 </svg>
//                 <span>Auto-play</span>
//               </>
//             )}
//           </button>

//           <div className="text-gray-400 text-sm flex items-center">
//             <span className="font-medium">{activeIndex + 1}</span>
//             <span className="mx-1">/</span>
//             <span>{testimonials.length}</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Testimonials;
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

const testimonials = [
  {
    content:
      "Creative geniuses who listen, understand, and craft captivating visuals - an agency that truly understands our needs.",
    author: "Gabrielle Williams",
    role: "Product Manager",
    avatar: "/assets/avatar4.png",
  },
  {
    content:
      "A refreshing and imaginative agency that consistently delivers exceptional results - highly recommended for any project.",
    author: "Victoria Thompson",
    role: "Tech Lead",
    avatar: "/assets/avatar3.png",
  },
  {
    content:
      "Their team's artistic flair and strategic approach resulted in remarkable campaigns - a reliable creative partner.",
    author: "John Peter",
    role: "CEO",
    avatar: "/assets/avatar2.png",
  },
  {
    content:
      "From concept to execution, their creativity knows no bounds - a game-changer for our brand's success.",
    author: "Natalie Martinez",
    role: "Startup Founder",
    avatar: "/assets/avatar1.png",
  },
];

function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [dragStartX, setDragStartX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);
  const controls = useAnimation();

  // Auto-rotate testimonials
  useEffect(() => {
    if (!autoplay) return;
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [autoplay]);

  // Handle drag start
  const handleDragStart = (e) => {
    setIsDragging(true);
    setDragStartX(e.clientX || (e.touches && e.touches[0].clientX) || 0);
    setAutoplay(false);
  };

  // Handle drag end
  const handleDragEnd = (e) => {
    if (!isDragging) return;
    
    const dragEndX = e.clientX || (e.changedTouches && e.changedTouches[0].clientX) || 0;
    const diff = dragEndX - dragStartX;
    
    if (Math.abs(diff) > 100) { // Threshold for swipe
      if (diff > 0) {
        // Swipe right, go to previous
        setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
      } else {
        // Swipe left, go to next
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
      }
    }
    
    setIsDragging(false);
  };

  // Handle next/previous
  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
    setAutoplay(false);
  };
  
  const goToPrevious = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setAutoplay(false);
  };

  // Card variants for animations
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };

  return (
    <div className="h-fit min-h-screen bg-white dark:bg-black bg-cover bg-center bg-no-repeat text-gray-900 dark:text-white py-16 md:py-24 px-4 md:px-8 overflow-hidden relative">
      <div className="max-w-7xl mx-auto flex flex-col items-center relative z-10">
        {/* Header section with modern styling */}
        <div className="text-center mb-12 md:mb-20">
          <motion.div
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 dark:bg-white/5 border border-gray-200 dark:border-white/10 mb-6 backdrop-blur-sm"
          >
            <span className="text-sm font-medium bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
              Testimonials
            </span>
          </motion.div>
          <motion.h1
            className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            Developer Love's Devplex
          </motion.h1>

          <motion.p
            className="text-gray-600 dark:text-gray-400 text-lg md:text-xl max-w-xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            See what developers say about our ecosystem
          </motion.p>
        </div>

        {/* Main featured testimonial with slider functionality */}
        <div className="w-full max-w-4xl mx-auto mb-16 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              className="bg-gradient-to-br from-pink-100/70 to-gray-100/90 dark:from-pink-200/40 dark:to-gray-900/70 backdrop-blur-xl rounded-3xl p-8 md:p-12 shadow-xl"
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.5 }}
              ref={sliderRef}
              onMouseDown={handleDragStart}
              onMouseUp={handleDragEnd}
              onMouseLeave={(e) => isDragging && handleDragEnd(e)}
              onMouseMove={(e) => isDragging && e.preventDefault()}
              onTouchStart={handleDragStart}
              onTouchEnd={handleDragEnd}
              style={{ touchAction: "pan-y" }}
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
                <div className="flex-shrink-0 mx-auto md:mx-0">
                  <div className="relative">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-indigo-500/30 shadow-lg shadow-indigo-500/20">
                      <img
                        src={testimonials[activeIndex].avatar}
                        alt={testimonials[activeIndex].author}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 md:w-10 md:h-10 bg-indigo-500 rounded-full flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 md:h-5 md:w-5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 11l2-2m0 0l4-4m-4 4l-4-4m8 4l4 4m-4-4l4-4"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="flex-grow text-center md:text-left">
                  <blockquote>
                    <p className="text-gray-800 dark:text-white text-lg md:text-2xl mb-4 md:mb-6 leading-relaxed font-light italic">
                      "{testimonials[activeIndex].content}"
                    </p>
                    <div className="mt-6">
                      <p className="text-gray-900 dark:text-white font-semibold text-lg md:text-xl">
                        {testimonials[activeIndex].author}
                      </p>
                      <p className="text-gray-600 dark:text-gray-200 text-sm md:text-base">
                        {testimonials[activeIndex].role}
                      </p>
                    </div>
                  </blockquote>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Slider navigation arrows */}
          <button
            onClick={goToPrevious}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 md:-translate-x-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-gray-300 dark:border-gray-700/50 shadow-lg flex items-center justify-center text-gray-800 dark:text-white hover:bg-indigo-500/80 dark:hover:bg-indigo-600/80 transition-all duration-300 z-10"
            aria-label="Previous testimonial"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={goToNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 md:translate-x-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-gray-300 dark:border-gray-700/50 shadow-lg flex items-center justify-center text-gray-800 dark:text-white hover:bg-indigo-500/80 dark:hover:bg-indigo-600/80 transition-all duration-300 z-10"
            aria-label="Next testimonial"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Swipe instruction indicator */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-8 flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm md:text-base opacity-70">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              />
            </svg>
            <span className="hidden md:inline">Swipe or use arrows</span>
            <span className="inline md:hidden">Swipe</span>
          </div>
        </div>

        {/* Testimonial navigation with slider */}
        <div className="w-full max-w-34 mx-auto mb-12 px-4">
          <div className="flex justify-between mt-4">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setActiveIndex(index);
                  setAutoplay(false);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  activeIndex === index
                    ? "bg-indigo-500 scale-125"
                    : "bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500"
                }`}
                aria-label={`View testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Grid view of other testimonials */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-7xl"
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.1,
              },
            },
          }}
        >
          {testimonials.map(
            (testimonial, index) =>
              index !== activeIndex && (
                <motion.div
                  key={index}
                  className="bg-gradient-to-br from-purple-100/50 to-gray-100/80 dark:from-purple-500/30 dark:to-gray-900/60 backdrop-blur-md rounded-2xl p-6 border border-gray-300 dark:border-gray-700/20 shadow-lg cursor-pointer hover:border-indigo-500/30 transition-all duration-300"
                  whileHover={{ y: -5, scale: 1.02 }}
                  onClick={() => {
                    setActiveIndex(index);
                    setAutoplay(false);
                  }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                >
                  <div className="flex gap-3 items-center mb-4">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.author}
                      className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/30"
                    />
                    <div>
                      <p className="text-gray-800 dark:text-white font-medium text-sm">
                        {testimonial.author}
                      </p>
                      <p className="text-indigo-500/80 dark:text-indigo-300/80 text-xs">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3">
                    "{testimonial.content}"
                  </p>
                </motion.div>
              )
          )}
        </motion.div>

        {/* Auto-rotate control */}
        <div className="mt-10 flex items-center gap-4">
          <button
            onClick={() => setAutoplay(!autoplay)}
            className={`px-4 py-2 rounded-full flex items-center gap-2 transition-all duration-300 ${
              autoplay
                ? "bg-indigo-600 text-white"
                : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
            }`}
          >
            {autoplay ? (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Pause</span>
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Auto-play</span>
              </>
            )}
          </button>

          <div className="text-gray-500 dark:text-gray-400 text-sm flex items-center">
            <span className="font-medium">{activeIndex + 1}</span>
            <span className="mx-1">/</span>
            <span>{testimonials.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Testimonials;