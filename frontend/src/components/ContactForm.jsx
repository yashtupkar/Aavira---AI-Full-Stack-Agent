// import { useState } from "react";

// const ContactForm = () => {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     subject: "",
//     message: "",
//   });

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [submitMessage, setSubmitMessage] = useState("");

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

// const handleSubmit = async (e) => {
//   e.preventDefault();
//   setIsSubmitting(true);

//   const formPayload = {
//     ...formData,
//     access_key: "a95a956c-a1cf-4adc-b5b0-98df88f1d241",
//   };

//   try {
//     const response = await fetch("https://api.web3forms.com/submit", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(formPayload),
//     });

//     const result = await response.json();
//     if (result.success) {
//       setSubmitMessage("Form submitted successfully!");
//       setFormData({
//         name: "",
//         email: "",
//         phone: "",
//         subject: "",
//         message: "",
//       });
//     } else {
//       setSubmitMessage("Submission failed. Please try again.");
//     }
//   } catch (error) {
//     console.error("Submission Error:", error);
//     setSubmitMessage("An error occurred. Please try again later.");
//   } finally {
//     setIsSubmitting(false);
//     setTimeout(() => setSubmitMessage(""), 3000);
//   }
// };


//   return (
//     <div className="bg-gradient-to-br from-gray-900 to-black py-16">
//       <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8">
//         <div className="rounded-2xl overflow-hidden shadow-2xl bg-gray-900 bg-opacity-60 backdrop-blur-sm">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
//             {/* Left Column - Info and Image */}
//             <div className="relative">
            
//               <div className="absolute inset-0 z-0">
                
//                 <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 to-gray-900/90"></div>
//               </div>

//               {/* Content over image */}
//               <div className="relative z-10 p-8 md:p-12 lg:p-16 flex flex-col justify-center h-full">
//                 <div className="max-w-md">
//                   <h2 className="text-4xl font-bold text-white mb-6">
//                     Have questions?
//                   </h2>
//                   <h3 className="text-3xl font-semibold text-indigo-300 mb-8">
//                     We're here to help
//                   </h3>

//                   <div className="space-y-8">
//                     <div className="flex items-start group">
//                       <div className="flex-shrink-0 mt-1 p-3 bg-indigo-600/20 rounded-full group-hover:bg-indigo-600/30 transition-all duration-300">
//                         <svg
//                           className="w-6 h-6 text-indigo-400"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="1.5"
//                             d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
//                           ></path>
//                         </svg>
//                       </div>
//                       <div className="ml-4">
//                         <p className="text-indigo-300 text-sm font-medium">
//                           Email us
//                         </p>
//                         <a
//                           href="mailto:devplexai@yahoo.com"
//                           className="text-white text-lg hover:text-indigo-400 transition-colors"
//                         >
//                           devplexai@yahoo.com
//                         </a>
//                       </div>
//                     </div>

//                     <div className="flex items-start group">
//                       <div className="flex-shrink-0 mt-1 p-3 bg-indigo-600/20 rounded-full group-hover:bg-indigo-600/30 transition-all duration-300">
//                         <svg
//                           className="w-6 h-6 text-indigo-400"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="1.5"
//                             d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                           ></path>
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="1.5"
//                             d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                           ></path>
//                         </svg>
//                       </div>
//                       <div className="ml-4">
//                         <p className="text-indigo-300 text-sm font-medium">
//                           Location
//                         </p>
//                         <p className="text-white text-lg">
//                           Bhopal, Madhya Pradesh
//                           <br />
//                           India
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column - Form */}
//             <div className="bg-gray-900 p-8 md:p-12">
//               <h3 className="text-2xl font-bold text-white mb-8">
//                 Send us a message
//               </h3>
//               {submitMessage && (
//                 <div className="mt-6 p-4 bg-green-900/60 border border-green-700 text-green-100 rounded-lg text-center animate-pulse">
//                   {submitMessage}
//                 </div>
//               )}

//               <form onSubmit={handleSubmit} className="space-y-6">
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//                   <div className="relative">
//                     <label
//                       htmlFor="name"
//                       className="block text-indigo-300 text-sm font-medium mb-2"
//                     >
//                       Name
//                     </label>
//                     <input
//                       type="hidden"
//                       name="access_key"
//                       value="a95a956c-a1cf-4adc-b5b0-98df88f1d241"
//                     ></input>
//                     <input
//                       type="text"
//                       name="name"
//                       id="name"
//                       value={formData.name}
//                       onChange={handleChange}
//                       required
//                       className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                       placeholder="Your Name"
//                     />
//                   </div>

