// import React, { useState } from "react";
// import {
//   User,
//   Mail,
//   Building,
//   Users,
//   Globe,
//   Rocket,
//   Zap,
//   Flag,
//   ArrowRight,
//   ChevronDown,
// } from "lucide-react";
// import Logo from "../components/globalComponents/Logo";
// import Layout from "../layout/layout";
// import Footer from "../components/globalComponents/Footer";

// const EnterpriseContact = () => {
//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     company: "",
//     companySize: "",
//     website: "",
//     useCase: "",
//     consent: false,
//   });

//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Form submitted:", formData);
//   };

//     return (
//       <Layout>
//         <div className="min-h-screen max-w-6xl mx-auto pt-20 flex flex-col lg:flex-row   bg-transparent">
//           {/* Left Panel */}
//           <div className="w-1/2  p-8 lg:p-16 text-white flex flex-col justify-center relative overflow-hidden">
         
//             <div className="max-w-xl mx-auto relative z-10">
//               <Logo width={16} height={16} />
//               <div className="mb-12 mt-6">
//                 <h1 className="text-3xl font-bold mb-4 bg-black dark:bg-white bg-clip-text text-transparent">
//                   Devplex for Enterprise
//                 </h1>
//               </div>

//               <p className="text-lg opacity-90 mb-8 leading-relaxed text-gray-600 dark:text-gray-300">
//                 Enterprise businesses partner with Appwrite to empower their
//                 developers with an all-in-one development platform, so they can
//                 focus on innovation, not reinventing the wheel. Reduce
//                 complexity, accelerate development, and launch faster.
//               </p>

//               <p className="text-base opacity-80 mb-10 text-gray-600 dark:text-gray-400">
//                 Ready to talk? Fill out the form, and one of our experts will be
//                 in touch.
//               </p>

//               <div className="space-y-6">
//                 <div className="flex items-center">
//                   <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-4 shadow-lg">
//                     <Rocket size={18} className="text-white" />
//                   </div>
//                   <p className="text-gray-600 dark:text-gray-300">
//                     Reduce development complexity
//                   </p>
//                 </div>

//                 <div className="flex items-center">
//                   <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center mr-4 shadow-lg">
//                     <Zap size={18} className="text-white" />
//                   </div>
//                   <p className="text-gray-600 dark:text-gray-300">
//                     Accelerate development cycles
//                   </p>
//                 </div>

//                 <div className="flex items-center">
//                   <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mr-4 shadow-lg">
//                     <Flag size={18} className="text-white" />
//                   </div>
//                   <p className="text-gray-600 dark:text-gray-300">
//                     Launch products faster
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Right Panel */}
//           <div className="w-full lg:w-1/2 p-6 lg:p-16 bg-white/5 dark:bg-black/20 backdrop-blur-xl flex items-center justify-center ">
//             <div className="w-full max-w-2xl">
//               <div className="space-y-6" onSubmit={handleSubmit}>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label
//                       htmlFor="firstName"
//                       className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                     >
//                       First name
//                     </label>
//                     <div className="relative">
//                       <input
//                         type="text"
//                         id="firstName"
//                         name="firstName"
//                         value={formData.firstName}
//                         onChange={handleInputChange}
//                         className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
//                         placeholder="Walter"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="lastName"
//                       className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                     >
//                       Last name
//                     </label>
//                     <div className="relative">
//                       <input
//                         type="text"
//                         id="lastName"
//                         name="lastName"
//                         value={formData.lastName}
//                         onChange={handleInputChange}
//                         className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
//                         placeholder="O'Brien"
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="email"
//                     className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                   >
//                     Work email address
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="email"
//                       id="email"
//                       name="email"
//                       value={formData.email}
//                       onChange={handleInputChange}
//                       className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
//                       placeholder="walter@appwrite.io"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="company"
//                     className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                   >
//                     Company name
//                   </label>
//                   <div className="relative">
//                     <input
//                       type="text"
//                       id="company"
//                       name="company"
//                       value={formData.company}
//                       onChange={handleInputChange}
//                       className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
//                       placeholder="Acme Corp"
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label
//                       htmlFor="companySize"
//                       className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                     >
//                       Company size
//                     </label>
//                     <div className="relative">
//                       <select
//                         id="companySize"
//                         name="companySize"
//                         value={formData.companySize}
//                         onChange={handleInputChange}
//                         className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white appearance-none cursor-pointer"
//                       >
//                         <option value="" className="bg-gray-800 text-white">
//                           Select size
//                         </option>
//                         <option value="1-10" className="bg-gray-800 text-white">
//                           1-10 employees
//                         </option>
//                         <option
//                           value="11-50"
//                           className="bg-gray-800 text-white"
//                         >
//                           11-50 employees
//                         </option>
//                         <option
//                           value="51-200"
//                           className="bg-gray-800 text-white"
//                         >
//                           51-200 employees
//                         </option>
//                         <option
//                           value="201-500"
//                           className="bg-gray-800 text-white"
//                         >
//                           201-500 employees
//                         </option>
//                         <option
//                           value="501-1000"
//                           className="bg-gray-800 text-white"
//                         >
//                           501-1000 employees
//                         </option>
//                         <option
//                           value="1000+"
//                           className="bg-gray-800 text-white"
//                         >
//                           1000+ employees
//                         </option>
//                       </select>
//                       <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
//                         <ChevronDown size={18} className="text-gray-400" />
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <label
//                       htmlFor="website"
//                       className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                     >
//                       Company website
//                     </label>
//                     <div className="relative">
//                       <input
//                         type="text"
//                         id="website"
//                         name="website"
//                         value={formData.website}
//                         onChange={handleInputChange}
//                         className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
//                         placeholder="appwrite.io or https://appwrite.io"
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 <div>
//                   <label
//                     htmlFor="useCase"
//                     className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
//                   >
//                     Please share more information about your use case
//                   </label>
//                   <textarea
//                     id="useCase"
//                     name="useCase"
//                     value={formData.useCase}
//                     onChange={handleInputChange}
//                     rows="4"
//                     className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400 resize-none"
//                     placeholder="Describe your use case and how our Enterprise Plan can support it."
//                   ></textarea>
//                 </div>

