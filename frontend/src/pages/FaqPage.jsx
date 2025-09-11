// import React, { useState } from "react";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Helmet } from "react-helmet";
// import Layout from "../../layout/layout";
// import Footer from "../globalComponents/Footer";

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
// ];

// const FAQItem = ({ question, answer, isOpen, onClick, index }) => {
//   return (
//     <motion.div
//       className="overflow-hidden"
//       initial={false}
//       animate={{
//         backgroundColor: isOpen
//           ? "rgba(17, 24, 39, 0.7)"
//           : "rgba(17, 24, 39, 0.4)",
//         borderColor: isOpen
//           ? "rgba(59, 130, 246, 0.5)"
//           : "rgba(55, 65, 81, 0.5)",
//       }}
//       transition={{ duration: 0.3 }}
//     >
//       <motion.button
//         className={`w-full flex items-center justify-between p-5 text-left rounded-xl ${
//           isOpen ? "rounded-b-none" : ""
//         }`}
//         onClick={onClick}
//         whileHover={{ backgroundColor: "rgba(31, 41, 55, 0.6)" }}
//         whileTap={{ scale: 0.98 }}
//         transition={{ duration: 0.2 }}
//       >
//         <motion.span
//           className="text-lg font-medium text-gray-100"
//           initial={false}
//           animate={{ color: isOpen ? "#60a5fa" : "#f3f4f6" }}
//         >
//           {question}
//         </motion.span>
//         <motion.div
//           animate={{ rotate: isOpen ? 180 : 0 }}
//           transition={{ duration: 0.3 }}
//         >
//           {isOpen ? (
//             <ChevronUp className="w-5 h-5 text-blue-400" />
//           ) : (
//             <ChevronDown className="w-5 h-5 text-blue-400" />
//           )}
//         </motion.div>
//       </motion.button>

//       <AnimatePresence>
//         {isOpen && (
//           <motion.div
//             initial={{ opacity: 0, height: 0 }}
//             animate={{
//               opacity: 1,
//               height: "auto",
//               transition: {
//                 opacity: { duration: 0.3 },
//                 height: { duration: 0.4 },
//               },
//             }}
//             exit={{ opacity: 0, height: 0 }}
//             transition={{ duration: 0.3 }}
//             className="px-5 pb-5 pt-2 bg-gray-900/20 rounded-b-xl"
//           >
//             <motion.p
//               className="text-gray-300 leading-relaxed"
//               initial={{ opacity: 0, y: -10 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ delay: 0.2, duration: 0.3 }}
//             >
//               {answer}
//             </motion.p>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// };

// function FAQ() {
//   const [openIndex, setOpenIndex] = useState(0);

//   return (
//     <Layout>
//       <Helmet>
//         <title>FAQ's - Devplex</title>
//       </Helmet>
//       <div className="min-h-screen bg-white dark:bg-gray-950 p-6 md:py-26  relative overflow-hidden">
//         {/* Animated background elements */}
//         <motion.div
//           className="absolute inset-0 opacity-20 pointer-events-none"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 0.2 }}
//           transition={{ duration: 2 }}
//         >
//           <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-blue-600 filter blur-3xl opacity-70"></div>
//           <div className="absolute top-3/4 right-1/4 w-96 h-96 rounded-full bg-purple-600 filter blur-3xl opacity-50"></div>
//         </motion.div>

//         <div className="max-w-4xl mx-auto relative z-10">
//           <motion.div
//             className="text-center mb-12 md:mb-20"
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
//                 className="text-2xl"
//               >
//                 💡
//               </motion.div>
//               <motion.span className="ml-1 text-sm md:text-lg  text-gray-600 dark:text-white">
//                 FAQ's
//               </motion.span>
//             </motion.div>
//             <h1 className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
//               Frequently Asked Questions
//             </h1>
//             <motion.p
//               className="text-gray-400 text-lg md:text-xl"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.3, duration: 0.6 }}
//             >
//               Everything you need to know about Devplex
//             </motion.p>
//           </motion.div>

//           <motion.div
//             className="space-y-3 md:space-y-4"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.6, duration: 0.6 }}
//           >
//             {faqs.map((faq, index) => (
//               <FAQItem
//                 key={index}
//                 index={index}
//                 question={faq.question}
//                 answer={faq.answer}
//                 isOpen={index === openIndex}
//                 onClick={() => setOpenIndex(index === openIndex ? -1 : index)}
//               />
//             ))}
//           </motion.div>
//         </div>
//       </div>
//       <Footer/>
//     </Layout>
//   );
// }

// export default FAQ;


import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";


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

const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="overflow-hidden cursor-pointer rounded-xl border border-gray-300 dark:border-gray-700 bg-gradient-to-tr from-white to-blue-50 dark:from-gray-950 dark:to-gray-800 shadow-sm hover:shadow-md transition-all duration-300">
      <button
        className="w-full flex items-center justify-between p-3 md:p-5 text-left"
        onClick={onClick}
      >
        <span
          className={`text-sm truncate md:text-lg font-medium ${
            isOpen
              ? "text-blue-600 dark:text-blue-400"
              : "text-gray-800 dark:text-gray-200"
          }`}
        >
          {question}
        </span>
        <div className="flex items-center justify-center border border-blue-500 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40">
          {isOpen ? (
            <Minus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          ) : (
            <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="px-5 pb-5 bg-gray-50 dark:bg-gray-700/50"
          >
            <p className="text-gray-600 text-sm md:text-base dark:text-gray-300 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <Layout>
      <Helmet>
        <title>FAQ's - Devplex</title>
      </Helmet>
      <div className="min-h-screen bg-white dark:bg-gray-950 px-6 py-26 relative overflow-hidden">
    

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
                💡
              </motion.div>
              <motion.span className="ml-1 text-sm md:text-lg text-gray-600 dark:text-gray-300">
                FAQ's
              </motion.span>
            </motion.div>
            <h1 className="text-4xl md:text-6xl font-bold mb-3 md:mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-300 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
              Frequently Asked Questions
            </h1>
            <motion.p
              className="text-gray-600 dark:text-gray-400 text-lg md:text-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              Everything you need to know about Devplex
            </motion.p>
          </motion.div>

          <motion.div
            className="space-y-2 md:space-y-5"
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
      <Footer />
    </Layout>
  );
}

export default FAQ;