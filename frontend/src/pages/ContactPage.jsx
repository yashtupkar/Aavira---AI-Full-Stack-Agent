// import { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Helmet } from "react-helmet";


// import { Clock, Mail, MapPin } from "lucide-react";
// import Layout from "../layout/layout";
// import Footer from "../components/globalComponents/Footer";
// import axios from "axios";

// const ContactForm = () => {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     subject: "",
//     message: "",
//   });

//   const apiURL = import.meta.env.VITE_BASE_URL;

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [submitMessage, setSubmitMessage] = useState("");
//   const [activeField, setActiveField] = useState(null);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//    const handleSubmit = async (e) => {
//      e.preventDefault();
//      setIsSubmitting(true);

//      try {
//        const response = await axios.post(
//          `${apiURL}/api/contact`,
//          formData,
//          {
//            headers: {
//              "Content-Type": "application/json",
//            },
//          }
//        );

//        if (response.data.success) {
//          setSubmitMessage(
//            "Message sent successfully! We'll get back to you soon."
//          );
//          setFormData({
//            name: "",
//            email: "",
//            phone: "",
//            subject: "",
//            message: "",
//          });
//        } else {
//          setSubmitMessage(
//            response.data.error || "Submission failed. Please try again."
//          );
//        }
//      } catch (error) {
//        console.error("Submission Error:", error);

//        // Enhanced error handling with axios
//        if (error.response) {
//          setSubmitMessage(
//            error.response.data.error || "Server error occurred."
//          );
//        } else if (error.request) {
//          setSubmitMessage("Network error. Please check your connection.");
//        } else {
//          setSubmitMessage("An error occurred. Please try again later.");
//        }
//      } finally {
//        setIsSubmitting(false);
//        setTimeout(() => setSubmitMessage(""), 5000);
//      }
//    };

//   // Floating particles effect
//   useEffect(() => {
//     const particles = [];
//     const colors = [
//       "rgba(99, 102, 241, 0.2)",
//       "rgba(99, 102, 241, 0.1)",
//       "rgba(165, 180, 252, 0.1)",
//     ];

//     class Particle {
//       constructor() {
//         this.x = Math.random() * window.innerWidth;
//         this.y = Math.random() * window.innerHeight;
//         this.size = Math.random() * 3 + 1;
//         this.speedX = Math.random() * 1 - 0.5;
//         this.speedY = Math.random() * 1 - 0.5;
//         this.color = colors[Math.floor(Math.random() * colors.length)];
//       }

//       update() {
//         this.x += this.speedX;
//         this.y += this.speedY;
//         if (this.x > window.innerWidth || this.x < 0) this.speedX *= -1;
//         if (this.y > window.innerHeight || this.y < 0) this.speedY *= -1;
//       }

//       draw(ctx) {
//         ctx.fillStyle = this.color;
//         ctx.beginPath();
//         ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
//         ctx.fill();
//       }
//     }

//     const canvas = document.createElement("canvas");
//     canvas.style.position = "fixed";
//     canvas.style.top = "0";
//     canvas.style.left = "0";
//     canvas.style.width = "100%";
//     canvas.style.height = "100%";
//     canvas.style.pointerEvents = "none";
//     canvas.style.zIndex = "-10";
//     document.body.appendChild(canvas);

//     const ctx = canvas.getContext("2d");
//     canvas.width = window.innerWidth;
//     canvas.height = window.innerHeight;

//     for (let i = 0; i < 50; i++) {
//       particles.push(new Particle());
//     }

//     const animate = () => {
//       ctx.clearRect(0, 0, canvas.width, canvas.height);
//       particles.forEach((particle) => {
//         particle.update();
//         particle.draw(ctx);
//       });
//       requestAnimationFrame(animate);
//     };

//     animate();

//     const handleResize = () => {
//       canvas.width = window.innerWidth;
//       canvas.height = window.innerHeight;
//     };

//     window.addEventListener("resize", handleResize);

//     return () => {
//       window.removeEventListener("resize", handleResize);
//       document.body.removeChild(canvas);
//     };
//   }, []);