//                   <div className="relative">
//                     <label
//                       htmlFor="email"
//                       className="block text-indigo-300 text-sm font-medium mb-2"
//                     >
//                       Email Address
//                     </label>
//                     <input
//                       type="email"
//                       name="email"
//                       id="email"
//                       value={formData.email}
//                       onChange={handleChange}
//                       required
//                       className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                       placeholder="example@gmail.com"
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//                   <div className="relative">
//                     <label
//                       htmlFor="phone"
//                       className="block text-indigo-300 text-sm font-medium mb-2"
//                     >
//                       Phone No.
//                     </label>
//                     <input
//                       type="tel"
//                       name="phone"
//                       id="phone"
//                       value={formData.phone}
//                       onChange={handleChange}
//                       required
//                       className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                       placeholder="+91 ------------"
//                     />
//                   </div>

//                   <div className="relative">
//                     <label
//                       htmlFor="subject"
//                       className="block text-indigo-300 text-sm font-medium mb-2"
//                     >
//                       Subject
//                     </label>
//                     <input
//                       type="text"
//                       name="subject"
//                       id="subject"
//                       value={formData.subject}
//                       onChange={handleChange}
//                       required
//                       className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                       placeholder="Subject"
//                     />
//                   </div>
//                 </div>

//                 <div className="relative">
//                   <label
//                     htmlFor="message"
//                     className="block text-indigo-300 text-sm font-medium mb-2"
//                   >
//                     Message
//                   </label>
//                   <textarea
//                     id="message"
//                     name="message"
//                     rows="6"
//                     value={formData.message}
//                     onChange={handleChange}
//                     required
//                     className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
//                     placeholder="How can we help you?"
//                   />
//                 </div>

