import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet";
import { Clock, Mail, MapPin, Send } from "lucide-react";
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

  return (
    <Layout>
      <Helmet>
        <title>Contact Us - Devplex</title>
      </Helmet>
      
      <div className="min-h-screen relative overflow-hidden bg-black text-white">
        {/* Background Elements */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/hero-bg.png" 
            alt="Background" 
            className="w-full h-full object-cover opacity-60" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/80 to-black"></div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-24 md:py-32 relative z-10">
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div className="flex justify-center items-center gap-2 mb-6">
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 3,
                  ease: "easeInOut",
                }}
                className="text-2xl"
              >
                📞
              </motion.div>
              <span className="text-sm md:text-base ">
                Contact Us
              </span>
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl  mb-6 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              We'd love to hear from you
            </h1>
            
            <motion.p
              className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              Connect with the Devplex Team for support, inquiries, or just to say hello.
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
            {/* Contact Info Column */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="space-y-8"
            >
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 hover:border-white/20 transition-all duration-300">
                <h2 className="text-2xl font-bold text-white mb-6">
                  Contact Information
                </h2>
                
                <div className="space-y-6">
                  <motion.div whileHover={{ x: 5 }} className="flex items-start group">
                    <div className="flex-shrink-0 p-3 text-indigo-400 bg-indigo-500/10 rounded-xl group-hover:bg-indigo-500/20 transition-all duration-300 border border-indigo-500/20">
                      <Mail size={20} />
                    </div>
                    <div className="ml-4">
                      <p className="text-indigo-400 text-sm font-medium mb-1">Email us</p>
                      <a href="mailto:devplexai@yahoo.com" className="text-gray-200 text-lg hover:text-white transition-colors">
                        devplexai@yahoo.com
                      </a>
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ x: 5 }} className="flex items-start group">
                    <div className="flex-shrink-0 p-3 text-indigo-400 bg-indigo-500/10 rounded-xl group-hover:bg-indigo-500/20 transition-all duration-300 border border-indigo-500/20">
                      <MapPin size={20} />
                    </div>
                    <div className="ml-4">
                      <p className="text-indigo-400 text-sm font-medium mb-1">Location</p>
                      <p className="text-gray-200 text-lg leading-relaxed">
                        BTM Layout, 2nd Stage, Bengaluru, Karnataka, 560076
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Mobile: +91 70639 63001</p>
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ x: 5 }} className="flex items-start group">
                    <div className="flex-shrink-0 p-3 text-indigo-400 bg-indigo-500/10 rounded-xl group-hover:bg-indigo-500/20 transition-all duration-300 border border-indigo-500/20">
                      <Clock size={20} />
                    </div>
                    <div className="ml-4">
                      <p className="text-indigo-400 text-sm font-medium mb-1">Working Hours</p>
                      <p className="text-gray-200 text-lg">Monday - Friday</p>
                      <p className="text-sm text-gray-500 mt-1">11:00 AM - 5:00 PM IST</p>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Map */}
            
            </motion.div>

            {/* Contact Form Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8 hover:border-white/20 transition-all duration-300"
            >
              <h3 className="text-2xl font-bold text-white mb-6">
                Send us a message
              </h3>

              <AnimatePresence>
                {submitMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`mb-6 p-4 rounded-xl text-center text-sm font-medium ${
                      submitStatus === "success"
                        ? "bg-green-500/10 border border-green-500/20 text-green-400"
                        : "bg-red-500/10 border border-red-500/20 text-red-400"
                    }`}
                  >
                    {submitMessage}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onFocus={() => setActiveField("name")}
                      onBlur={() => setActiveField(null)}
                      required
                      className={`w-full p-3.5 bg-black/20 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all duration-300 ${
                        activeField === "name" ? "border-indigo-500 ring-1 ring-indigo-500/50" : "border-white/10 hover:border-white/20"
                      }`}
                      placeholder="Your Name"
                    />
                  </div>

                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setActiveField("email")}
                      onBlur={() => setActiveField(null)}
                      required
                      className={`w-full p-3.5 bg-black/20 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all duration-300 ${
                        activeField === "email" ? "border-indigo-500 ring-1 ring-indigo-500/50" : "border-white/10 hover:border-white/20"
                      }`}
                      placeholder="Email Address"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="relative">
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      onFocus={() => setActiveField("phone")}
                      onBlur={() => setActiveField(null)}
                      required
                      className={`w-full p-3.5 bg-black/20 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all duration-300 ${
                        activeField === "phone" ? "border-indigo-500 ring-1 ring-indigo-500/50" : "border-white/10 hover:border-white/20"
                      }`}
                      placeholder="Phone Number"
                    />
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      onFocus={() => setActiveField("subject")}
                      onBlur={() => setActiveField(null)}
                      required
                      className={`w-full p-3.5 bg-black/20 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all duration-300 ${
                        activeField === "subject" ? "border-indigo-500 ring-1 ring-indigo-500/50" : "border-white/10 hover:border-white/20"
                      }`}
                      placeholder="Subject"
                    />
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    name="message"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    onFocus={() => setActiveField("message")}
                    onBlur={() => setActiveField(null)}
                    required
                    className={`w-full p-3.5 bg-black/20 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all duration-300 resize-none ${
                      activeField === "message" ? "border-indigo-500 ring-1 ring-indigo-500/50" : "border-white/10 hover:border-white/20"
                    }`}
                    placeholder="How can we help you?"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                  whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                  className="w-full relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send size={18} />
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>

             
          </div>
           <div className="h-64 mt-10 w-full md:h-80 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                <iframe
                  title="btm-map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d18371.53525160084!2d77.60046496837931!3d12.907566208222283!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae14fc4200bfe1%3A0x987ebf87e35428b5!2sBTM%202nd%20Stage%2C%20BTM%20Layout%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1757400829076!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0,  }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
};

export default ContactForm;