//   return (
//     <Layout>
//       <Helmet>
//         <title>Contact Us - Devplex</title>
//       </Helmet>
//       <div className="min-h-screen bg-white dark:bg-gray-950  px-6 py-26  relative overflow-hidden">
//         <div className="max-w-4xl mx-auto relative z-10">
//           <motion.div
//             className="text-center mb-8 md:mb-10"
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//           >
//             <motion.div className="flex justify-center mb-8">
//               <motion.div
//                 animate={{
//                   scale: [1, 1.1, 1],
//                   rotate: [0, 5, -5, 0],
//                 }}
//                 transition={{
//                   duration: 3,
//                   repeat: Infinity,
//                   ease: "easeInOut",
//                 }}
//                 className="text-xl md:text-2xl"
//               >
//                 📞
//               </motion.div>
//               <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
//                 Contact Us
//               </motion.span>
//             </motion.div>
//             <h1 className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
//               We'd love to hear from you
//             </h1>
//             <motion.p
//               className="text-gray-400 text-lg md:text-xl"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.3, duration: 0.6 }}
//             >
//               Connect with the Devplex Team
//             </motion.p>
//           </motion.div>
//         </div>
//         {/* Form container */}
//         <div className="max-w-5xl mx-auto">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8 }}
//             className=" overflow-hidden "
//           >
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-0">
//               {/* Left Column - Info and Image */}
//               <div className="relative p-2  md:p-8  ">
//                 <div className=" z-10 flex flex-col items-start  h-full">
//                   <motion.div
//                     initial={{ opacity: 0, x: -20 }}
//                     animate={{ opacity: 1, x: 0 }}
//                     transition={{ delay: 0.2, duration: 0.8 }}
//                     className="max-w-md"
//                   >
//                     <h2 className="text-xl md:text-3xl  text-gray-900 dark:text-white mb-6 leading-tight">
//                       Contact Information
//                     </h2>

//                     <div className="space-y-8">
//                       <motion.div
//                         whileHover={{ x: 5 }}
//                         className="flex items-start group"
//                       >
//                         <div className="flex-shrink-0 mt-1 p-3 text-indigo-400 bg-blue-100/50 dark:bg-indigo-600/20 rounded-xl group-hover:bg-blue-200/50 dark:group-hover:bg-indigo-600/30 transition-all duration-300">
//                           <Mail />
//                         </div>
//                         <div className="ml-4">
//                           <p className="text-blue-600 dark:text-indigo-300 text-sm font-medium">
//                             Email us
//                           </p>
//                           <a
//                             href="mailto:devplexai@yahoo.com"
//                             className="text-gray-800 dark:text-white text-lg hover:text-blue-700 dark:hover:text-indigo-400 transition-colors"
//                           >
//                             devplexai@yahoo.com
//                           </a>
//                         </div>
//                       </motion.div>

//                       <motion.div
//                         whileHover={{ x: 5 }}
//                         className="flex items-start group"
//                       >
//                         <div className="flex-shrink-0 mt-1 p-3 text-indigo-400 bg-blue-100/50 dark:bg-indigo-600/20 rounded-xl group-hover:bg-blue-200/50 dark:group-hover:bg-indigo-600/30 transition-all duration-300">
//                           <MapPin />
//                         </div>
//                         <div className="ml-4">
//                           <p className="text-blue-600 dark:text-indigo-300 text-sm font-medium">
//                             Location
//                           </p>
//                           <p className="text-gray-800 dark:text-white text-lg">
//                             BTM Layout, 2nd Stage, Bengaluru, Karnataka, 560076
//                             <br />
//                             <span className="text-sm text-gray-500 dark:text-gray-400 my-2">
//                               Mobile: +917063963001
//                             </span>
//                           </p>
//                         </div>
//                       </motion.div>

