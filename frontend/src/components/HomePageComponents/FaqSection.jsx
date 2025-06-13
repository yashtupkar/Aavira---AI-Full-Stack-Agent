// import React, { useState } from "react";
// import { ChevronDown, ChevronUp } from "lucide-react";

// const faqs = [
//   {
//     question: "What is Devplex AI?",
//     answer:
//       "Devplex AI is an AI-powered SaaS factory that helps founders and developers build fully functional software products in hours, without needing a technical team.",
//   },
//   {
//     question: "How does Devplex AI work?",
//     answer:
//       "Users describe their idea in natural language, and our AI agents handle the coding, UI/UX design, debugging, API integrations, and deployment automatically.",
//   },
//   {
//     question: "Who can use Devplex AI?",
//     answer:
//       "Non-technical founders who want to build products without hiring developers. Developers looking to speed up coding and automate repetitive tasks. Startups, indie hackers, and businesses that need rapid software development.",
//   },
//   {
//     question: "What kind of applications can I build with Devplex AI?",
//     answer:
//       "You can build web apps, SaaS products, APIs, automation tools, dashboards, and more. The platform is optimized for startup-friendly, scalable applications.",
//   },
//   {
//     question: "Do I need coding knowledge to use Devplex AI?",
//     answer:
//       "No! The platform is designed for both technical and non-technical users. Developers can refine the AI-generated code, while non-tech users can launch without writing a single line of code.",
//   },
//   {
//     question: "How much does Devplex AI cost?",
//     answer:
//       "We offer a tiered pricing model with Free, Starter, Business, and Enterprise plans. Each plan provides different levels of AI usage, automation, and support.",
//   },
//  ];


// function FAQItem({ question, answer, isOpen, onClick }) {
//   return (
//     <div className="bg-black">
//       <button
//         className="w-full flex items-center justify-between p-4 md:p-6 bg-gray-900/80 backdrop-blur-xl rounded-2xl text-left border border-gray-800/50 shadow-lg"
//         onClick={onClick}
//       >
//         <span className="text-lg md:text-xl text-gray-100 font-medium">
//           {question}
//         </span>
//         {isOpen ? (
//           <ChevronUp className="w-4 h-4 md:w-6 md:h-6 text-blue-400" />
//         ) : (
//           <ChevronDown className="w-4 h-4 md:w-6 md:h-6 text-blue-400" />
//         )}
//       </button>
//       {isOpen && (
//         <div className="p-4 md:p-6 mt-2 bg-gray-800/60 backdrop-blur-xl rounded-2xl border border-gray-700/50">
//           <p className="text-gray-300 leading-relaxed">{answer}</p>
//         </div>
//       )}
//     </div>
//   );
// }

// function FAQ() {
//   const [openIndex, setOpenIndex] = useState(0);

//   return (
//     <div
//       className="h-fit md:min-h-screen  bg-black p-6 md:p-16"
//       style={{
//         backgroundImage: `linear-gradient(to bottom right, rgba(29, 78, 216, 0.15), rgba(30, 41, 59, 0.15)), url('https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=2940&q=80')`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         backgroundBlendMode: "soft-light",
//       }}
//     >
//       <div className="max-w-3xl mx-auto">
//         <div className="text-center mb-4 md:mb-16">
//           <h1  className="text-3xl md:text-5xl pt-8 md:pt-0 font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
//             Frequently Asked Questions
//           </h1>
//           <p className="text-gray-400 text-sm md:text-lg">
//             Everything you need to know about Devplex
//           </p>
//         </div>
//         <div className="space-y-2  md:space-y-4">
//           {faqs.map((faq, index) => (
//             <FAQItem
//               key={index}
//               question={faq.question}
//               answer={faq.answer}
//               isOpen={index === openIndex}
//               onClick={() => setOpenIndex(index === openIndex ? -1 : index)}
//             />
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default FAQ;
import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
  {
    question: "What is Devplex AI?",
    answer:
      "Devplex AI is an AI-powered SaaS factory that helps founders and developers build fully functional software products in hours, without needing a technical team.",
  },
  {
    question: "How does Devplex AI work?",
    answer:
      "Users describe their idea in natural language, and our AI agents handle the coding, UI/UX design, debugging, API integrations, and deployment automatically.",
  },
  {
    question: "Who can use Devplex AI?",
    answer:
      "Non-technical founders who want to build products without hiring developers. Developers looking to speed up coding and automate repetitive tasks. Startups, indie hackers, and businesses that need rapid software development.",
  },
  {
    question: "What kind of applications can I build with Devplex AI?",
    answer:
      "You can build web apps, SaaS products, APIs, automation tools, dashboards, and more. The platform is optimized for startup-friendly, scalable applications.",
  },
  {
    question: "Do I need coding knowledge to use Devplex AI?",
    answer:
      "No! The platform is designed for both technical and non-technical users. Developers can refine the AI-generated code, while non-tech users can launch without writing a single line of code.",
  },
  {
    question: "How much does Devplex AI cost?",
    answer:
      "We offer a tiered pricing model with Free, Starter, Business, and Enterprise plans. Each plan provides different levels of AI usage, automation, and support.",
  },
];

const FAQItem = ({ question, answer, isOpen, onClick, index }) => {
  return (
    <motion.div
      className="overflow-hidden"
      initial={false}
      animate={{
        backgroundColor: isOpen
          ? "rgba(17, 24, 39, 0.7)"
          : "rgba(17, 24, 39, 0.4)",
        borderColor: isOpen
          ? "rgba(59, 130, 246, 0.5)"
          : "rgba(55, 65, 81, 0.5)",
      }}
      transition={{ duration: 0.3 }}
    >
      <motion.button
        className={`w-full flex items-center justify-between p-5 text-left rounded-xl ${
          isOpen ? "rounded-b-none" : ""
        }`}
        onClick={onClick}
        whileHover={{ backgroundColor: "rgba(31, 41, 55, 0.6)" }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        <motion.span
          className="text-lg font-medium text-gray-100"
          initial={false}
          animate={{ color: isOpen ? "#60a5fa" : "#f3f4f6" }}
        >
          {question}
        </motion.span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-blue-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-blue-400" />
          )}
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: 1,
              height: "auto",
              transition: {
                opacity: { duration: 0.3 },
                height: { duration: 0.4 },
              },
            }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="px-5 pb-5 pt-2 bg-gray-900/20 rounded-b-xl"
          >
            <motion.p
              className="text-gray-300 leading-relaxed"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              {answer}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="min-h-screen bg-gray-950 p-6 md:p-16 relative overflow-hidden">
      {/* Animated background elements */}
      <motion.div
        className="absolute inset-0 opacity-20 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.2 }}
        transition={{ duration: 2 }}
      >
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-blue-600 filter blur-3xl opacity-70"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 rounded-full bg-purple-600 filter blur-3xl opacity-50"></div>
      </motion.div>

      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div
          className="text-center mb-12 md:mb-20"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-sm"
          >
            <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              FAQ's
            </span>
          </motion.div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent tracking-tight">
            Frequently Asked Questions
          </h1>
          <motion.p
            className="text-gray-400 text-lg md:text-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Everything you need to know about Devplex
          </motion.p>
        </motion.div>

        <motion.div
          className="space-y-3 md:space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              index={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={index === openIndex}
              onClick={() => setOpenIndex(index === openIndex ? -1 : index)}
            />
          ))}
        </motion.div>

   
      </div>
    </div>
  );
}

export default FAQ;