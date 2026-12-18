import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet";
import { Clock, Mail, MapPin, Send } from "lucide-react";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import axios from "axios";
import BRAND from "../config/brand";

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
  const [submitStatus, setSubmitStatus] = useState("");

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

  const inputClass =
    "w-full px-4 py-3 text-sm bg-[#272726] border border-white/10 hover:border-white/20 focus:border-white/30 rounded-xl text-white placeholder-zinc-400 focus:outline-none transition-colors";

  return (
    <Layout>
      <Helmet>
        <title>Contact Us — {BRAND.name}</title>
      </Helmet>

      <div className="min-h-screen relative overflow-hidden bg-zinc-950 text-zinc-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[min(640px,100vw)] h-[260px] bg-white/[0.03] blur-3xl rounded-full"
        />

        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-16 sm:pb-24 relative z-10">
          {/* Header */}
          <motion.div
            className="text-center mb-10 sm:mb-14"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              className="w-fit max-w-full mx-auto px-3.5 py-1.5 mb-5 rounded-full border border-zinc-800 bg-[#0c0c0e]/90 backdrop-blur-md flex items-center gap-2 text-[11px] sm:text-xs text-zinc-300 shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <span className="truncate">Contact • {BRAND.name}</span>
            </div>

            <h1
              style={{ fontFamily: "'Syne', sans-serif" }}
              className="text-2xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.03em] leading-tight text-white mb-4"
            >
              We&apos;d love to hear from you.
            </h1>

            <p className="text-zinc-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Connect with the {BRAND.name} team for support, custom plans, or
              any questions.
            </p>
          </motion.div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">
            {/* Contact Info Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="bg-[#18181a] border border-white/10 rounded-2xl sm:rounded-[24px] p-5 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <h2
                  style={{ fontFamily: "'Syne', sans-serif" }}
                  className="text-xl sm:text-2xl font-semibold text-white mb-2 tracking-[-0.02em]"
                >
                  Contact Information
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mb-6">
                  Reach out directly through any of the channels below.
                </p>

                <div className="space-y-5">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-200 shrink-0">
                      <Mail size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-400 mb-0.5">
                        Email us
                      </p>
                      <a
                        href={`mailto:${BRAND.supportEmail || "support@aavira.ai"}`}
                        className="text-sm sm:text-base text-white hover:text-zinc-300 transition-colors break-all"
                      >
                        {BRAND.supportEmail || "support@aavira.ai"}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-200 shrink-0">
                      <MapPin size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-400 mb-0.5">
                        Location
                      </p>
                      <p className="text-sm sm:text-base text-white leading-relaxed">
                        BTM Layout, 2nd Stage, Bengaluru, Karnataka, 560076
                      </p>
                      <p className="text-xs text-zinc-400 mt-1">
                        Mobile: +91 70639 63001
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#262625] border border-zinc-700/60 flex items-center justify-center text-zinc-200 shrink-0">
                      <Clock size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-400 mb-0.5">
                        Working Hours
                      </p>
                      <p className="text-sm sm:text-base text-white">
                        Monday - Friday
                      </p>
                      <p className="text-xs text-zinc-400 mt-1">
                        11:00 AM - 5:00 PM IST
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Contact Form Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.45 }}
              className="bg-[#18181a] border border-white/10 rounded-2xl sm:rounded-[24px] p-5 sm:p-8"
            >
              <h3
                style={{ fontFamily: "'Syne', sans-serif" }}
                className="text-xl sm:text-2xl font-semibold text-white mb-6 tracking-[-0.02em]"
              >
                Send us a message
              </h3>

              <AnimatePresence>
                {submitMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className={`mb-5 p-3.5 rounded-xl text-center text-xs sm:text-sm font-medium ${
                      submitStatus === "success"
                        ? "bg-emerald-500/10 border border-emerald-500/25 text-emerald-300"
                        : "bg-red-500/10 border border-red-500/25 text-red-300"
                    }`}
                  >
                    {submitMessage}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Your Name"
                  />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Email Address"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Phone Number"
                  />
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Subject"
                  />
                </div>

                <textarea
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className={`${inputClass} resize-none`}
                  placeholder="How can we help you?"
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-6 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send size={15} />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>

          {/* Map */}
          <div className="h-56 sm:h-72 md:h-80 mt-6 sm:mt-10 w-full rounded-2xl sm:rounded-[24px] overflow-hidden border border-white/10 shadow-2xl">
            <iframe
              title="btm-map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d18371.53525160084!2d77.60046496837931!3d12.907566208222283!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae14fc4200bfe1%3A0x987ebf87e35428b5!2sBTM%202nd%20Stage%2C%20BTM%20Layout%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1757400829076!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
};

export default ContactForm;