//                       <motion.div
//                         whileHover={{ x: 5 }}
//                         className="flex items-start group"
//                       >
//                         <div className="flex-shrink-0 mt-1 p-3 text-indigo-400 bg-blue-100/50 dark:bg-indigo-600/20 rounded-xl group-hover:bg-blue-200/50 dark:group-hover:bg-indigo-600/30 transition-all duration-300">
//                           <Clock />
//                         </div>
//                         <div className="ml-4">
//                           <p className="text-blue-600 dark:text-indigo-300 text-sm font-medium">
//                             Working Hours
//                           </p>
//                           <p className="text-gray-800 dark:text-white text-lg">
//                             Monday - Friday
//                             <br />
//                             <span className="text-sm text-gray-500 dark:text-gray-400 my-2">
//                               11:00 AM - 5:00 PM IST
//                             </span>
//                           </p>
//                         </div>
//                       </motion.div>
//                     </div>
//                   </motion.div>
//                 </div>
//               </div>

//               {/* Right Column - Form */}
//               <div className="p-2 md:p-8  relative overflow-hidden">
//                 <div className="relative z-10">
//                   <motion.h3
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: 0.3, duration: 0.8 }}
//                     className="text-xl md:text-3xl  text-gray-900 dark:text-white mb-8"
//                   >
//                     Send us a message
//                   </motion.h3>

//                   <AnimatePresence>
//                     {submitMessage && (
//                       <motion.div
//                         initial={{ opacity: 0, y: -20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: -20 }}
//                         className={`mb-6 p-4 rounded-xl text-center ${
//                           submitMessage.includes("success")
//                             ? "bg-green-100/70 dark:bg-green-900/40 border border-green-300 dark:border-green-700 text-green-800 dark:text-green-100"
//                             : "bg-red-100/70 dark:bg-red-900/40 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-100"
//                         }`}
//                       >
//                         {submitMessage}
//                       </motion.div>
//                     )}
//                   </AnimatePresence>

//                   <form onSubmit={handleSubmit} className="space-y-6">
//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//                       <motion.div
//                         whileHover={{ scale: 1.01 }}
//                         className="relative"
//                       >
//                         <input
//                           type="hidden"
//                           name="access_key"
//                           value="a95a956c-a1cf-4adc-b5b0-98df88f1d241"
//                         />
//                         <input
//                           type="text"
//                           name="name"
//                           id="name"
//                           value={formData.name}
//                           onChange={handleChange}
//                           onFocus={() => setActiveField("name")}
//                           onBlur={() => setActiveField(null)}
//                           required
//                           className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                           placeholder="Your Name"
//                         />
//                       </motion.div>

//                       <motion.div
//                         whileHover={{ scale: 1.01 }}
//                         className="relative"
//                       >
//                         <input
//                           type="email"
//                           name="email"
//                           id="email"
//                           value={formData.email}
//                           onChange={handleChange}
//                           onFocus={() => setActiveField("email")}
//                           onBlur={() => setActiveField(null)}
//                           required
//                           className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                           placeholder="Email Address"
//                         />
//                       </motion.div>
//                     </div>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//                       <motion.div
//                         whileHover={{ scale: 1.01 }}
//                         className="relative"
//                       >
//                         <input
//                           type="tel"
//                           name="phone"
//                           id="phone"
//                           value={formData.phone}
//                           onChange={handleChange}
//                           onFocus={() => setActiveField("phone")}
//                           onBlur={() => setActiveField(null)}
//                           required
//                           className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                           placeholder="Phone Number"
//                         />
//                       </motion.div>

//                       <motion.div
//                         whileHover={{ scale: 1.01 }}
//                         className="relative"
//                       >
//                         <input
//                           type="text"
//                           name="subject"
//                           id="subject"
//                           value={formData.subject}
//                           onChange={handleChange}
//                           onFocus={() => setActiveField("subject")}
//                           onBlur={() => setActiveField(null)}
//                           required
//                           className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                           placeholder="Subject"
//                         />
//                       </motion.div>
//                     </div>

//                     <motion.div
//                       whileHover={{ scale: 1.01 }}
//                       className="relative"
//                     >
//                       <textarea
//                         id="message"
//                         name="message"
//                         rows="6"
//                         value={formData.message}
//                         onChange={handleChange}
//                         onFocus={() => setActiveField("message")}
//                         onBlur={() => setActiveField(null)}
//                         required
//                         className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                         placeholder="How can we help you?"
//                       />
//                     </motion.div>