//                 <button
//                   type="submit"
//                   onClick={handleSubmit}
//                   className="w-full bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105"
//                 >
//                   <span>Submit</span>
//                 </button>
//               </div>
//             </div>
//           </div>
//             </div>
//             <Footer/>
//       </Layout>
//     );
// };

// export default EnterpriseContact;


import React, { useState } from "react";
import {
  User,
  Mail,
  Building,
  Users,
  Globe,
  Rocket,
  Zap,
  Flag,
  ArrowRight,
  ChevronDown,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import Logo from "../components/globalComponents/Logo";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";

const EnterpriseContact = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    companySize: "",
    website: "",
    useCase: "",
    consent: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({
    success: false,
    message: "",
    show: false,
  });
   const apiURL = import.meta.env.VITE_BASE_URL;

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.company ||
      !formData.companySize ||
      !formData.useCase
    ) {
      setSubmitStatus({
        success: false,
        message: "Please fill in all required fields.",
        show: true,
      });
      return;
    }

    if (!formData.consent) {
      setSubmitStatus({
        success: false,
        message: "Please agree to the privacy policy and terms of service.",
        show: true,
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ success: false, message: "", show: false });

    try {
      const response = await fetch(`${apiURL}/api/enterprise-contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitStatus({
          success: true,
          message:
            result.message ||
            "Thank you for your interest! Our enterprise team will contact you soon.",
          show: true,
        });

        // Reset form
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          company: "",
          companySize: "",
          website: "",
          useCase: "",
          consent: false,
        });
      } else {
        setSubmitStatus({
          success: false,
          message: result.error || "An error occurred. Please try again later.",
          show: true,
        });
      }
    } catch (error) {
      console.error("Submission error:", error);
      setSubmitStatus({
        success: false,
        message: "Network error. Please check your connection and try again.",
        show: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen max-w-6xl mx-auto pt-20 flex flex-col lg:flex-row bg-transparent">
        {/* Left Panel */}
        <div className="w-full lg:w-1/2 p-8 lg:p-16 text-white flex flex-col justify-center relative overflow-hidden">
          <div className="max-w-xl mx-auto relative z-10">
            <Logo width={16} height={16} />
            <div className="mb-12 mt-6">
              <h1 className="text-3xl font-bold mb-4 bg-black dark:bg-white bg-clip-text text-transparent">
                Devplex for Enterprise
              </h1>
            </div>

            <p className="text-lg opacity-90 mb-8 leading-relaxed text-gray-600 dark:text-gray-300">
              Enterprise teams trust{" "}
              <span className="font-semibold">Devplex</span> to supercharge
              their digital presence with our AI-powered website and application
              builder. Create production-ready apps and sites in minutes —
              without the complexity of managing infrastructure or repetitive
              coding.
            </p>

            <p className="text-base opacity-80 mb-10 text-gray-600 dark:text-gray-400">
              Ready to transform your workflow? Fill out the form, and our
              enterprise experts will connect with you to design the right
              solution.
            </p>

            <div className="space-y-6">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-4 shadow-lg">
                  <Rocket size={18} className="text-white" />
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  AI-generated full-stack apps & websites
                </p>
              </div>

              <div className="flex items-center">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center mr-4 shadow-lg">
                  <Zap size={18} className="text-white" />
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  Accelerate enterprise development cycles
                </p>
              </div>

              <div className="flex items-center">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mr-4 shadow-lg">
                  <Flag size={18} className="text-white" />
                </div>
                <p className="text-gray-600 dark:text-gray-300">
                  Launch AI-powered products at scale
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full lg:w-1/2 p-6 lg:p-16 bg-white/5 dark:bg-black/20 backdrop-blur-xl flex items-center justify-center">
          <div className="w-full max-w-2xl">
            {/* Status Message */}
            {submitStatus.show && (
              <div
                className={`mb-6 p-4 rounded-xl ${
                  submitStatus.success
                    ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
                    : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200"
                } flex items-start`}
              >
                {submitStatus.success ? (
                  <CheckCircle
                    size={20}
                    className="mr-2 flex-shrink-0 mt-0.5"
                  />
                ) : (
                  <XCircle size={20} className="mr-2 flex-shrink-0 mt-0.5" />
                )}
                <span>{submitStatus.message}</span>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                  >
                    First name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
                      placeholder="John"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                  >
                    Last name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
                      placeholder="Doe"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                >
                  Work email address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
                    placeholder="jhondoe@gmail.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="company"
                  className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                >
                  Company name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
                    placeholder="devplex"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="companySize"
                    className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                  >
                    Company size *
                  </label>
                  <div className="relative">
                    <select
                      id="companySize"
                      name="companySize"
                      value={formData.companySize}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white appearance-none cursor-pointer"
                      required
                    >
                      <option value="" className="bg-gray-800 text-white">
                        Select size
                      </option>
                      <option value="1-10" className="bg-gray-800 text-white">
                        1-10 employees
                      </option>
                      <option value="11-50" className="bg-gray-800 text-white">
                        11-50 employees
                      </option>
                      <option value="51-200" className="bg-gray-800 text-white">
                        51-200 employees
                      </option>
                      <option
                        value="201-500"
                        className="bg-gray-800 text-white"
                      >
                        201-500 employees
                      </option>
                      <option
                        value="501-1000"
                        className="bg-gray-800 text-white"
                      >
                        501-1000 employees
                      </option>
                      <option value="1000+" className="bg-gray-800 text-white">
                        1000+ employees
                      </option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <ChevronDown size={18} className="text-gray-400" />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="website"
                    className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                  >
                    Company website
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="website"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400"
                      placeholder="devplex.in or https://devplex.in"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="useCase"
                  className="block text-sm font-medium text-gray-200 dark:text-gray-300 mb-2"
                >
                  Please share more information about your use case *
                </label>
                <textarea
                  id="useCase"
                  name="useCase"
                  value={formData.useCase}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full rounded-xl border border-white/20 dark:border-gray-600 bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-white placeholder-gray-400 resize-none"
                  placeholder="Describe your use case and how our Enterprise Plan can support it."
                  required
                ></textarea>
              </div>

              <div className="flex items-start">
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  checked={formData.consent}
                  onChange={handleInputChange}
                  className="h-4 w-4 mt-1 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="consent"
                  className="ml-2 block text-sm text-gray-200 dark:text-gray-400"
                >
                  I agree to the{" "}
                  <a
                    href="/privacy-policy"
                    className="text-blue-400 hover:underline"
                  >
                    privacy policy
                  </a>{" "}
                  and{" "}
                  <a
                    href="/terms-conditions"
                    className="text-blue-400 hover:underline"
                  >
                    terms of service
                  </a>{" "}
                  *
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Submit</span>
                    <ArrowRight size={18} className="ml-2" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </Layout>
  );
};

export default EnterpriseContact;