//                 <div className="flex justify-start">
//                   <button
//                     type="submit"
//                     disabled={isSubmitting}
//                     className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-lg flex items-center transition-colors duration-300 shadow-lg shadow-indigo-600/30 transform hover:-translate-y-1"
//                   >
//                     {isSubmitting ? (
//                       <span className="flex items-center">
//                         <svg
//                           className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
//                           xmlns="http://www.w3.org/2000/svg"
//                           fill="none"
//                           viewBox="0 0 24 24"
//                         >
//                           <circle
//                             className="opacity-25"
//                             cx="12"
//                             cy="12"
//                             r="10"
//                             stroke="currentColor"
//                             strokeWidth="4"
//                           ></circle>
//                           <path
//                             className="opacity-75"
//                             fill="currentColor"
//                             d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                           ></path>
//                         </svg>
//                         Processing...
//                       </span>
//                     ) : (
//                       <span className="flex items-center">
//                         Submit
//                         <svg
//                           className="ml-2 w-4 h-4"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                           xmlns="http://www.w3.org/2000/svg"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M14 5l7 7m0 0l-7 7m7-7H3"
//                           ></path>
//                         </svg>
//                       </span>
//                     )}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ContactForm;
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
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

    const formPayload = {
      ...formData,
      access_key: "a95a956c-a1cf-4adc-b5b0-98df88f1d241",
    };

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formPayload),
      });

      const result = await response.json();
      if (result.success) {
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
        setSubmitMessage("Submission failed. Please try again.");
      }
    } catch (error) {
      console.error("Submission Error:", error);
      setSubmitMessage("An error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitMessage(""), 5000);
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
    <div className="min-h-screen bg-black py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="rounded-3xl overflow-hidden shadow-2xl bg-gray-900/80 backdrop-blur-lg border border-gray-700"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Left Column - Info and Image */}
            <div className="relative p-8 md:p-12 lg:p-16 bg-gradient-to-br from-indigo-900/30 to-gray-900/70">
              <div className="absolute inset-0 z-0 opacity-20">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30"></div>
              </div>

              <div className="relative z-10 flex flex-col justify-center h-full">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="max-w-md"
                >
                  <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                    Let's talk about your project
                  </h2>
                  <h3 className="text-2xl md:text-3xl font-semibold text-indigo-300 mb-8">
                    We'd love to hear from you
                  </h3>

                  <div className="space-y-8">
                    <motion.div
                      whileHover={{ x: 5 }}
                      className="flex items-start group"
                    >
                      <div className="flex-shrink-0 mt-1 p-3 bg-indigo-600/20 rounded-xl group-hover:bg-indigo-600/30 transition-all duration-300">
                        <svg
                          className="w-6 h-6 text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          ></path>
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-indigo-300 text-sm font-medium">
                          Email us
                        </p>
                        <a
                          href="mailto:devplexai@yahoo.com"
                          className="text-white text-lg hover:text-indigo-400 transition-colors"
                        >
                          devplexai@yahoo.com
                        </a>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ x: 5 }}
                      className="flex items-start group"
                    >
                      <div className="flex-shrink-0 mt-1 p-3 bg-indigo-600/20 rounded-xl group-hover:bg-indigo-600/30 transition-all duration-300">
                        <svg
                          className="w-6 h-6 text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          ></path>
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          ></path>
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-indigo-300 text-sm font-medium">
                          Location
                        </p>
                        <p className="text-white text-lg">
                          Bhopal, Madhya Pradesh
                          <br />
                          India
                        </p>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ x: 5 }}
                      className="flex items-start group"
                    >
                      <div className="flex-shrink-0 mt-1 p-3 bg-indigo-600/20 rounded-xl group-hover:bg-indigo-600/30 transition-all duration-300">
                        <svg
                          className="w-6 h-6 text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-indigo-300 text-sm font-medium">
                          Phone
                        </p>
                        <a
                          href="tel:+1234567890"
                          className="text-white text-lg hover:text-indigo-400 transition-colors"
                        >
                          +1 (234) 567-890
                        </a>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="bg-gray-900/70 p-8 md:p-12 relative overflow-hidden">
              <div className="absolute inset-0 z-0 opacity-10">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
              </div>

              <div className="relative z-10">
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                  className="text-3xl font-bold text-white mb-8"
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
                        submitMessage.includes("success")
                          ? "bg-green-900/40 border border-green-700 text-green-100"
                          : "bg-red-900/40 border border-red-700 text-red-100"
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
                      <label
                        htmlFor="name"
                        className={`block text-sm font-medium mb-2 transition-all duration-300 ${
                          activeField === "name"
                            ? "text-indigo-400"
                            : "text-indigo-300"
                        }`}
                      >
                        Name
                      </label>
                      <input
                        type="hidden"
                        name="access_key"
                        value="a95a956c-a1cf-4adc-b5b0-98df88f1d241"
                      />
                      <input
                        type="text"
                        name="name"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        onFocus={() => setActiveField("name")}
                        onBlur={() => setActiveField(null)}
                        required
                        className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                        placeholder="Your Name"
                      />
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="relative"
                    >
                      <label
                        htmlFor="email"
                        className={`block text-sm font-medium mb-2 transition-all duration-300 ${
                          activeField === "email"
                            ? "text-indigo-400"
                            : "text-indigo-300"
                        }`}
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setActiveField("email")}
                        onBlur={() => setActiveField(null)}
                        required
                        className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                        placeholder="example@gmail.com"
                      />
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="relative"
                    >
                      <label
                        htmlFor="phone"
                        className={`block text-sm font-medium mb-2 transition-all duration-300 ${
                          activeField === "phone"
                            ? "text-indigo-400"
                            : "text-indigo-300"
                        }`}
                      >
                        Phone No.
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        id="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onFocus={() => setActiveField("phone")}
                        onBlur={() => setActiveField(null)}
                        required
                        className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                        placeholder="+91 ------------"
                      />
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="relative"
                    >
                      <label
                        htmlFor="subject"
                        className={`block text-sm font-medium mb-2 transition-all duration-300 ${
                          activeField === "subject"
                            ? "text-indigo-400"
                            : "text-indigo-300"
                        }`}
                      >
                        Subject
                      </label>
                      <input
                        type="text"
                        name="subject"
                        id="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        onFocus={() => setActiveField("subject")}
                        onBlur={() => setActiveField(null)}
                        required
                        className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                        placeholder="Subject"
                      />
                    </motion.div>
                  </div>

                  <motion.div whileHover={{ scale: 1.01 }} className="relative">
                    <label
                      htmlFor="message"
                      className={`block text-sm font-medium mb-2 transition-all duration-300 ${
                        activeField === "message"
                          ? "text-indigo-400"
                          : "text-indigo-300"
                      }`}
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows="6"
                      value={formData.message}
                      onChange={handleChange}
                      onFocus={() => setActiveField("message")}
                      onBlur={() => setActiveField(null)}
                      required
                      className="w-full p-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                      placeholder="How can we help you?"
                    />
                  </motion.div>

                  <div className="flex justify-start">
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      className="relative overflow-hidden bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-8 py-4 rounded-xl flex items-center transition-all duration-300 shadow-lg shadow-indigo-600/30"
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
                        style={{ width: "100px", transform: "skewX(-20deg)" }}
                      />
                    </motion.button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ContactForm;