//                     <div className="flex justify-start">
//                       <motion.button
//                         type="submit"
//                         disabled={isSubmitting}
//                         whileHover={{ scale: 1.03 }}
//                         whileTap={{ scale: 0.98 }}
//                         className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-700 dark:hover:to-indigo-800 text-white px-8 py-4 rounded-xl flex items-center transition-all duration-300 shadow-lg shadow-blue-600/30 dark:shadow-indigo-600/30"
//                       >
//                         <span className="relative z-10 flex items-center">
//                           {isSubmitting ? (
//                             <>
//                               <svg
//                                 className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                               >
//                                 <circle
//                                   className="opacity-25"
//                                   cx="12"
//                                   cy="12"
//                                   r="10"
//                                   stroke="currentColor"
//                                   strokeWidth="4"
//                                 ></circle>
//                                 <path
//                                   className="opacity-75"
//                                   fill="currentColor"
//                                   d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                                 ></path>
//                               </svg>
//                               Processing...
//                             </>
//                           ) : (
//                             <>
//                               Send Message
//                               <svg
//                                 className="ml-2 w-4 h-4"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 viewBox="0 0 24 24"
//                                 xmlns="http://www.w3.org/2000/svg"
//                               >
//                                 <path
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                   strokeWidth="2"
//                                   d="M14 5l7 7m0 0l-7 7m7-7H3"
//                                 ></path>
//                               </svg>
//                             </>
//                           )}
//                         </span>
//                         <motion.span
//                           initial={{ x: -100, opacity: 0 }}
//                           animate={{
//                             x: isSubmitting ? 300 : -100,
//                             opacity: isSubmitting ? 0.7 : 0,
//                           }}
//                           transition={{ duration: isSubmitting ? 1.5 : 0 }}
//                           className="absolute inset-0 bg-white/20"
//                           style={{
//                             width: "100px",
//                             transform: "skewX(-20deg)",
//                           }}
//                         />
//                       </motion.button>
//                     </div>
//                   </form>
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         </div>

//         {/* Map box */}
//         <div className="max-w-5xl mt-4 h-60 md:h-full rounded-xl md:rounded-3xl overflow-hidden mx-auto">
//           <iframe
//             title="btm-map"
//             src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d18371.53525160084!2d77.60046496837931!3d12.907566208222283!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae14fc4200bfe1%3A0x987ebf87e35428b5!2sBTM%202nd%20Stage%2C%20BTM%20Layout%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1757400829076!5m2!1sen!2sin"
//             width="100%"
//             height="450"
//             style={{ border: 0 }}
//             allowFullScreen
//             loading="lazy"
//             referrerPolicy="no-referrer-when-downgrade"
//           ></iframe>
//         </div>
//       </div>
//       <Footer />
//     </Layout>
//   );
// };
// export default ContactForm;



