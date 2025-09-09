import React from "react";
import { useNavigate } from "react-router-dom";

export default function CTAButton() {
 const navigate = useNavigate();

    return (
      <div className="w-full bg-white dark:bg-black ">
        <div className="w-full md:max-w-4xl lg:max-w-5xl mx-auto p-4  ">
          <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-400 rounded-3xl shadow-2xl">
            {/* Decorative circles */}
            <div className="absolute top-1/2 right-0 w-30 h-30 rounded-full bg-gradient-to-br from-white/80 to-transparent transform translate-x-16 -translate-y-1/2"></div>{" "}
            <div className="absolute top-1/2 right-0 w-50 h-50 rounded-full bg-gradient-to-br from-white/60 to-transparent transform translate-x-16 -translate-y-1/2"></div>{" "}
            <div className="absolute top-1/2 right-0 w-70 h-70 rounded-full bg-gradient-to-br from-white/40 to-transparent transform translate-x-16 -translate-y-1/2"></div>{" "}
            <div className="absolute top-1/2 right-0 w-86 h-86 rounded-full bg-gradient-to-br from-white/20 to-transparent transform translate-x-16 -translate-y-1/2"></div>{" "}
            <div className="absolute top-1/2 right-0 w-96 h-96 rounded-full bg-gradient-to-br from-white/10 to-transparent transform translate-x-16 -translate-y-1/2"></div>{" "}
            {/* Content */}
            <div className="relative z-10 px-8 py-12 md:px-12 md:py-8">
              <div className="max-w-2xl">
                <h1 className="text-3xl md:text-4xl  font-bold text-white mb-4 md:mb-6 leading-tight">
                  Questions? We Have Answers.
                </h1>

                <p className="text-sm md:text-lg  text-white/90 mb-8  leading-relaxed max-w-xl">
                  Speak with our team and discover the perfect plan to bring
                  your idea to life. No commitment, just conversation.
                </p>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
                  <button
                    onClick={() => navigate("/contact")}
                    className="group relative inline-flex items-center justify-between px-8 py-4 bg-black hover:bg-gray-900 rounded-full text-white font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl min-w-[200px]"
                  >
                    <span>Contact Now</span>
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center ml-4 group-hover:bg-indigo-100 transition-colors duration-300">
                      <svg
                        className="w-3 h-3 text-black"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-32 h-32 md:w-48 md:h-48 rounded-full bg-gradient-to-tr from-white/5 to-transparent transform -translate-x-16 translate-y-16"></div>
          </div>
        </div>
      </div>
    );
}


// import React from "react";

// const CTAButton = () => {
//   const handleBookDiscovery = () => {
//     alert("Booking a discovery call...");
//   };

//   const handleTestSamples = () => {
//     alert("Testing your samples...");
//   };

//   return (
//     <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
//       <div className="w-full max-w-6xl">
//         <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-400 rounded-3xl shadow-2xl">
//           {/* Decorative circles - centered horizontally with more rings */}
//           <div className="absolute top-1/2 right-0
//            transform -translate-x-1/2 -translate-y-1/2">
//             <div className="relative w-96 h-96">
//               {/* Large outer rings */}
//               <div className="absolute top-1/2 right-0
//                w-96 h-96 rounded-full bg-gradient-to-br from-white/5 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>
//               <div className="absolute top-1/2 right-0
//                w-80 h-80 rounded-full bg-gradient-to-br from-white/10 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>
//               <div className="absolute top-1/2 right-0
//                w-64 h-64 rounded-full bg-gradient-to-br from-white/15 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>

//               {/* Medium rings */}
//               <div className="absolute top-1/2 right-0
//                w-56 h-56 rounded-full bg-gradient-to-br from-white/20 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>
//               <div className="absolute top-1/2 right-0
//                w-48 h-48 rounded-full bg-gradient-to-br from-white/25 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>

//               {/* Inner rings */}
//               <div className="absolute top-1/2 right-0
//                w-40 h-40 rounded-full bg-gradient-to-br from-white/30 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>
//               <div className="absolute top-1/2 right-0
//                w-32 h-32 rounded-full bg-gradient-to-br from-white/35 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>
//               <div className="absolute top-1/2 right-0
//                w-24 h-24 rounded-full bg-gradient-to-br from-white/40 to-transparent transform -translate-x-1/2 -translate-y-1/2"></div>
//             </div>
//           </div>

//           {/* Content */}
//           <div className="relative z-10 px-8 py-12 md:px-12 md:py-16 lg:px-16 lg:py-20">
//             <div className="max-w-2xl mx-auto text-center">
//               <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-4 md:mb-6 leading-tight">
//                 Let's Get In Touch.
//               </h1>

//               <p className="text-lg md:text-xl lg:text-2xl text-white/90 mb-8 md:mb-10 lg:mb-12 leading-relaxed">
//                 Your laboratory instruments should serve you, not the other way
//                 around. We're happy to help you.
//               </p>

//               {/* Buttons */}
//               <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center">
//                 <button
//                   onClick={handleBookDiscovery}
//                   className="group relative inline-flex items-center justify-between px-8 py-4 bg-white hover:bg-gray-100 rounded-full text-gray-900 font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl min-w-[200px]"
//                 >
//                   <span>Book a discovery call</span>
//                   <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center ml-4 group-hover:bg-indigo-700 transition-colors duration-300">
//                     <svg
//                       className="w-3 h-3 text-white"
//                       fill="currentColor"
//                       viewBox="0 0 20 20"
//                     >
//                       <path
//                         fillRule="evenodd"
//                         d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
//                         clipRule="evenodd"
//                       />
//                     </svg>
//                   </div>
//                 </button>

//                 <button
//                   onClick={handleTestSamples}
//                   className="group relative inline-flex items-center justify-between px-8 py-4 bg-white hover:bg-gray-100 rounded-full text-gray-900 font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl min-w-[200px]"
//                 >
//                   <span>Test Your Samples</span>
//                   <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center ml-4 group-hover:bg-indigo-700 transition-colors duration-300">
//                     <svg
//                       className="w-3 h-3 text-white"
//                       fill="currentColor"
//                       viewBox="0 0 20 20"
//                     >
//                       <path
//                         fillRule="evenodd"
//                         d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
//                         clipRule="evenodd"
//                       />
//                     </svg>
//                   </div>
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* Additional decorative elements */}
//           <div className="absolute bottom-0 left-0 w-32 h-32 md:w-48 md:h-48 rounded-full bg-gradient-to-tr from-white/5 to-transparent transform -translate-x-16 translate-y-16"></div>
//           <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-bl from-white/5 to-transparent transform translate-x-12 -translate-y-12"></div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CTAButton;