import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet";
import { Clock, Mail, MapPin } from "lucide-react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import axios from "axios";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const apiURL = import.meta.env.VITE_BASE_URL;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitStatus, setSubmitStatus] = useState(""); // "success" or "error"
  const [activeField, setActiveField] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage("");
    setSubmitStatus("");

    try {
      const response = await axios.post(`${apiURL}/api/contact`, formData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.data.success) {
        setSubmitStatus("success");
        setSubmitMessage(
          "Message sent successfully! We'll get back to you soon."
        );
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
      } else {
        setSubmitStatus("error");
        setSubmitMessage(
          response.data.error || "Submission failed. Please try again."
        );
      }
    } catch (error) {
      console.error("Submission Error:", error);
      setSubmitStatus("error");

      // Enhanced error handling with axios
      if (error.response) {
        setSubmitMessage(error.response.data.error || "Server error occurred.");
      } else if (error.request) {
        setSubmitMessage("Network error. Please check your connection.");
      } else {
        setSubmitMessage("An error occurred. Please try again later.");
      }
    } finally {
      setIsSubmitting(false);
      setTimeout(() => {
        setSubmitMessage("");
        setSubmitStatus("");
      }, 5000);
    }
  };

  // Floating particles effect
  useEffect(() => {
    const particles = [];
    const colors = [
      "rgba(99, 102, 241, 0.2)",
      "rgba(99, 102, 241, 0.1)",
      "rgba(165, 180, 252, 0.1)",
    ];

    class Particle {
      constructor() {
        this.x = Math.random() * window.innerWidth;
        this.y = Math.random() * window.innerHeight;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > window.innerWidth || this.x < 0) this.speedX *= -1;
        if (this.y > window.innerHeight || this.y < 0) this.speedY *= -1;
      }

      draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "-10";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    for (let i = 0; i < 50; i++) {
      particles.push(new Particle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((particle) => {
        particle.update();
        particle.draw(ctx);
      });
      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      document.body.removeChild(canvas);
    };
  }, []);

  return (
    <Layout>
      <Helmet>
        <title>Contact Us - Devplex</title>
      </Helmet>
      <div className="min-h-screen bg-white dark:bg-gray-950  px-6 py-26  relative overflow-hidden">
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            className="text-center mb-8 md:mb-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div className="flex justify-center mb-8">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-xl md:text-2xl"
              >
                📞
              </motion.div>
              <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
                Contact Us
              </motion.span>
            </motion.div>
            <h1 className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
              We'd love to hear from you
            </h1>
            <motion.p
              className="text-gray-400 text-lg md:text-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              Connect with the Devplex Team
            </motion.p>
          </motion.div>
        </div>
        {/* Form container */}
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className=" overflow-hidden "
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-0">
              {/* Left Column - Info and Image */}
              <div className="relative p-2  md:p-8  ">
                <div className=" z-10 flex flex-col items-start  h-full">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="max-w-md"
                  >
                    <h2 className="text-xl md:text-3xl  text-gray-900 dark:text-white mb-6 leading-tight">
                      Contact Information
                    </h2>

                    <div className="space-y-8">
                      <motion.div
                        whileHover={{ x: 5 }}
                        className="flex items-start group"
                      >
                        <div className="flex-shrink-0 mt-1 p-3 text-indigo-400 bg-blue-100/50 dark:bg-indigo-600/20 rounded-xl group-hover:bg-blue-200/50 dark:group-hover:bg-indigo-600/30 transition-all duration-300">
                          <Mail />
                        </div>
                        <div className="ml-4">
                          <p className="text-blue-600 dark:text-indigo-300 text-sm font-medium">
                            Email us
                          </p>
                          <a
                            href="mailto:devplexai@yahoo.com"
                            className="text-gray-800 dark:text-white text-lg hover:text-blue-700 dark:hover:text-indigo-400 transition-colors"
                          >
                            devplexai@yahoo.com
                          </a>
                        </div>
                      </motion.div>

                      <motion.div
                        whileHover={{ x: 5 }}
                        className="flex items-start group"
                      >
                        <div className="flex-shrink-0 mt-1 p-3 text-indigo-400 bg-blue-100/50 dark:bg-indigo-600/20 rounded-xl group-hover:bg-blue-200/50 dark:group-hover:bg-indigo-600/30 transition-all duration-300">
                          <MapPin />
                        </div>
                        <div className="ml-4">
                          <p className="text-blue-600 dark:text-indigo-300 text-sm font-medium">
                            Location
                          </p>
                          <p className="text-gray-800 dark:text-white text-lg">
                            BTM Layout, 2nd Stage, Bengaluru, Karnataka, 560076
                            <br />
                            <span className="text-sm text-gray-500 dark:text-gray-400 my-2">
                              Mobile: +917063963001
                            </span>
                          </p>
                        </div>
                      </motion.div>

                      <motion.div
                        whileHover={{ x: 5 }}
                        className="flex items-start group"
                      >
                        <div className="flex-shrink-0 mt-1 p-3 text-indigo-400 bg-blue-100/50 dark:bg-indigo-600/20 rounded-xl group-hover:bg-blue-200/50 dark:group-hover:bg-indigo-600/30 transition-all duration-300">
                          <Clock />
                        </div>
                        <div className="ml-4">
                          <p className="text-blue-600 dark:text-indigo-300 text-sm font-medium">
                            Working Hours
                          </p>
                          <p className="text-gray-800 dark:text-white text-lg">
                            Monday - Friday
                            <br />
                            <span className="text-sm text-gray-500 dark:text-gray-400 my-2">
                              11:00 AM - 5:00 PM IST
                            </span>
                          </p>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Right Column - Form */}
              <div className="p-2 md:p-8  relative overflow-hidden">
                <div className="relative z-10">
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="text-xl md:text-3xl  text-gray-900 dark:text-white mb-8"
                  >
                    Send us a message
                  </motion.h3>

                  <AnimatePresence>
                    {submitMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`mb-6 p-4 rounded-xl text-center ${
                          submitStatus === "success"
                            ? "bg-green-100/70 dark:bg-green-900/40 border border-green-300 dark:border-green-700 text-green-800 dark:text-green-100"
                            : "bg-red-100/70 dark:bg-red-900/40 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-100"
                        }`}
                      >
                        {submitMessage}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className="relative"
                      >
                        <input
                          type="text"
                          name="name"
                          id="name"
                          value={formData.name}
                          onChange={handleChange}
                          onFocus={() => setActiveField("name")}
                          onBlur={() => setActiveField(null)}
                          required
                          className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                          placeholder="Your Name"
                        />
                      </motion.div>

                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className="relative"
                      >
                        <input
                          type="email"
                          name="email"
                          id="email"
                          value={formData.email}
                          onChange={handleChange}
                          onFocus={() => setActiveField("email")}
                          onBlur={() => setActiveField(null)}
                          required
                          className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                          placeholder="Email Address"
                        />
                      </motion.div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className="relative"
                      >
                        <input
                          type="tel"
                          name="phone"
                          id="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          onFocus={() => setActiveField("phone")}
                          onBlur={() => setActiveField(null)}
                          required
                          className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                          placeholder="Phone Number"
                        />
                      </motion.div>

                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className="relative"
                      >
                        <input
                          type="text"
                          name="subject"
                          id="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          onFocus={() => setActiveField("subject")}
                          onBlur={() => setActiveField(null)}
                          required
                          className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                          placeholder="Subject"
                        />
                      </motion.div>
                    </div>

                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="relative"
                    >
                      <textarea
                        id="message"
                        name="message"
                        rows="6"
                        value={formData.message}
                        onChange={handleChange}
                        onFocus={() => setActiveField("message")}
                        onBlur={() => setActiveField(null)}
                        required
                        className="w-full p-3 text-sm bg-white/70 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                        placeholder="How can we help you?"
                      />
                    </motion.div>

                    <div className="flex justify-start">
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-700 dark:hover:to-indigo-800 text-white px-8 py-4 rounded-xl flex items-center transition-all duration-300 shadow-lg shadow-blue-600/30 dark:shadow-indigo-600/30"
                      >
                        <span className="relative z-10 flex items-center">
                          {isSubmitting ? (
                            <>
                              <svg
                                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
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
                              </svg>
                              Processing...
                            </>
                          ) : (
                            <>
                              Send Message
                              <svg
                                className="ml-2 w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                                ></path>
                              </svg>
                            </>
                          )}
                        </span>
                        <motion.span
                          initial={{ x: -100, opacity: 0 }}
                          animate={{
                            x: isSubmitting ? 300 : -100,
                            opacity: isSubmitting ? 0.7 : 0,
                          }}
                          transition={{ duration: isSubmitting ? 1.5 : 0 }}
                          className="absolute inset-0 bg-white/20"
                          style={{
                            width: "100px",
                            transform: "skewX(-20deg)",
                          }}
                        />
                      </motion.button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Map box */}
        <div className="max-w-5xl mt-4 h-60 md:h-full rounded-xl md:rounded-3xl overflow-hidden mx-auto">
          <iframe
            title="btm-map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d18371.53525160084!2d77.60046496837931!3d12.907566208222283!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae14fc4200bfe1%3A0x987ebf87e35428b5!2sBTM%202nd%20Stage%2C%20BTM%20Layout%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1757400829076!5m2!1sen!2sin"
            width="100%"
            height="450"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
      <Footer />
    </Layout>
  );
};
export default ContactForm;